import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import useTheme from '../hooks/useTheme';
import ThemeToggle from '../components/ThemeToggle';

// Tela standalone do Sistema de Auditoria de Currículos (RH).
// A visão escolhida define o schema que volta da API: recrutador recebe scores,
// gaps eliminatórios, riscos e roteiro; candidato recebe apenas feedback.

const VAGA_VAZIA = {
  titulo: '',
  senioridade: '',
  requisitos: '',
  diferenciais: '',
  cultura: '',
  descricao: '',
};

const CAMPO =
  'mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 text-sm text-slate-800 dark:text-white focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500';
const ROTULO = 'block text-sm font-medium text-slate-700 dark:text-slate-300';
const CARTAO = 'rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow transition-colors';

const CORES_SEVERIDADE = {
  ELIMINATORIO:
    'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-900',
  RELEVANTE:
    'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900',
  DESEJAVEL:
    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
};

function MedidorScore({ rotulo, valor, classeBarra }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{rotulo}</span>
        <span className="text-lg font-bold text-slate-800 dark:text-white">{valor}</span>
      </div>
      <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-2.5 rounded-full transition-all duration-500 ${classeBarra}`}
          style={{ width: `${Math.max(0, Math.min(100, valor))}%` }}
        />
      </div>
    </div>
  );
}

function ListaDeTexto({ itens, vazio = 'Nenhum item registrado.' }) {
  if (!itens || itens.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{vazio}</p>;
  }
  return (
    <ul className="space-y-1.5">
      {itens.map((item, indice) => (
        <li key={indice} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
          <span className="mt-0.5 text-violet-500">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Secao({ titulo, children }) {
  return (
    <section>
      <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-violet-600 dark:text-violet-400">
        {titulo}
      </h4>
      {children}
    </section>
  );
}

function Links({ itens, titulo }) {
  if (!itens || itens.length === 0) return null;
  return (
    <Secao titulo={titulo}>
      <ul className="space-y-1.5">
        {itens.map((link, indice) => (
          <li key={indice} className="text-sm">
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:underline break-all"
            >
              {link.titulo || link.url}
            </a>
          </li>
        ))}
      </ul>
    </Secao>
  );
}

export default function AuditoriaCurriculos() {
  const { isDarkMode, setTheme } = useTheme();

  const [vagas, setVagas] = useState([]);
  const [vagaId, setVagaId] = useState('');
  const [vaga, setVaga] = useState(VAGA_VAZIA);

  const [modoCurriculo, setModoCurriculo] = useState('texto');
  const [curriculoTexto, setCurriculoTexto] = useState('');
  const [arquivo, setArquivo] = useState(null);

  const [papel, setPapel] = useState('RECRUTADOR');
  const [carregando, setCarregando] = useState('');
  const [erro, setErro] = useState('');
  const [resultado, setResultado] = useState(null);
  const [analiseExecutada, setAnaliseExecutada] = useState('');

  // Catálogo de vagas cadastradas. Falha aqui não bloqueia o formulário manual.
  useEffect(() => {
    let ativo = true;
    api
      .get('/rh/vagas')
      .then((res) => {
        if (ativo) setVagas(res.data || []);
      })
      .catch(() => {
        if (ativo) setVagas([]);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const selecionarVaga = (id) => {
    setVagaId(id);
    if (!id) return;
    const encontrada = vagas.find((item) => item.id === id);
    if (encontrada) {
      setVaga((atual) => ({
        ...atual,
        titulo: encontrada.titulo,
        senioridade: encontrada.senioridade || '',
      }));
    }
  };

  const alterarCampo = (nome, valor) => {
    // Editar a vaga no formulário deixa de usar o cadastro selecionado.
    setVagaId('');
    setVaga((atual) => ({ ...atual, [nome]: valor }));
  };

  const executar = async (tipo) => {
    const analise = tipo === 'fit' ? 'auditoria-fit' : 'roteiro-entrevista';
    const texto = curriculoTexto.trim();

    if (modoCurriculo === 'texto' && !texto) {
      setErro('Cole o texto do currículo para analisar.');
      return;
    }
    if (modoCurriculo === 'pdf' && !arquivo) {
      setErro('Selecione o PDF do currículo para analisar.');
      return;
    }

    try {
      setCarregando(tipo);
      setErro('');
      setResultado(null);

      let resposta;
      if (modoCurriculo === 'pdf') {
        const formulario = new FormData();
        formulario.append('arquivo', arquivo);
        formulario.append('papel', papel);
        formulario.append('vaga_id', vagaId);
        formulario.append('vaga_titulo', vaga.titulo);
        formulario.append('senioridade', vaga.senioridade);
        formulario.append('requisitos_obrigatorios', vaga.requisitos);
        formulario.append('diferenciais', vaga.diferenciais);
        formulario.append('valores_culturais', vaga.cultura);
        formulario.append('descricao_vaga', vaga.descricao);
        formulario.append('identificador_solicitante', `navegador-${papel.toLowerCase()}`);
        resposta = await api.post(`/rh/${analise}/upload`, formulario, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        resposta = await api.post(`/rh/${analise}`, {
          papel,
          curriculo_texto: texto,
          vaga_id: vagaId || null,
          identificador_solicitante: `navegador-${papel.toLowerCase()}`,
          vaga_titulo: vaga.titulo,
          senioridade: vaga.senioridade,
          requisitos_obrigatorios: vaga.requisitos,
          diferenciais: vaga.diferenciais,
          valores_culturais: vaga.cultura,
          descricao_vaga: vaga.descricao,
        });
      }

      setResultado(resposta.data);
      setAnaliseExecutada(tipo);
    } catch (err) {
      setErro(
        err.response?.data?.detail ||
          'Não foi possível concluir a análise agora. Tente novamente em instantes.'
      );
    } finally {
      setCarregando('');
    }
  };

  const ocupado = carregando !== '';
  const botaoBase =
    'rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 shadow-sm';

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col transition-colors duration-300">
      <header className="bg-blue-900 dark:bg-slate-900 text-white px-6 py-4 flex justify-between items-center shadow-md border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold">Auditoria de Currículos — Fit Técnico e Cultural</h1>
          <p className="text-xs text-blue-200 dark:text-slate-400">
            Análise ancorada no currículo, com visões separadas para recrutador e candidato
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <ThemeToggle isDarkMode={isDarkMode} setTheme={setTheme} variant="dashboard" />
          <Link
            to="/login"
            className="rounded-lg bg-blue-800 hover:bg-blue-700 dark:bg-slate-800 dark:hover:bg-slate-700 px-4 py-2 text-sm font-semibold transition"
          >
            Voltar ao login
          </Link>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
        {/* 1. VAGA */}
        <div className={CARTAO}>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">1. Vaga / Candidatura</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Selecione uma vaga cadastrada ou preencha os campos manualmente. O currículo é
            comparado com os requisitos e valores culturais informados aqui.
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className={ROTULO} htmlFor="vagaCadastrada">
                Vaga cadastrada (opcional)
              </label>
              <select
                id="vagaCadastrada"
                value={vagaId}
                onChange={(e) => selecionarVaga(e.target.value)}
                className={CAMPO}
              >
                <option value="">— Preencher manualmente —</option>
                {vagas.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.titulo}
                    {item.senioridade ? ` (${item.senioridade})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={ROTULO} htmlFor="vagaTitulo">
                Título da vaga
              </label>
              <input
                id="vagaTitulo"
                type="text"
                value={vaga.titulo}
                onChange={(e) => alterarCampo('titulo', e.target.value)}
                placeholder="Ex.: Pessoa Desenvolvedora Backend Sênior"
                className={CAMPO}
              />
            </div>
            <div>
              <label className={ROTULO} htmlFor="vagaSenioridade">
                Senioridade
              </label>
              <input
                id="vagaSenioridade"
                type="text"
                value={vaga.senioridade}
                onChange={(e) => alterarCampo('senioridade', e.target.value)}
                placeholder="Ex.: Sênior"
                className={CAMPO}
              />
            </div>
            <div>
              <label className={ROTULO} htmlFor="vagaCultura">
                Valores culturais da empresa
              </label>
              <textarea
                id="vagaCultura"
                rows={2}
                value={vaga.cultura}
                onChange={(e) => alterarCampo('cultura', e.target.value)}
                placeholder="Ex.: colaboração, autonomia com transparência, foco em impacto"
                className={CAMPO}
              />
            </div>
            <div>
              <label className={ROTULO} htmlFor="vagaRequisitos">
                Requisitos obrigatórios
              </label>
              <textarea
                id="vagaRequisitos"
                rows={4}
                value={vaga.requisitos}
                onChange={(e) => alterarCampo('requisitos', e.target.value)}
                placeholder="Um por linha: Python, FastAPI, PostgreSQL..."
                className={CAMPO}
              />
            </div>
            <div>
              <label className={ROTULO} htmlFor="vagaDiferenciais">
                Diferenciais
              </label>
              <textarea
                id="vagaDiferenciais"
                rows={4}
                value={vaga.diferenciais}
                onChange={(e) => alterarCampo('diferenciais', e.target.value)}
                placeholder="Um por linha: Docker, observabilidade..."
                className={CAMPO}
              />
            </div>
            <div className="md:col-span-2">
              <label className={ROTULO} htmlFor="vagaDescricao">
                Descrição da vaga
              </label>
              <textarea
                id="vagaDescricao"
                rows={3}
                value={vaga.descricao}
                onChange={(e) => alterarCampo('descricao', e.target.value)}
                placeholder="Contexto do time, responsabilidades e desafios da posição."
                className={CAMPO}
              />
            </div>
          </div>

          {vagaId && (
            <p className="mt-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 p-2.5 text-xs text-blue-700 dark:text-blue-300">
              A análise vai usar os dados completos da vaga cadastrada. Editar um campo acima
              volta para o preenchimento manual.
            </p>
          )}
        </div>

        {/* 2. CURRÍCULO */}
        <div className={CARTAO}>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">2. Currículo</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Envie o PDF ou cole o texto. Todas as afirmações da análise precisam citar página e
            trecho literal do currículo.
          </p>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setModoCurriculo('texto')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                modoCurriculo === 'texto'
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Texto colado
            </button>
            <button
              type="button"
              onClick={() => setModoCurriculo('pdf')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                modoCurriculo === 'pdf'
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              PDF
            </button>
          </div>

          {modoCurriculo === 'texto' ? (
            <div className="mt-4">
              <label className={ROTULO} htmlFor="curriculoTexto">
                Texto do currículo
              </label>
              <textarea
                id="curriculoTexto"
                rows={10}
                value={curriculoTexto}
                onChange={(e) => setCurriculoTexto(e.target.value)}
                placeholder="Cole aqui o currículo completo, incluindo experiências, projetos, tecnologias e formação."
                className={CAMPO}
              />
            </div>
          ) : (
            <div className="mt-4">
              <label className={ROTULO} htmlFor="curriculoPdf">
                Arquivo PDF
              </label>
              <input
                id="curriculoPdf"
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setArquivo(e.target.files?.[0] || null)}
                className="mt-1 w-full rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 text-sm text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-violet-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
              />
              {arquivo && (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {arquivo.name} — o arquivo é analisado e descartado, não fica armazenado.
                </p>
              )}
            </div>
          )}
        </div>

        {/* 3. VISÃO */}
        <div className={CARTAO}>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">3. Visão do resultado</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setPapel('RECRUTADOR');
                setResultado(null);
                setAnaliseExecutada('');
              }}
              className={`rounded-xl border p-4 text-left transition ${
                papel === 'RECRUTADOR'
                  ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/40'
                  : 'border-slate-200 dark:border-slate-700 hover:border-violet-300 dark:hover:border-violet-800'
              }`}
            >
              <span className="block text-sm font-bold text-slate-800 dark:text-white">
                Recrutador
              </span>
              <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                Scores técnico e cultural, gaps eliminatórios, sinais de risco, links de validação
                e roteiro de entrevista.
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPapel('CANDIDATO');
                setResultado(null);
                setAnaliseExecutada('');
              }}
              className={`rounded-xl border p-4 text-left transition ${
                papel === 'CANDIDATO'
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                  : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-800'
              }`}
            >
              <span className="block text-sm font-bold text-slate-800 dark:text-white">
                Candidato
              </span>
              <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                Feedback de aderência: pontos fortes e oportunidades de desenvolvimento. Sem
                score interno, riscos confidenciais nem roteiro.
              </span>
            </button>
          </div>
        </div>

        {/* 4. AÇÕES */}
        <div className={CARTAO}>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => executar('fit')}
              disabled={ocupado}
              className={`${botaoBase} bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700`}
            >
              {carregando === 'fit' ? 'Auditando currículo...' : 'Auditoria de Fit'}
            </button>
            <button
              type="button"
              onClick={() => executar('roteiro')}
              disabled={ocupado || papel === 'CANDIDATO'}
              className={`${botaoBase} bg-blue-700 hover:bg-blue-800`}
              title={
                papel === 'CANDIDATO'
                  ? 'O roteiro de entrevista é exclusivo da visão do recrutador.'
                  : 'Gerar perguntas técnicas e comportamentais'
              }
            >
              {carregando === 'roteiro' ? 'Montando roteiro...' : 'Roteiro de Entrevista'}
            </button>
            {papel === 'CANDIDATO' && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Na visão do candidato, apenas a auditoria de aderência está disponível.
              </span>
            )}
          </div>

          {erro && (
            <div className="mt-4 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 p-4">
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                Não foi possível concluir a análise
              </p>
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{erro}</p>
            </div>
          )}

          {carregando && (
            <div className="mt-4 flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
              A IA está lendo o currículo e conferindo as âncoras...
            </div>
          )}
        </div>

        {/* 5. RESULTADO */}
        {resultado && analiseExecutada === 'fit' && (
          <div className={`${CARTAO} space-y-6`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                Auditoria de Fit — visão do {resultado.papel === 'CANDIDATO' ? 'candidato' : 'recrutador'}
              </h2>
              <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {resultado.papel}
              </span>
            </div>

            {typeof resultado.score_tecnico === 'number' && (
              <div className="grid gap-4 md:grid-cols-2">
                <MedidorScore
                  rotulo="Fit técnico"
                  valor={resultado.score_tecnico}
                  classeBarra="bg-blue-600 dark:bg-blue-500"
                />
                <MedidorScore
                  rotulo="Fit cultural"
                  valor={resultado.score_cultural}
                  classeBarra="bg-violet-600 dark:bg-violet-500"
                />
              </div>
            )}

            <Secao titulo="Resumo executivo">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {resultado.resumo_executivo}
              </p>
            </Secao>

            <Secao titulo="Pontos fortes">
              <ListaDeTexto itens={resultado.pontos_fortes} />
            </Secao>

            {resultado.gaps_identificados && (
              <Secao titulo="Gaps identificados">
                {resultado.gaps_identificados.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Nenhum gap relevante em relação aos requisitos informados.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {resultado.gaps_identificados.map((gap, indice) => (
                      <li
                        key={indice}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 p-3"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              CORES_SEVERIDADE[gap.severidade] || CORES_SEVERIDADE.DESEJAVEL
                            }`}
                          >
                            {gap.severidade}
                          </span>
                          {gap.eliminatorio && (
                            <span className="text-[10px] font-bold uppercase tracking-wide text-red-600 dark:text-red-400">
                              Requisito obrigatório
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                          {gap.descricao}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Como verificar: {gap.recomendacao}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </Secao>
            )}

            {resultado.oportunidades_de_desenvolvimento && (
              <Secao titulo="Oportunidades de desenvolvimento">
                {resultado.oportunidades_de_desenvolvimento.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Nenhuma oportunidade apontada nesta análise.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {resultado.oportunidades_de_desenvolvimento.map((item, indice) => (
                      <li
                        key={indice}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 p-3"
                      >
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {item.descricao}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Sugestão: {item.sugestao}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </Secao>
            )}

            {resultado.sinais_de_risco && resultado.sinais_de_risco.length > 0 && (
              <Secao titulo="Sinais de risco (confidencial — recrutador)">
                <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-3">
                  <ListaDeTexto itens={resultado.sinais_de_risco} />
                </div>
              </Secao>
            )}

            <Links itens={resultado.links_validacao || resultado.links_publicos} titulo="Validação externa" />

            <p className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 text-[11px] italic text-slate-500 dark:text-slate-400">
              {resultado.aviso_ia}
            </p>
          </div>
        )}

        {resultado && analiseExecutada === 'roteiro' && (
          <div className={`${CARTAO} space-y-6`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                Roteiro de Entrevista — visão do recrutador
              </h2>
              <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {resultado.perguntas?.length || 0} perguntas
              </span>
            </div>

            <Secao titulo="Foco do roteiro">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {resultado.foco_do_roteiro}
              </p>
            </Secao>

            <ol className="space-y-3">
              {(resultado.perguntas || []).map((pergunta, indice) => (
                <li
                  key={indice}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
                      {indice + 1}
                    </span>
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      {pergunta.tipo}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {pergunta.pergunta}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Objetivo: </span>
                    {pergunta.objetivo}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      O que observar:{' '}
                    </span>
                    {pergunta.o_que_observar}
                  </p>
                </li>
              ))}
            </ol>

            <p className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 text-[11px] italic text-slate-500 dark:text-slate-400">
              {resultado.aviso_ia}
            </p>
          </div>
        )}

        <p className="pb-4 text-center text-[11px] text-slate-400 dark:text-slate-500">
          Análise ancorada no currículo e limitada ao texto enviado. Não substitui entrevista,
          teste técnico ou decisão humana.
        </p>
      </main>
    </div>
  );
}
