// Aba "Visão geral" do aluno: resumo de matrículas, disciplinas e situação
// das preferências de aprendizagem, com atalho para os documentos de cada matrícula.
import { usePlugin } from '../../contexts/PluginContext';

export default function TabVisaoGeral({ matriculas, onVerDocumentos }) {
  const { vocabulario, plural } = usePlugin();
  const disciplinasUnicas = Array.from(new Set(matriculas.map((m) => m.disciplina.codigo)));
  const comPreferencia = matriculas.filter((m) => (m.preferencias_do_aluno || '').trim() !== '');

  const cartoes = [
    { rotulo: `Minhas ${plural(vocabulario.vinculo)}`, valor: matriculas.length },
    { rotulo: plural(vocabulario.disciplina), valor: disciplinasUnicas.length },
    { rotulo: 'Preferências definidas', valor: `${comPreferencia.length}/${matriculas.length}` },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h2 className="titulo-secao">Minha jornada</h2>
        <p className="subtitulo mt-1">
          {plural(vocabulario.disciplina)}, {plural(vocabulario.documento).toLowerCase()} e adaptações do seu aprendizado
        </p>
      </header>

      {/* Indicadores */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cartoes.map((cartao) => (
          <div key={cartao.rotulo} className="cartao p-5">
            <p className="rotulo">{cartao.rotulo}</p>
            <p className="mt-2 text-3xl font-extrabold text-[var(--acento-forte)]">{cartao.valor}</p>
          </div>
        ))}
      </div>

      {/* Lista de matrículas */}
      <section className="cartao overflow-hidden">
        <div className="border-b border-[var(--borda)] px-5 py-4">
          <h3 className="text-sm font-bold text-[var(--texto-forte)]">Meus {plural(vocabulario.disciplina)}</h3>
          <p className="subtitulo mt-0.5">
            Cada {vocabulario.disciplina.toLowerCase()} tem um {vocabulario.professor.toLowerCase()} responsável
          </p>
        </div>

        <ul className="divide-y divide-[var(--borda)]">
          {matriculas.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--texto-forte)]">
                  <span className="chip-codigo">{m.disciplina.codigo}</span>
                  {m.disciplina.nome}
                </p>
                <p className="subtitulo mt-1">
                  {vocabulario.professor}: {m.professor.nome} · {m.professor.email}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--texto-fraco)]">
                  {(m.preferencias_do_aluno || '').trim() !== ''
                    ? 'Preferências de aprendizagem definidas'
                    : 'Preferências de aprendizagem ainda não definidas'}
                </p>
              </div>
              <button type="button" onClick={() => onVerDocumentos(m)} className="btn-primario text-xs">
                Ver {plural(vocabulario.documento).toLowerCase()}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
