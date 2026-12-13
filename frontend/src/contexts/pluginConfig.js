// Mapa estático de classes Tailwind completas por tema do plugin.
//
// IMPORTANTE: os nomes são strings literais completas. O Tailwind v4 não gera classes
// a partir de interpolação dinâmica como `bg-${cor}-900`, então nunca monte os nomes
// por template: use sempre uma chave deste mapa. As chaves seguem `tema` no manifesto.

export const TEMAS = {
  blue: {
    header: 'bg-blue-900 dark:bg-slate-900',
    headerSubtitulo: 'text-blue-200 dark:text-slate-400',
    badgeNivel: 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-900',
    botaoPrimario: 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white',
    bordaAtiva: 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400',
    acento: 'text-blue-600 dark:text-blue-400',
    acentoFundo: 'bg-blue-50 dark:bg-blue-950/40',
    logo: 'text-blue-900 dark:text-blue-400',
  },
  indigo: {
    header: 'bg-indigo-900 dark:bg-slate-900',
    headerSubtitulo: 'text-indigo-200 dark:text-slate-400',
    badgeNivel: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900',
    botaoPrimario: 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white',
    bordaAtiva: 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400',
    acento: 'text-indigo-600 dark:text-indigo-400',
    acentoFundo: 'bg-indigo-50 dark:bg-indigo-950/40',
    logo: 'text-indigo-900 dark:text-indigo-400',
  },
  emerald: {
    header: 'bg-emerald-900 dark:bg-slate-900',
    headerSubtitulo: 'text-emerald-200 dark:text-slate-400',
    badgeNivel: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
    botaoPrimario: 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white',
    bordaAtiva: 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400',
    acento: 'text-emerald-600 dark:text-emerald-400',
    acentoFundo: 'bg-emerald-50 dark:bg-emerald-950/40',
    logo: 'text-emerald-900 dark:text-emerald-400',
  },
  slate: {
    header: 'bg-slate-800 dark:bg-slate-900',
    headerSubtitulo: 'text-slate-300 dark:text-slate-400',
    badgeNivel: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    botaoPrimario: 'bg-slate-700 hover:bg-slate-800 dark:bg-slate-600 dark:hover:bg-slate-500 text-white',
    bordaAtiva: 'border-slate-700 text-slate-700 dark:border-slate-400 dark:text-slate-300',
    acento: 'text-slate-700 dark:text-slate-300',
    acentoFundo: 'bg-slate-100 dark:bg-slate-800/50',
    logo: 'text-slate-800 dark:text-slate-300',
  },
  violet: {
    header: 'bg-violet-900 dark:bg-slate-900',
    headerSubtitulo: 'text-violet-200 dark:text-slate-400',
    badgeNivel: 'bg-violet-100 dark:bg-violet-950 text-violet-800 dark:text-violet-300 border-violet-200 dark:border-violet-900',
    botaoPrimario: 'bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600 text-white',
    bordaAtiva: 'border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400',
    acento: 'text-violet-600 dark:text-violet-400',
    acentoFundo: 'bg-violet-50 dark:bg-violet-950/40',
    logo: 'text-violet-900 dark:text-violet-400',
  },
};

// Fallback seguro: valores do Ensino Médio enquanto o manifesto carrega (ou se o
// backend estiver indisponível). A UI nunca fica em branco por causa da config.
export const FALLBACK_MANIFESTO = {
  slug: 'ENSINO_MEDIO',
  nome: 'Ensino Médio',
  vocabulario: {
    nivel: 'Ensino Médio',
    aluno: 'Aluno',
    professor: 'Professor',
    coordenador: 'Coordenação',
    disciplina: 'Disciplina',
    vinculo: 'Matrícula',
    documento: 'Documento',
  },
  flags: {
    tutor_exclusivo_aluno: true,
    preferencias_editaveis_pelo_aluno: true,
    exige_laudo_para_tutoria: false,
  },
  tema: 'blue',
};

// Plural correto para os termos do vocabulário (evita "Componente Curriculars").
const PLURAIS = {
  Disciplina: 'Disciplinas',
  'Componente Curricular': 'Componentes Curriculares',
  Aluno: 'Alunos',
  Discente: 'Discentes',
  Estudante: 'Estudantes',
  Professor: 'Professores',
  Docente: 'Docentes',
  Coordenação: 'Coordenações',
  'Núcleo de Acessibilidade (NAI)': 'Núcleos de Acessibilidade',
  Matrícula: 'Matrículas',
  Vínculo: 'Vínculos',
  Documento: 'Documentos',
  'Material Acadêmico': 'Materiais Acadêmicos',
  Criança: 'Crianças',
  Educador: 'Educadores',
  'Coordenação Pedagógica': 'Coordenações Pedagógicas',
  'Campo de Experiência': 'Campos de Experiência',
  'Material Lúdico': 'Materiais Lúdicos',
};

export function plural(termo) {
  if (!termo) return termo;
  return PLURAIS[termo] || `${termo}s`;
}

// Combina o manifesto com as classes do tema (sempre literais).
export function montarPlugin(manifesto) {
  const tema = manifesto?.tema && TEMAS[manifesto.tema] ? manifesto.tema : 'blue';
  return {
    ...FALLBACK_MANIFESTO,
    ...manifesto,
    vocabulario: { ...FALLBACK_MANIFESTO.vocabulario, ...(manifesto?.vocabulario || {}) },
    flags: { ...FALLBACK_MANIFESTO.flags, ...(manifesto?.flags || {}) },
    tema,
    classes: TEMAS[tema],
    plural,
  };
}
