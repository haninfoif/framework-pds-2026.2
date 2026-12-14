// Modal de edição do nome de uma disciplina (coordenação).
import { usePlugin } from '../../contexts/PluginContext';

export default function ModalEditarDisciplina({ disciplina, novoNome, setNovoNome, onSubmit, onCancelar }) {
  const { vocabulario } = usePlugin();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="cartao w-full max-w-md space-y-4 p-6">
        <div>
          <h3 className="titulo-secao text-lg">Renomear {vocabulario.disciplina}</h3>
          <p className="subtitulo mt-1">
            Código: <strong className="font-mono text-[var(--acento)]">{disciplina.codigo}</strong>
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="rotulo mb-1 block">Novo nome</span>
            <input
              type="text"
              required
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              className="campo"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onCancelar} className="btn-contorno">
              Cancelar
            </button>
            <button type="submit" className="btn-primario">
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
