import ListaDocumentos from '../ListaDocumentos';
import { usePlugin } from '../../contexts/PluginContext';

// Aba "Documentos e laudos": seletor de matrícula, upload e listas divididas.
export default function TabDocumentos({
  matriculas,
  matriculaSelecionada,
  onSelectMatricula,
  uploadForm,
  setUploadForm,
  uploading,
  onSubmitUpload,
  loadingDocs,
  documentosMatricula,
  onDownload,
  onDeletar,
}) {
  const { vocabulario, plural } = usePlugin();
  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="titulo-secao">{plural(vocabulario.documento)} e atividades</h2>
          <p className="subtitulo mt-1">Gerencie laudos, atividades adaptadas e planos de aula</p>
        </div>

        {matriculas.length > 0 && (
          <label className="flex items-center gap-2 text-xs font-semibold text-[var(--texto-fraco)]">
            {vocabulario.vinculo}
            <select
              value={matriculaSelecionada ? matriculaSelecionada.id : ''}
              onChange={(e) => onSelectMatricula(Number(e.target.value))}
              className="campo w-auto py-1.5 text-xs"
            >
              {matriculas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.aluno.nome} ({m.disciplina.codigo})
                </option>
              ))}
            </select>
          </label>
        )}
      </header>

      {matriculaSelecionada && (
        <div className="faixa-info flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
          <div>
            <span className="rotulo mr-2">{vocabulario.aluno}</span>
            <span className="font-medium">{matriculaSelecionada.aluno.nome}</span>{' '}
            <span className="font-mono text-xs text-[var(--texto-fraco)]">({matriculaSelecionada.aluno.matricula})</span>
          </div>
          <div>
            <span className="rotulo mr-2">{vocabulario.disciplina}</span>
            <span className="font-medium">
              {matriculaSelecionada.disciplina.codigo} — {matriculaSelecionada.disciplina.nome}
            </span>
          </div>
        </div>
      )}

      {matriculaSelecionada && (
        <form onSubmit={onSubmitUpload} className="cartao space-y-4 p-6">
          <h3 className="text-sm font-bold text-[var(--texto-forte)]">
            Enviar novo {vocabulario.documento.toLowerCase()} ao {vocabulario.aluno.toLowerCase()}
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block">
              <span className="rotulo mb-1 block">Título do documento</span>
              <input
                type="text"
                placeholder="Ex: Plano adaptado — semana 1"
                value={uploadForm.titulo}
                onChange={(e) => setUploadForm({ ...uploadForm, titulo: e.target.value })}
                className="campo"
                required
              />
            </label>

            <label className="block">
              <span className="rotulo mb-1 block">Tipo de material</span>
              <select
                value={uploadForm.tipo}
                onChange={(e) => setUploadForm({ ...uploadForm, tipo: e.target.value })}
                className="campo"
              >
                <option value="PLANO_DE_AULA">Plano de aula adaptado</option>
                <option value="ATIVIDADE">Atividade adaptada</option>
                <option value="LAUDO_MEDICO">Laudo médico</option>
                <option value="OUTROS">Outros documentos</option>
              </select>
            </label>

            <label className="block">
              <span className="rotulo mb-1 block">Arquivo (PDF, imagem)</span>
              <input
                id="inputFileProfessor"
                type="file"
                onChange={(e) => setUploadForm({ ...uploadForm, arquivo: e.target.files[0] })}
                className="campo text-xs file:mr-2 file:rounded-md file:border-0 file:bg-[var(--acento)] file:px-2 file:py-1 file:text-xs file:text-white"
                required
              />
            </label>
          </div>

          <button type="submit" disabled={uploading} className="btn-primario">
            {uploading ? 'Enviando arquivo...' : 'Anexar documento'}
          </button>
        </form>
      )}

      {loadingDocs ? (
        <p className="animate-pulse py-6 text-center text-sm text-[var(--texto-fraco)]">
          Carregando anexos do {vocabulario.vinculo.toLowerCase()}...
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ListaDocumentos
            variante="painel"
            cor="blue"
            titulo={`Enviados pelo ${vocabulario.aluno}`}
            legenda="Laudos e entregas"
            vazioTexto={`Nenhum anexo enviado pelo ${vocabulario.aluno.toLowerCase()}.`}
            documentos={documentosMatricula.enviados_pelo_aluno}
            onDownload={onDownload}
            perfil="PROFESSOR"
          />

          <ListaDocumentos
            variante="painel"
            cor="emerald"
            titulo="Enviados por você"
            legenda="Planos e materiais"
            vazioTexto={`Você ainda não anexou materiais para este vínculo de ${vocabulario.aluno.toLowerCase()}.`}
            documentos={documentosMatricula.enviados_pelo_professor}
            onDownload={onDownload}
            onDelete={onDeletar}
            perfil="PROFESSOR"
          />
        </div>
      )}
    </div>
  );
}
