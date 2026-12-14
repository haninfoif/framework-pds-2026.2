// Aba "Matrículas": cadastro de matrícula + tabela de vínculos com ações.
import { usePlugin } from '../../contexts/PluginContext';

export default function TabMatriculas({
  matriculas,
  professores,
  disciplinas,
  novaMatricula,
  setNovaMatricula,
  onAddMatricula,
  onVerDocumentos,
  onMudarProfessor,
  onDeletarMatricula,
}) {
  const { vocabulario, plural } = usePlugin();
  return (
    <div className="space-y-6">
      <header>
        <h2 className="titulo-secao">{plural(vocabulario.vinculo)}</h2>
        <p className="subtitulo mt-1">
          Efetive novos vínculos e consulte anexos de cada {vocabulario.aluno.toLowerCase()}
        </p>
      </header>

      <form onSubmit={onAddMatricula} className="cartao space-y-4 p-6">
        <h3 className="text-sm font-bold text-[var(--texto-forte)]">Novo {vocabulario.vinculo.toLowerCase()}</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="block">
            <span className="rotulo mb-1 block">{vocabulario.vinculo} do {vocabulario.aluno}</span>
            <input
              type="text"
              placeholder="Ex: 20260101"
              value={novaMatricula.aluno_matricula}
              onChange={(e) => setNovaMatricula({ ...novaMatricula, aluno_matricula: e.target.value })}
              className="campo"
              required
            />
          </label>

          <label className="block">
            <span className="rotulo mb-1 block">{vocabulario.professor} responsável</span>
            <select
              value={novaMatricula.professor_email}
              onChange={(e) => setNovaMatricula({ ...novaMatricula, professor_email: e.target.value })}
              className="campo"
              required
            >
              <option value="">Selecione {vocabulario.professor}</option>
              {professores.map((p) => (
                <option key={p.email} value={p.email}>
                  {p.nome} ({p.email})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="rotulo mb-1 block">{vocabulario.disciplina}</span>
            <select
              value={novaMatricula.disciplina_codigo}
              onChange={(e) => setNovaMatricula({ ...novaMatricula, disciplina_codigo: e.target.value })}
              className="campo"
              required
            >
              <option value="">Selecione {vocabulario.disciplina}</option>
              {disciplinas.map((d) => (
                <option key={d.codigo} value={d.codigo}>
                  {d.codigo} — {d.nome}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button type="submit" className="btn-primario">
          Efetivar {vocabulario.vinculo.toLowerCase()}
        </button>
      </form>

      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>{vocabulario.aluno}</th>
              <th>{vocabulario.disciplina}</th>
              <th>{vocabulario.professor} responsável</th>
              <th className="text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {matriculas.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-8 text-center text-[var(--texto-fraco)]">
                  Nenhum registro de {vocabulario.vinculo.toLowerCase()}.
                </td>
              </tr>
            ) : (
              matriculas.map((m) => (
                <tr key={m.id}>
                  <td>
                    <p className="font-semibold text-[var(--texto-forte)]">{m.aluno.nome}</p>
                    <p className="font-mono text-[11px] text-[var(--texto-fraco)]">
                      {vocabulario.vinculo}: {m.aluno.matricula}
                    </p>
                  </td>
                  <td>
                    <span className="chip-codigo mr-2">{m.disciplina.codigo}</span>
                    <span className="text-[var(--texto)]">{m.disciplina.nome}</span>
                  </td>
                  <td>
                    <p className="font-medium text-[var(--texto-forte)]">{m.professor.nome}</p>
                    <p className="text-[11px] text-[var(--texto-fraco)]">{m.professor.email}</p>
                  </td>
                  <td className="space-x-3 text-center">
                    <button
                      type="button"
                      onClick={() => onVerDocumentos(m)}
                      className="btn-primario text-xs"
                      title="Ver laudos, atividades e planos de aula desta matrícula"
                    >
                      Anexos
                    </button>
                    <button type="button" onClick={() => onMudarProfessor(m)} className="link-acao">
                      Mudar {vocabulario.professor.toLowerCase()}
                    </button>
                    <button type="button" onClick={() => onDeletarMatricula(m.id)} className="link-perigo">
                      Cancelar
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
