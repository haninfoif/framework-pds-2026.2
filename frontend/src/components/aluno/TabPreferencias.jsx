// Aba "Preferências de aprendizagem" do aluno: um cartão por matrícula com um
// campo de texto livre para registrar como ele aprende melhor e o que precisa
// para participar de forma inclusiva. Salva via PATCH /matriculas/{id}/preferencias.
// Com flags.preferencias_editaveis_pelo_aluno = false, exibe somente leitura.
import { usePlugin } from '../../contexts/PluginContext';

export default function TabPreferencias({ matriculas, preferencias, onEditar, onSalvar, salvandoId, salvoId, somenteLeitura = false }) {
  const { vocabulario } = usePlugin();
  return (
    <div className="space-y-6">
      <header>
        <h2 className="titulo-secao">Minhas preferências de aprendizagem</h2>
        <p className="subtitulo mt-1 max-w-3xl">
          Conte como você aprende melhor e o que precisa para participar das aulas — por exemplo:
          exemplos visuais, mais tempo para leitura, instruções passo a passo, trabalhar em dupla.{' '}
          {somenteLeitura
            ? `O ${vocabulario.professor.toLowerCase()} e a ${vocabulario.coordenador.toLowerCase()} usam o que já foi registrado para adaptar as aulas à sua inclusão.`
            : `O ${vocabulario.professor.toLowerCase()} e a ${vocabulario.coordenador.toLowerCase()} usam isso para adaptar as aulas à sua inclusão.`}
        </p>
      </header>

      <div className="space-y-4">
        {matriculas.map((m) => {
          const valor = preferencias[m.id] ?? '';
          const valorSalvo = m.preferencias_do_aluno || '';
          const alterado = valor !== valorSalvo;
          const salvando = salvandoId === m.id;
          const salvo = salvoId === m.id && !alterado;

          return (
            <div key={m.id} className="cartao space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-[var(--texto-forte)]">
                    <span className="chip-codigo">{m.disciplina.codigo}</span>
                    {m.disciplina.nome}
                  </p>
                  <p className="subtitulo mt-0.5">
                    {vocabulario.professor}: {m.professor.nome}
                  </p>
                </div>
                {salvo && (
                  <span className="text-xs font-semibold text-[var(--acento-forte)]">Preferência salva</span>
                )}
              </div>

              <textarea
                value={valor}
                onChange={(e) => onEditar(m.id, e.target.value)}
                readOnly={somenteLeitura}
                rows={4}
                placeholder="Ex: Prefiro instruções visuais, exemplos práticos e um pouco mais de tempo para leitura..."
                className="campo resize-y"
              />

              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] text-[var(--texto-fraco)]">
                  {valor.trim() === ''
                    ? `Sem preferência definida para este ${vocabulario.disciplina.toLowerCase()}.`
                    : `${valor.length} caractere(s) — visível para o ${vocabulario.professor.toLowerCase()} deste ${vocabulario.disciplina.toLowerCase()}.`}
                </p>
                {!somenteLeitura && (
                  <button
                    type="button"
                    onClick={() => onSalvar(m.id)}
                    disabled={salvando || !alterado}
                    className="btn-primario text-xs"
                  >
                    {salvando ? 'Salvando...' : 'Salvar preferência'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
