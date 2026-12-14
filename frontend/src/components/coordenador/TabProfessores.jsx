// Aba "Professores": listagem somente-leitura do corpo docente registrado.
import { usePlugin } from '../../contexts/PluginContext';

export default function TabProfessores({ professores }) {
  const { vocabulario, plural } = usePlugin();
  return (
    <div className="space-y-6">
      <header>
        <h2 className="titulo-secao">{plural(vocabulario.professor)} registrados</h2>
        <p className="subtitulo mt-1">Contas com acesso ao acompanhamento de {plural(vocabulario.aluno).toLowerCase()}</p>
      </header>

      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail institucional</th>
            </tr>
          </thead>
          <tbody>
            {professores.length === 0 ? (
              <tr>
                <td colSpan="2" className="py-8 text-center text-[var(--texto-fraco)]">
                  Nenhum registro de {vocabulario.professor.toLowerCase()}.
                </td>
              </tr>
            ) : (
              professores.map((prof) => (
                <tr key={prof.email}>
                  <td className="font-semibold text-[var(--texto-forte)]">{prof.nome}</td>
                  <td className="font-mono text-xs text-[var(--texto-fraco)]">{prof.email}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
