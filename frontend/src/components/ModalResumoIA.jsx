import { useEffect, useState } from 'react';
import api from '../services/api';

// Modal que gera e exibe o resumo de IA de um documento (POST /documentos/{id}/resumo-ia).
// Estado único: carregando | erro | resumo. O reset síncrono acontece no handler do clique
// ("Tentar novamente"); o efeito só chama a API e grava o resultado nos callbacks.
export default function ModalResumoIA({ documento, onFechar }) {
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [resumo, setResumo] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  // 1. GERAÇÃO DO RESUMO (mount e cada nova tentativa)
  useEffect(() => {
    let ativo = true;

    api
      .post(`/documentos/${documento.id}/resumo-ia`)
      .then((res) => {
        if (ativo) setResumo(res.data);
      })
      .catch((err) => {
        if (!ativo) return;
        setResumo(null);
        setErro(err.response?.data?.detail || 'Não foi possível gerar o resumo agora. Tente novamente em instantes.');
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
    setResumo(null);
    setTentativa((t) => t + 1);
  };

  // 2. FECHAR COM ESCAPE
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
      aria-label="Resumo gerado por IA"
    >
      <div className="modal-caixa max-w-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Cabeçalho */}
        <div className="modal-cabecalho">
          <div className="min-w-0">
            <h3 className="modal-titulo">Resumo com IA</h3>
            <p className="modal-meta">{documento.titulo}</p>
          </div>
          <button onClick={onFechar} className="modal-fechar" title="Fechar">
            ✕
          </button>
        </div>

        <div className="modal-corpo">
          {/* CARREGANDO */}
          {carregando && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[var(--acento-borda)] border-t-[var(--acento)]"></div>
              <p className="text-sm font-medium text-[var(--texto)]">A IA está lendo o documento...</p>
              <p className="subtitulo mt-1">Isso pode levar alguns segundos.</p>
            </div>
          )}

          {/* ERRO */}
          {!carregando && erro && (
            <div className="alerta-erro">
              <p className="text-sm font-semibold">Não foi possível gerar o resumo</p>
              <p className="mt-1 text-sm">{erro}</p>
              <button onClick={tentarNovamente} className="btn-primario mt-3">
                Tentar novamente
              </button>
            </div>
          )}

          {/* RESUMO */}
          {!carregando && resumo && (
            <div className="space-y-5">
              <section>
                <h4 className="bloco-ia-titulo">{resumo.titulo_documento}</h4>
                <p className="text-sm leading-relaxed text-[var(--texto)]">{resumo.resumo_geral}</p>
              </section>

              {resumo.pontos_chave && resumo.pontos_chave.length > 0 && (
                <section>
                  <h4 className="bloco-ia-titulo">Pontos-chave</h4>
                  <ul className="space-y-1.5">
                    {resumo.pontos_chave.map((ponto, idx) => (
                      <li key={idx} className="flex gap-2 text-sm text-[var(--texto)]">
                        <span className="mt-0.5 shrink-0 text-[var(--acento)]">•</span>
                        <span>{ponto}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {resumo.proximos_passos_ou_recomendacoes && (
                <section>
                  <h4 className="bloco-ia-titulo">Próximos passos e recomendações</h4>
                  <p className="text-sm leading-relaxed text-[var(--texto)]">
                    {resumo.proximos_passos_ou_recomendacoes}
                  </p>
                </section>
              )}

              {resumo.links_estudo && resumo.links_estudo.length > 0 && (
                <section>
                  <h4 className="bloco-ia-titulo">Links de estudo</h4>
                  <ul className="space-y-1.5">
                    {resumo.links_estudo.map((link, idx) => (
                      <li key={idx} className="text-sm">
                        {/^https?:\/\//i.test(link) ? (
                          <a href={link} target="_blank" rel="noreferrer" className="link-acao break-all">
                            {link}
                          </a>
                        ) : (
                          <span className="break-words text-[var(--texto)]">{link}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {resumo.aviso_ia && (
                <p className="item-ia text-[11px] italic">{resumo.aviso_ia}</p>
              )}

              <div className="modal-rodape">
                <button onClick={tentarNovamente} className="btn-contorno">
                  Gerar novamente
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
