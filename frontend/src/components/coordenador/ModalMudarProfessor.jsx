// Modal de troca do professor responsável por uma matrícula (coordenação).
import { usePlugin } from '../../contexts/PluginContext';

export default function ModalMudarProfessor({ matricula, professores, novoEmail, setNovoEmail, onSubmit, onCancelar }) {
  const { vocabulario } = usePlugin();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="cartao w-full max-w-md space-y-4 p-6">
        <div>
          <h3 className="titulo-secao text-lg">Alterar {vocabulario.professor} responsável</h3>
          <p className="subtitulo mt-1">
            {vocabulario.aluno}: <strong className="text-[var(--texto-forte)]">{matricula.aluno.nome}</strong> ({matricula.disciplina.codigo})
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="rotulo mb-1 block">Novo {vocabulario.professor}</span>
            <select
              required
              value={novoEmail}
              onChange={(e) => setNovoEmail(e.target.value)}
              className="campo"
            >
              <option value="">Selecione</option>
              {professores.map((p, idx) => (
                <option key={idx} value={p.email}>
                  {p.nome} ({p.email})
                </option>
              ))}
            </select>
          </label>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onCancelar} className="btn-contorno">
              Cancelar
            </button>
            <button type="submit" className="btn-primario">
              Confirmar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
