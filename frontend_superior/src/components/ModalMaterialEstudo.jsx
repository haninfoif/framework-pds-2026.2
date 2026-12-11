import { useEffect, useState } from 'react';
import api from '../services/api';

// Modal da Curadoria de Material de Estudo (visão do Discente).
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm transition-colors"
      onClick={onFechar}
      role="dialog"
      aria-modal="true"
      aria-label="Material de estudo curado"
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-100 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 p-5 bg-gradient-to-r from-sky-500/10 via-indigo-500/5 to-transparent">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-sky-600 to-indigo-600 text-sm text-white shadow">
                📚
              </span>
              Material de Estudo
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Atividade: <strong className="text-slate-700 dark:text-slate-200">{documento.titulo}</strong>
            </p>
          </div>
          <button
            onClick={onFechar}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Fechar"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {/* CARREGANDO */}
          {carregando && (
            <div className="space-y-5 py-4">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-3 h-11 w-11 animate-spin rounded-full border-4 border-sky-200 border-t-sky-600"></div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  Buscando materiais para esta atividade...
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  A IA está lendo a atividade e procurando links reais na web.
                </p>
              </div>
              <div className="space-y-2.5 animate-pulse">
                <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-700"></div>
                <div className="h-16 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
                <div className="h-16 rounded-xl bg-slate-200 dark:bg-slate-700"></div>
              </div>
            </div>
          )}

          {/* ERRO */}
          {!carregando && erro && (
            <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 p-4">
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                Ops! Ocorreu um problema ao buscar o material
              </p>
              <p className="text-sm text-red-600 dark:text-red-400 mt-1">{erro}</p>
              <button
                onClick={tentarNovamente}
                className="mt-3 rounded-lg bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs font-semibold transition"
              >
                Tentar novamente
              </button>
            </div>
          )}

          {/* CONTEÚDO CURADO */}
          {!carregando && material && (
            <div className="space-y-6">
              <section className="rounded-xl bg-sky-50/60 dark:bg-sky-950/20 border border-sky-200/70 dark:border-sky-900/60 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-2 flex items-center gap-1.5">
                  <span>🧭</span> Como abordar a atividade
                </h4>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                  {material.orientacao_estudo}
                </p>
                {material.query_utilizada && (
                  <p className="mt-3 text-[11px] text-slate-400 break-words">
                    Busca usada: <span className="font-mono">{material.query_utilizada}</span>
                  </p>
                )}
              </section>

              <section>
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-3 flex items-center gap-1.5">
                  <span>🔗</span> Materiais recomendados
                </h4>
                {materiais.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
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
                        className="group block rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/70 p-3.5 hover:border-indigo-400 dark:hover:border-indigo-500 transition shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                              {item.titulo}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 whitespace-pre-line">
                              {item.motivo}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate mt-1">{item.url}</p>
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition">
                            Abrir ↗
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </section>

              <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800">
                <button
                  onClick={tentarNovamente}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  Buscar outra vez
                </button>
                <button
                  onClick={onFechar}
                  className="rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-5 py-2 text-xs font-semibold transition shadow"
                >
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
