import { useEffect, useState } from 'react';
import api from '../services/api';

// Modal do Tutor de Estudos Personalizado (Visão do Aluno).
// Exibe Skeleton/Spinner durante a cadeia Groq -> DuckDuckGo e renderiza:
// 1. Entenda o Assunto | 2. Como Fazer | 3. Material de Apoio
export default function ModalTutorIA({ documento, onFechar }) {
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [tutoria, setTutoria] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    api
      .post(`/ia/tutor-aluno/documento/${documento.id}`)
      .then((res) => {
        if (ativo) setTutoria(res.data);
      })
      .catch((err) => {
        if (!ativo) return;
        setTutoria(null);
        setErro(
          err.response?.data?.detail ||
            'Não foi possível conectar ao Tutor Virtual agora. Tente novamente em instantes.'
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
    setTutoria(null);
    setTentativa((t) => t + 1);
  };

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
      aria-label="Tutor de Estudos Personalizado"
    >
      <div className="modal-caixa max-w-3xl" onClick={(e) => e.stopPropagation()}>
        {/* Cabeçalho */}
        <div className="modal-cabecalho">
          <div className="min-w-0">
            <h3 className="modal-titulo">Tutor de Estudos Personalizado</h3>
            <p className="modal-meta">
              Atividade: <strong className="font-semibold">{documento.titulo}</strong>
            </p>
            <p className="modal-nota">
              Explicação adaptada às suas preferências, com material de apoio real.
            </p>
          </div>
          <button onClick={onFechar} className="modal-fechar" title="Fechar">
            ✕
          </button>
        </div>

        <div className="modal-corpo">
          {/* ESTADO DE LOADING (SPINNER + SKELETON) */}
          {carregando && (
            <div className="space-y-6 py-4">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-3 h-11 w-11 animate-spin rounded-full border-4 border-[var(--acento-borda)] border-t-[var(--acento)]"></div>
                <p className="text-sm font-bold text-[var(--texto-forte)]">
                  Preparando sua explicação personalizada...
                </p>
                <p className="subtitulo mt-1 max-w-md">
                  O Tutor está adaptando o conteúdo às suas preferências e buscando materiais reais de apoio.
                </p>
              </div>

              {/* Skeletons simulando as 3 seções */}
              <div className="animate-pulse space-y-4 pt-2">
                <div className="item-ia flex-col items-stretch gap-2.5">
                  <div className="h-4 w-40 rounded bg-[var(--borda)]"></div>
                  <div className="h-3 w-full rounded bg-[var(--borda)]"></div>
                  <div className="h-3 w-5/6 rounded bg-[var(--borda)]"></div>
                </div>
                <div className="item-ia flex-col items-stretch gap-2.5">
                  <div className="h-4 w-32 rounded bg-[var(--borda)]"></div>
                  <div className="h-3 w-4/5 rounded bg-[var(--borda)]"></div>
                  <div className="h-3 w-3/4 rounded bg-[var(--borda)]"></div>
                </div>
              </div>
            </div>
          )}

          {/* ERRO */}
          {!carregando && erro && (
            <div className="alerta-erro">
              <p className="text-sm font-semibold">Ops! Ocorreu um problema ao consultar o Tutor</p>
              <p className="mt-1 text-sm">{erro}</p>
              <button onClick={tentarNovamente} className="btn-primario mt-3">
                Tentar novamente
              </button>
            </div>
          )}

          {/* CONTEÚDO GERADO PELO TUTOR */}
          {!carregando && tutoria && (
            <div className="space-y-6">
              {/* SEÇÃO 1: ENTENDA O ASSUNTO */}
              <section className="bloco-ia">
                <h4 className="bloco-ia-titulo">Entenda o Assunto</h4>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--texto)]">
                  {tutoria.explicacao_pedagogica}
                </p>
              </section>

              {/* SEÇÃO 2: COMO FAZER (PASSO A PASSO) */}
              {tutoria.passo_a_passo_resolucao && tutoria.passo_a_passo_resolucao.length > 0 && (
                <section>
                  <h4 className="bloco-ia-titulo">Como Fazer (Passo a Passo)</h4>
                  <ol className="space-y-2.5">
                    {tutoria.passo_a_passo_resolucao.map((passo, idx) => (
                      <li key={idx} className="item-ia">
                        <span className="selo-numero">{idx + 1}</span>
                        <span className="mt-0.5 leading-relaxed">{passo}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* SEÇÃO 3: MATERIAL DE APOIO (DUCKDUCKGO) */}
              <section>
                <h4 className="bloco-ia-titulo">Material de Apoio (Links Reais)</h4>
                {!tutoria.links_recomendados || tutoria.links_recomendados.length === 0 ? (
                  <p className="subtitulo italic">
                    Nenhum link externo complementar encontrado para este tema.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {tutoria.links_recomendados.map((item, idx) => (
                      <a
                        key={idx}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="item-ia justify-between transition hover:border-[var(--acento)] hover:bg-[var(--acento-suave)]"
                      >
                        <div className="min-w-0 pr-3">
                          <p className="truncate text-sm font-semibold text-[var(--texto-forte)]">
                            {item.titulo}
                          </p>
                          <p className="subtitulo mt-0.5 truncate">{item.url}</p>
                        </div>
                        <span className="link-acao shrink-0">Abrir ↗</span>
                      </a>
                    ))}
                  </div>
                )}
              </section>

              {/* Rodapé de Ações */}
              <div className="modal-rodape">
                <button onClick={tentarNovamente} className="btn-contorno">
                  Explicar de outra forma
                </button>
                <button onClick={onFechar} className="btn-primario">
                  Entendi!
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
