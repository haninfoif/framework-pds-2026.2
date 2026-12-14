// Aba "Visão geral" do painel do professor: cartões de indicadores do docente.
import { usePlugin } from '../../contexts/PluginContext';

export default function TabVisaoGeral({ matriculas, disciplinasUnicas }) {
  const { vocabulario, plural } = usePlugin();
  const indicadores = [
    { rotulo: `${plural(vocabulario.aluno)} com ${vocabulario.vinculo.toLowerCase()}`, valor: matriculas.length },
    { rotulo: `${plural(vocabulario.disciplina)} sob sua regência`, valor: disciplinasUnicas.length },
    { rotulo: 'Acompanhamento inclusivo', valor: 'Ativo' },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h2 className="titulo-secao">Painel do {vocabulario.professor}</h2>
        <p className="subtitulo mt-1">Visão rápida dos vínculos e do material sob sua responsabilidade</p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {indicadores.map((item) => (
          <div key={item.rotulo} className="cartao border-l-4 border-l-[var(--acento)] p-5">
            <p className="rotulo">{item.rotulo}</p>
            <p className="mt-2 text-3xl font-extrabold text-[var(--texto-forte)]">{item.valor}</p>
          </div>
        ))}
      </div>

      <section className="cartao space-y-2 p-6">
        <h3 className="text-sm font-bold text-[var(--texto-forte)]">Educação inclusiva e anexos</h3>
        <p className="text-sm text-[var(--texto)]">
          Abra a aba <strong>{plural(vocabulario.documento)} e laudos</strong> para consultar laudos e materiais de cada {vocabulario.aluno.toLowerCase()} vinculado às suas {plural(vocabulario.disciplina).toLowerCase()}.
        </p>
      </section>
    </div>
  );
}
