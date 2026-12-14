// Configuração visual por tema do plugin ativo.
//
// Cada nível de ensino tem uma APARÊNCIA própria (layout), definida aqui, e as
// cores/tipografia vêm dos tokens CSS em index.css (atributo data-tema em <html>).
// Assim o mesmo componente (AppShell) entrega três identidades visuais distintas.

export const TEMAS = {
  // Ensino Médio: barra institucional, abas sublinhadas, cantos discretos.
  blue: { aparencia: 'barra' },
  // Educação Infantil: cabeçalho claro e macio, navegação em pílulas, cartões arredondados.
  emerald: { aparencia: 'acolhedor' },
  // Ensino Superior: trilho lateral, títulos em serifa, cantos retos.
  indigo: { aparencia: 'rail' },
  // Temas legados/homônimos.
  slate: { aparencia: 'barra' },
  violet: { aparencia: 'rail' },
};

// Classes úteis reutilizadas por páginas que ainda recebem `classes` do contexto.
// Todas apontam para os tokens de index.css, então seguem o nível ativo.
export const CLASSES = {
  header: 'bg-[var(--cabecalho)] text-[var(--cabecalho-texto)]',
  headerSubtitulo: 'text-[var(--cabecalho-fraco)]',
  badgeNivel: 'border border-[var(--acento-borda)] bg-[var(--superficie)] text-[var(--acento-forte)]',
  botaoPrimario: 'btn-primario',
  bordaAtiva: 'border-[var(--acento)] text-[var(--acento-forte)]',
  acento: 'text-[var(--acento)]',
  acentoFundo: 'bg-[var(--acento-suave)]',
  logo: 'text-[var(--acento-forte)]',
  marcaTile: 'bg-[var(--acento)] text-white',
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

// Combina o manifesto com o tema visual (aparência + classes de apoio).
export function montarPlugin(manifesto) {
  const tema = manifesto?.tema && TEMAS[manifesto.tema] ? manifesto.tema : 'blue';
  return {
    ...FALLBACK_MANIFESTO,
    ...manifesto,
    vocabulario: { ...FALLBACK_MANIFESTO.vocabulario, ...(manifesto?.vocabulario || {}) },
    flags: { ...FALLBACK_MANIFESTO.flags, ...(manifesto?.flags || {}) },
    tema,
    aparencia: TEMAS[tema].aparencia,
    classes: CLASSES,
    plural,
  };
}
