import { useEffect, useState } from 'react';
import api from '../services/api';

// Modal da Curadoria de Material de Estudo (visão do Aluno).
// Chama POST /documentos/{id}/material-estudo e exibe:
// 1. Orientação de estudo | 2. Cards clicáveis com links reais e o motivo da recomendação
export default function ModalMaterialEstudo({ documento, onFechar }) {
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [material, setMaterial] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    api
      .post(`/documentos/${documento.id}/material-estudo`)
      .then((res) => {
        if (ativo) setMaterial(res.data);
      })
      .catch((err) => {
        if (!ativo) return;
        setMaterial(null);
        setErro(
          err.response?.data?.detail ||
            'Não foi possível buscar o material de estudo agora. Tente novamente em instantes.'
        );
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [documento.id, tentativa]);

  const tentarNovamente = () => {
    setCarregando(true);
    setErro('');
    setMaterial(null);
    setTentativa((t) => t + 1);
  };

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onFechar();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onFechar]);

  // Só links absolutos abrem corretamente; o backend já filtra, aqui é proteção extra.
  const materiais = (material?.materiais || []).filter((item) =>
    /^https?:\/\//i.test(item.url || '')
  );

  return (
    <div
      className="modal-fundo"
      onClick={onFechar}
      role="dialog"
      aria-modal="true"
      aria-label="Material de estudo curado"
    >
      <div className="modal-caixa max-w-3xl" onClick={(e) => e.stopPropagation()}>
        {/* Cabeçalho */}
        <div className="modal-cabecalho">
          <div className="min-w-0">
            <h3 className="modal-titulo">Material de Estudo</h3>
            <p className="modal-meta">
              Atividade: <strong className="font-semibold">{documento.titulo}</strong>
            </p>
            <p className="modal-nota">Links reais escolhidos para esta atividade.</p>
          </div>
          <button onClick={onFechar} className="modal-fechar" title="Fechar">
            ✕
          </button>
        </div>

        <div className="modal-corpo">
          {/* CARREGANDO */}
          {carregando && (
            <div className="space-y-5 py-4">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-3 h-11 w-11 animate-spin rounded-full border-4 border-[var(--acento-borda)] border-t-[var(--acento)]"></div>
                <p className="text-sm font-bold text-[var(--texto-forte)]">
                  Buscando materiais para esta atividade...
                </p>
                <p className="subtitulo mt-1 max-w-md">
                  A IA está lendo a atividade e procurando links reais na web.
                </p>
              </div>
              <div className="animate-pulse space-y-2.5">
                <div className="h-3 w-2/3 rounded bg-[var(--borda)]"></div>
                <div className="h-16 rounded-[var(--raio-bloco)] bg-[var(--borda)]"></div>
                <div className="h-16 rounded-[var(--raio-bloco)] bg-[var(--borda)]"></div>
              </div>
            </div>
          )}

          {/* ERRO */}
          {!carregando && erro && (
            <div className="alerta-erro">
              <p className="text-sm font-semibold">Ops! Ocorreu um problema ao buscar o material</p>
              <p className="mt-1 text-sm">{erro}</p>
              <button onClick={tentarNovamente} className="btn-primario mt-3">
                Tentar novamente
              </button>
            </div>
          )}

          {/* CONTEÚDO CURADO */}
          {!carregando && material && (
            <div className="space-y-6">
              <section className="bloco-ia">
                <h4 className="bloco-ia-titulo">Como abordar a atividade</h4>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--texto)]">
                  {material.orientacao_estudo}
                </p>
                {material.query_utilizada && (
                  <p className="subtitulo mt-3 break-words">
                    Busca usada: <span className="font-mono">{material.query_utilizada}</span>
                  </p>
                )}
              </section>

              <section>
                <h4 className="bloco-ia-titulo">Materiais recomendados</h4>
                {materiais.length === 0 ? (
                  <p className="subtitulo italic">
                    Nenhum material externo encontrado para esta atividade.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {materiais.map((item, idx) => (
                      <a
                        key={idx}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="item-ia justify-between transition hover:border-[var(--acento)] hover:bg-[var(--acento-suave)]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--texto-forte)]">{item.titulo}</p>
                          <p className="subtitulo mt-1 whitespace-pre-line">{item.motivo}</p>
                          <p className="subtitulo mt-1 truncate">{item.url}</p>
                        </div>
                        <span className="link-acao shrink-0">Abrir ↗</span>
                      </a>
                    ))}
                  </div>
                )}
              </section>

              <div className="modal-rodape">
                <button onClick={tentarNovamente} className="btn-contorno">
                  Buscar outra vez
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
