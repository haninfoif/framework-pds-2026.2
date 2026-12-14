// Aba "Disciplinas": cadastro de disciplina + tabela com editar nome / excluir.
import { usePlugin } from '../../contexts/PluginContext';

export default function TabDisciplinas({
  disciplinas,
  novaDisciplina,
  setNovaDisciplina,
  onAddDisciplina,
  onEditarDisciplina,
  onDeletarDisciplina,
}) {
  const { vocabulario, plural } = usePlugin();
  return (
    <div className="space-y-6">
      <header>
        <h2 className="titulo-secao">Gestão de {plural(vocabulario.disciplina)}</h2>
        <p className="subtitulo mt-1">Cadastre, renomeie e remova {plural(vocabulario.disciplina).toLowerCase()} da instituição</p>
      </header>

      <form onSubmit={onAddDisciplina} className="cartao space-y-4 p-6">
        <h3 className="text-sm font-bold text-[var(--texto-forte)]">Cadastrar {vocabulario.disciplina}</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="block">
            <span className="rotulo mb-1 block">Nome</span>
            <input
              type="text"
              placeholder={`${vocabulario.disciplina} (ex: Geografia adaptada)`}
              value={novaDisciplina.nome}
              onChange={(e) => setNovaDisciplina({ ...novaDisciplina, nome: e.target.value })}
              className="campo"
              required
            />
          </label>
          <label className="block">
            <span className="rotulo mb-1 block">Código</span>
            <input
              type="text"
              placeholder="Código único (ex: GEO-01)"
              value={novaDisciplina.codigo}
              onChange={(e) => setNovaDisciplina({ ...novaDisciplina, codigo: e.target.value })}
              className="campo"
              required
            />
          </label>
        </div>
        <button type="submit" className="btn-primario">
          Salvar {vocabulario.disciplina}
        </button>
      </form>

      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>{vocabulario.disciplina}</th>
              <th className="text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {disciplinas.length === 0 ? (
              <tr>
                <td colSpan="3" className="py-8 text-center text-[var(--texto-fraco)]">
                  Nenhum registro cadastrado.
                </td>
              </tr>
            ) : (
              disciplinas.map((disc) => (
                <tr key={disc.codigo}>
                  <td>
                    <span className="chip-codigo">{disc.codigo}</span>
                  </td>
                  <td className="font-medium text-[var(--texto-forte)]">{disc.nome}</td>
                  <td className="space-x-3 text-center">
                    <button type="button" onClick={() => onEditarDisciplina(disc)} className="link-acao">
                      Editar nome
                    </button>
                    <button type="button" onClick={() => onDeletarDisciplina(disc.codigo)} className="link-perigo">
                      Excluir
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
