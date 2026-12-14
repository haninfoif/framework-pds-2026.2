import { useEffect, useState } from 'react';
import api from '../services/api';
import TermometroAcessibilidade from './TermometroAcessibilidade';

// Modal do Termômetro de Acessibilidade DUA (Visão do Professor e Coordenador).
// Dois modos de análise:
// 1. Documento: extrai o texto do PDF e chama POST /ia/avaliar-acessibilidade/documento/{id}
// 2. Texto colado: o professor cola o conteúdo do material e chama POST /ia/avaliar-acessibilidade
export default function ModalAcessibilidade({ documento, onFechar }) {
  const [modo, setModo] = useState('documento'); // 'documento' | 'texto'
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [resultado, setResultado] = useState(null);
  const [tentativa, setTentativa] = useState(0);
  const [textoMaterial, setTextoMaterial] = useState('');

  // 1. ANÁLISE DO DOCUMENTO (mount, nova tentativa ou retorno ao modo documento)
  useEffect(() => {
    if (modo !== 'documento') return undefined;

    let ativo = true;

    api
      .post(`/ia/avaliar-acessibilidade/documento/${documento.id}`)
      .then((res) => {
        if (ativo) setResultado(res.data);
      })
      .catch((err) => {
        if (!ativo) return;
        setResultado(null);
        setErro(
          err.response?.data?.detail ||
            'Não foi possível analisar a acessibilidade agora. Tente novamente em instantes.'
        );
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [modo, documento.id, tentativa]);

  // 2. FECHAR COM ESCAPE
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onFechar();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onFechar]);

  // 3. ALTERNAR ENTRE ANÁLISE POR DOCUMENTO E POR TEXTO COLADO
  const usarModo = (novoModo) => {
    if (novoModo === modo) return;
    setErro('');
    setResultado(null);
    setModo(novoModo);
    if (novoModo === 'documento') {
      setCarregando(true);
      setTentativa((t) => t + 1);
    } else {
      setCarregando(false);
    }
  };

  // 4. ANÁLISE DO TEXTO COLADO (modo manual)
  const analisarTexto = () => {
    if (!textoMaterial || textoMaterial.trim().length < 10) {
      setErro('Informe um texto com pelo menos 10 caracteres para ser analisado.');
      return;
    }

    setCarregando(true);
    setErro('');
    setResultado(null);

    api
      .post('/ia/avaliar-acessibilidade', { texto_material: textoMaterial })
      .then((res) => setResultado(res.data))
      .catch((err) => {
        setResultado(null);
        setErro(err.response?.data?.detail || 'Erro ao comunicar com o serviço de IA.');
      })
      .finally(() => setCarregando(false));
  };

  // 5. REINICIA O ESTADO ANTES DE REFAZER A ANÁLISE
  const analisarNovamente = () => {
    setErro('');
    setResultado(null);
    if (modo === 'documento') {
      setCarregando(true);
      setTentativa((t) => t + 1);
    }
  };

  if (!documento) return null;

  return (
    <div
      className="modal-fundo"
      onClick={onFechar}
      role="dialog"
      aria-modal="true"
      aria-label="Termômetro de Acessibilidade DUA"
    >
      <div className="modal-caixa max-w-3xl" onClick={(e) => e.stopPropagation()}>
        {/* Cabeçalho */}
        <div className="modal-cabecalho flex-col gap-3">
          <div className="flex w-full items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="modal-titulo">Termômetro de Acessibilidade (DUA)</h3>
              <p className="modal-meta">
                Documento: <strong className="font-semibold">{documento.titulo}</strong>{' '}
                <span className="chip-codigo ml-1">{documento.tipo}</span>
              </p>
              <p className="modal-nota">
                Nota de 0 a 100 da acessibilidade do material, com base no Desenho Universal para a
                Aprendizagem.
              </p>
            </div>
            <button onClick={onFechar} className="modal-fechar" title="Fechar">
              ✕
            </button>
          </div>

          {/* Seletor de modo de análise */}
          <div className="flex w-full flex-wrap items-center gap-2">
            <button
              onClick={() => usarModo('documento')}
              className="modal-chip"
              aria-pressed={modo === 'documento'}
            >
              Analisar o PDF do documento
            </button>
            <button
              onClick={() => usarModo('texto')}
              className="modal-chip"
              aria-pressed={modo === 'texto'}
            >
              Colar texto do material
            </button>
            <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide opacity-60">
              Professores e coordenadores
            </span>
          </div>
        </div>

        <div className="modal-corpo">
          {/* CARREGANDO */}
          {modo === 'documento' && carregando && (
            <div className="space-y-6 py-4">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-3 h-11 w-11 animate-spin rounded-full border-4 border-[var(--acento-borda)] border-t-[var(--acento)]"></div>
                <p className="text-sm font-bold text-[var(--texto-forte)]">
                  Lendo o material e medindo a acessibilidade...
                </p>
                <p className="subtitulo mt-1 max-w-md">
                  A IA está aplicando as diretrizes do Desenho Universal para a Aprendizagem (DUA).
                </p>
              </div>

              {/* Skeletons simulando gauge + feedback */}
              <div className="animate-pulse space-y-4 pt-2">
                <div className="mx-auto h-28 w-64 rounded-t-full border border-[var(--borda)] bg-[var(--superficie-2)]"></div>
                <div className="item-ia flex-col items-stretch gap-2.5">
                  <div className="h-4 w-44 rounded bg-[var(--borda)]"></div>
                  <div className="h-3 w-full rounded bg-[var(--borda)]"></div>
                  <div className="h-3 w-5/6 rounded bg-[var(--borda)]"></div>
                </div>
              </div>
            </div>
          )}

          {/* ERRO */}
          {!carregando && erro && (
            <div className="alerta-erro">
              <p className="text-sm font-semibold">Ops! Não foi possível gerar o termômetro</p>
              <p className="mt-1 text-sm">{erro}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={analisarNovamente} className="btn-primario">
                  Tentar novamente
                </button>
                {modo === 'documento' && (
                  <button onClick={() => usarModo('texto')} className="btn-contorno border-current">
                    Avaliar texto colado
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ENTRADA DE TEXTO (modo manual) */}
          {modo === 'texto' && !resultado && (
            <div className="space-y-2">
              <label className="rotulo block">Texto do material didático ou atividade</label>
              <textarea
                rows={7}
                value={textoMaterial}
                onChange={(e) => setTextoMaterial(e.target.value)}
                disabled={carregando}
                placeholder="Cole aqui o texto do seu plano de aula ou atividade para avaliar a acessibilidade geral..."
                className="campo"
              />
              <button onClick={analisarTexto} disabled={carregando} className="btn-primario w-full">
                {carregando ? 'Analisando com IA...' : 'Analisar acessibilidade'}
              </button>
            </div>
          )}

          {/* RESULTADO */}
          {!carregando && resultado && (
            <div className="space-y-5">
              <TermometroAcessibilidade avaliacao={resultado} />

              <div className="modal-rodape">
                <button onClick={analisarNovamente} className="btn-contorno">
                  {modo === 'documento' ? 'Analisar novamente' : 'Reavaliar texto'}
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
