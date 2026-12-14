import ListaDocumentos from '../ListaDocumentos';
import { usePlugin } from '../../contexts/PluginContext';

// Modal de visualização/download/exclusão dos documentos de uma matrícula (coordenação).
export default function ModalDocumentosMatricula({ matricula, documentos, loading, onFechar, onDownload, onDeletar }) {
  const { vocabulario, plural } = usePlugin();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="cartao max-h-[90vh] w-full max-w-4xl space-y-6 overflow-y-auto p-6">
        {/* Topo do Modal */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--borda)] pb-4">
          <div>
            <h3 className="titulo-secao text-xl">
              {plural(vocabulario.documento)} e laudos
            </h3>
            <p className="subtitulo mt-1">
              {vocabulario.aluno}:{' '}
              <strong className="text-[var(--texto-forte)]">{matricula.aluno.nome}</strong>{' '}
              ({matricula.aluno.matricula}) · {vocabulario.disciplina}:{' '}
              <strong className="text-[var(--texto-forte)]">
                {matricula.disciplina.codigo} — {matricula.disciplina.nome}
              </strong>
            </p>
          </div>
          <button
            onClick={onFechar}
            className="btn-contorno px-2.5 py-1 text-base leading-none"
            title="Fechar"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <p className="animate-pulse py-10 text-center text-sm text-[var(--texto-fraco)]">Carregando histórico de anexos...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. DOCUMENTOS ENVIADOS PELO ALUNO (Laudos Médicos, Entregas) */}
            <ListaDocumentos
              variante="modal"
              cor="blue"
              titulo={`Enviados pelo ${vocabulario.aluno}`}
              legenda="Laudos e Entregas"
              vazioTexto={`Nenhum ${vocabulario.documento.toLowerCase()} anexado pelo ${vocabulario.aluno.toLowerCase()}.`}
              documentos={documentos.enviados_pelo_aluno}
              onDownload={onDownload}
              onDelete={onDeletar}
              perfil="COORDENADOR"
            />

            {/* 2. DOCUMENTOS ENVIADOS PELO PROFESSOR (Planos de Aula, Atividades) */}
            <ListaDocumentos
              variante="modal"
              cor="emerald"
              titulo={`Enviados pelo ${vocabulario.professor}`}
              legenda="Planos e Materiais"
              vazioTexto={`Nenhum ${vocabulario.documento.toLowerCase()} anexado pelo ${vocabulario.professor.toLowerCase()}.`}
              documentos={documentos.enviados_pelo_professor}
              onDownload={onDownload}
              onDelete={onDeletar}
              perfil="COORDENADOR"
            />
          </div>
        )}

        <div className="flex justify-end border-t border-[var(--borda)] pt-2">
          <button type="button" onClick={onFechar} className="btn-contorno">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
