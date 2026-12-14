// Aba "Meus alunos e disciplinas": tabela das matrículas sob docência do professor.
import { usePlugin } from '../../contexts/PluginContext';

export default function TabAlunos({ matriculas, onVerDocumentos }) {
  const { vocabulario, plural } = usePlugin();
  return (
    <div className="space-y-6">
      <header>
        <h2 className="titulo-secao">{plural(vocabulario.aluno)} e {plural(vocabulario.disciplina)}</h2>
        <p className="subtitulo mt-1">Vínculos sob sua responsabilidade neste semestre</p>
      </header>

      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>{vocabulario.aluno}</th>
              <th>{vocabulario.vinculo}</th>
              <th>{vocabulario.disciplina}</th>
              <th className="text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {matriculas.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-8 text-center text-[var(--texto-fraco)]">
                  Nenhum vínculo de {vocabulario.aluno.toLowerCase()} aos seus {plural(vocabulario.disciplina).toLowerCase()} no momento.
                </td>
              </tr>
            ) : (
              matriculas.map((m) => (
                <tr key={m.id}>
                  <td className="font-semibold text-[var(--texto-forte)]">{m.aluno.nome}</td>
                  <td className="font-mono text-xs font-bold text-[var(--acento)]">{m.aluno.matricula}</td>
                  <td>
                    <span className="chip-codigo mr-2">{m.disciplina.codigo}</span>
                    <span className="text-[var(--texto)]">{m.disciplina.nome}</span>
                  </td>
                  <td className="text-center">
                    <button type="button" onClick={() => onVerDocumentos(m)} className="btn-primario text-xs">
                      Ver laudos e arquivos
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
