// Aba "Visão geral" do painel da coordenação: cartões de indicadores gerais.
import { usePlugin } from '../../contexts/PluginContext';

export default function TabVisaoGeral({ tutorados, disciplinas, professores, matriculas }) {
  const { vocabulario, plural } = usePlugin();
  const indicadores = [
    { rotulo: `${plural(vocabulario.aluno)} em tutoria`, valor: tutorados.length },
    { rotulo: `${plural(vocabulario.disciplina)} cadastrados`, valor: disciplinas.length },
    { rotulo: `${plural(vocabulario.professor)} registrados`, valor: professores.length },
    { rotulo: `${plural(vocabulario.vinculo)} em andamento`, valor: matriculas.length },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h2 className="titulo-secao">Painel de indicadores</h2>
        <p className="subtitulo mt-1">Resumo geral dos vínculos acompanhados pela {vocabulario.coordenador.toLowerCase()}</p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicadores.map((item) => (
          <div key={item.rotulo} className="cartao border-l-4 border-l-[var(--acento)] p-5">
            <p className="rotulo">{item.rotulo}</p>
            <p className="mt-2 text-3xl font-extrabold text-[var(--texto-forte)]">{item.valor}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
