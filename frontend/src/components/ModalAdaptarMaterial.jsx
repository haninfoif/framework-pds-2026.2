import { useEffect, useState } from 'react';
import api from '../services/api';

// Modal da Adaptação Inteligente de Materiais (Visão do Professor e Coordenador).
// Chama POST /ia/adaptar-material/documento/{id} e renderiza o guia metodológico:
// 1. Mudanças Sugeridas | 2. Justificativa Inclusiva | 3. Dicas de Abordagem
export default function ModalAdaptarMaterial({ documento, onFechar }) {
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [adaptacao, setAdaptacao] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  // 1. GERAÇÃO DA ADAPTAÇÃO (mount e cada nova tentativa)
  useEffect(() => {
    let ativo = true;

    api
      .post(`/ia/adaptar-material/documento/${documento.id}`)
      .then((res) => {
        if (ativo) setAdaptacao(res.data);
      })
      .catch((err) => {
        if (!ativo) return;
        setAdaptacao(null);
        setErro(
          err.response?.data?.detail ||
            'Não foi possível adaptar este material agora. Tente novamente em instantes.'
        );
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [documento.id, tentativa]);

  // 2. REINICIA O ESTADO ANTES DE REFAZER A REQUISIÇÃO
  const tentarNovamente = () => {
    setCarregando(true);
    setErro('');
    setAdaptacao(null);
    setTentativa((t) => t + 1);
  };

  // 3. FECHAR COM ESCAPE
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onFechar();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onFechar]);

  return (
    <div
      className="modal-fundo"
      onClick={onFechar}
      role="dialog"
      aria-modal="true"
      aria-label="Adaptação Inteligente de Material"
    >
      <div className="modal-caixa max-w-3xl" onClick={(e) => e.stopPropagation()}>
        {/* Cabeçalho */}
        <div className="modal-cabecalho">
          <div className="min-w-0">
            <h3 className="modal-titulo">Adaptação Inteligente de Material</h3>
            <p className="modal-meta">
              Documento: <strong className="font-semibold">{documento.titulo}</strong>{' '}
              <span className="chip-codigo ml-1">{documento.tipo}</span>
            </p>
            <p className="modal-nota">
              Guia metodológico inclusivo para aplicar em sala e acompanhar o nível de inclusão.
            </p>
          </div>
          <button onClick={onFechar} className="modal-fechar" title="Fechar">
            ✕
          </button>
        </div>

        <div className="modal-corpo">
          {/* CARREGANDO */}
          {carregando && (
            <div className="space-y-6 py-4">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-3 h-11 w-11 animate-spin rounded-full border-4 border-[var(--acento-borda)] border-t-[var(--acento)]"></div>
                <p className="text-sm font-bold text-[var(--texto-forte)]">
                  Analisando o material e o laudo do estudante...
                </p>
                <p className="subtitulo mt-1 max-w-md">
                  A IA está cruzando as diretrizes de inclusão com a estrutura do documento.
                </p>
              </div>

              {/* Skeletons simulando as 3 seções */}
              <div className="animate-pulse space-y-4 pt-2">
                <div className="item-ia flex-col items-stretch gap-2.5">
                  <div className="h-4 w-44 rounded bg-[var(--borda)]"></div>
                  <div className="h-3 w-full rounded bg-[var(--borda)]"></div>
                  <div className="h-3 w-5/6 rounded bg-[var(--borda)]"></div>
                </div>
                <div className="item-ia flex-col items-stretch gap-2.5">
                  <div className="h-4 w-36 rounded bg-[var(--borda)]"></div>
                  <div className="h-3 w-4/5 rounded bg-[var(--borda)]"></div>
                </div>
              </div>
            </div>
          )}

          {/* ERRO */}
          {!carregando && erro && (
            <div className="alerta-erro">
              <p className="text-sm font-semibold">Ops! Não foi possível gerar a adaptação</p>
              <p className="mt-1 text-sm">{erro}</p>
              <button onClick={tentarNovamente} className="btn-primario mt-3">
                Tentar novamente
              </button>
            </div>
          )}

          {/* CONTEÚDO GERADO PELA IA */}
          {!carregando && adaptacao && (
            <div className="space-y-6">
              {/* SEÇÃO 1: MUDANÇAS SUGERIDAS */}
              {adaptacao.mudancas_sugeridas && adaptacao.mudancas_sugeridas.length > 0 && (
                <section>
                  <h4 className="bloco-ia-titulo">Mudanças Sugeridas</h4>
                  <ol className="space-y-2.5">
                    {adaptacao.mudancas_sugeridas.map((mudanca, idx) => (
                      <li key={idx} className="item-ia">
                        <span className="selo-numero">{idx + 1}</span>
                        <span className="mt-0.5 leading-relaxed">{mudanca}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* SEÇÃO 2: JUSTIFICATIVA INCLUSIVA */}
              {adaptacao.justificativa_inclusiva && (
                <section className="bloco-ia">
                  <h4 className="bloco-ia-titulo">Justificativa Inclusiva</h4>
                  <p className="text-sm leading-relaxed text-[var(--texto)]">
                    {adaptacao.justificativa_inclusiva}
                  </p>
                </section>
              )}

              {/* SEÇÃO 3: DICAS DE ABORDAGEM */}
              {adaptacao.dicas_de_abordagem && adaptacao.dicas_de_abordagem.length > 0 && (
                <section>
                  <h4 className="bloco-ia-titulo">Dicas de Abordagem em Sala</h4>
                  <ul className="space-y-2">
                    {adaptacao.dicas_de_abordagem.map((dica, idx) => (
                      <li key={idx} className="item-ia">
                        <span className="mt-0.5 shrink-0 text-[var(--acento)]">•</span>
                        <span className="leading-relaxed">{dica}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Rodapé de Ações */}
              <div className="modal-rodape">
                <button onClick={tentarNovamente} className="btn-contorno">
                  Gerar outra sugestão
                </button>
                <button onClick={onFechar} className="btn-primario">
                  Concluir
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
