// Aba "Tutoria": formulário para assumir tutoria + tabela de tutorados.
import { usePlugin } from '../../contexts/PluginContext';

export default function TabTutoria({ tutorados, matriculaTutorar, setMatriculaTutorar, onVincularTutor }) {
  const { vocabulario } = usePlugin();
  return (
    <div className="space-y-6">
      <header>
        <h2 className="titulo-secao">Tutoria e acompanhamento individual</h2>
        <p className="subtitulo mt-1">Vinculação direta de {pluralAluno(vocabulario)} ao seu acompanhamento</p>
      </header>

      <form onSubmit={onVincularTutor} className="cartao space-y-4 p-6">
        <h3 className="text-sm font-bold text-[var(--texto-forte)]">
          Assumir tutoria de {vocabulario.aluno}
        </h3>
        <p className="subtitulo">
          Digite o {vocabulario.vinculo.toLowerCase()} do {vocabulario.aluno.toLowerCase()} com necessidades educacionais para vinculá-lo ao seu acompanhamento direto.
        </p>

        <div className="flex max-w-xl flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder={`${vocabulario.vinculo} do ${vocabulario.aluno} (ex: 20260101)`}
            value={matriculaTutorar}
            onChange={(e) => setMatriculaTutorar(e.target.value)}
            className="campo flex-1"
            required
          />
          <button type="submit" className="btn-primario">
            Assumir tutoria
          </button>
        </div>
      </form>

      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>{vocabulario.vinculo}</th>
              <th>Nome do {vocabulario.aluno.toLowerCase()} tutorado</th>
              <th className="text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {tutorados.length === 0 ? (
              <tr>
                <td colSpan="3" className="py-8 text-center text-[var(--texto-fraco)]">
                  Você ainda não assumiu a tutoria de nenhum {vocabulario.aluno.toLowerCase()}.
                </td>
              </tr>
            ) : (
              tutorados.map((aluno) => (
                <tr key={aluno.matricula}>
                  <td className="font-mono text-xs font-bold text-[var(--acento)]">{aluno.matricula}</td>
                  <td className="font-semibold text-[var(--texto-forte)]">{aluno.nome}</td>
                  <td className="text-center">
                    <span className="inline-block rounded-full border border-[var(--acento-borda)] bg-[var(--acento-suave)] px-2.5 py-1 text-[11px] font-semibold text-[var(--acento-forte)]">
                      Em tutoria ativa
                    </span>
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

function pluralAluno(vocabulario) {
  return vocabulario.aluno === 'Criança' ? 'crianças' : `${vocabulario.aluno.toLowerCase()}s`;
}
