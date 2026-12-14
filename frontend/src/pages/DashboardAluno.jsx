import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import AppShell from '../components/layout/AppShell';
import { baixarDocumento } from '../utils/documentos';
import { encerrarSessao } from '../utils/sessao';
import TabVisaoGeral from '../components/aluno/TabVisaoGeral';
import TabDocumentos from '../components/aluno/TabDocumentos';
import TabPreferencias from '../components/aluno/TabPreferencias';
import { usePlugin } from '../contexts/PluginContext';

// Página do painel do aluno: concentra apenas o estado, a carga de dados e os
// handlers de negócio. A renderização foi decomposta nas abas de components/aluno.
export default function DashboardAluno() {
  const navigate = useNavigate();
  const { vocabulario, flags, plural } = usePlugin();
  const [activeTab, setActiveTab] = useState('overview');

  // Dados do usuário logado
  const [usuario, setUsuario] = useState(null);

  // Estados principais
  const [matriculas, setMatriculas] = useState([]);
  const [matriculaSelecionada, setMatriculaSelecionada] = useState(null);
  const [documentosMatricula, setDocumentosMatricula] = useState({
    enviados_pelo_aluno: [],
    enviados_pelo_professor: [],
  });

  const [loading, setLoading] = useState(true);
  // Começa em true: a primeira carga acontece logo no mount, sem setState síncrono no efeito
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [erro, setErro] = useState('');

  // Preferências de aprendizagem por matrícula (texto em edição no formulário)
  const [preferencias, setPreferencias] = useState({});
  const [salvandoPref, setSalvandoPref] = useState(null);
  const [prefSalva, setPrefSalva] = useState(null);

  // Formulário de Upload de Documento
  const [uploadForm, setUploadForm] = useState({
    titulo: '',
    tipo: 'ATIVIDADE',
    arquivo: null,
  });

  // Logout declarado antes dos handlers que o utilizam no fluxo de erro
  const handleLogout = () => encerrarSessao(navigate);

  // 1. BUSCA DAS MATRÍCULAS DO ALUNO (GET /matriculas/minhas-matriculas-aluno)
  // Cadeia de promises (e não async/await) para o react-hooks/set-state-in-effect
  // não tratar os setStates como sincronos dentro do efeito de mount.
  const carregarMinhasMatriculas = useCallback(() => {
    return api
      .get('/matriculas/minhas-matriculas-aluno')
      .then((res) => {
        const lista = res.data || [];

        const userSalvo = localStorage.getItem('user');
        if (userSalvo) {
          setUsuario(JSON.parse(userSalvo));
        }
        setMatriculas(lista);

        // Preenche o rascunho das preferências com o valor salvo de cada matrícula
        const iniciais = {};
        lista.forEach((m) => {
          iniciais[m.id] = m.preferencias_do_aluno || '';
        });
        setPreferencias(iniciais);

        if (lista.length > 0) {
          setMatriculaSelecionada((atual) => atual || lista[0]);
        }
      })
      .catch((err) => {
        console.error('Erro ao carregar matrículas do aluno:', err);
        if (err.response?.status === 401 || err.response?.status === 403) {
          alert('Sessão expirada ou não autorizada. Faça login novamente.');
          encerrarSessao(navigate);
          return;
        }
        setErro('Não foi possível carregar suas disciplinas.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [navigate]);

  useEffect(() => {
    carregarMinhasMatriculas();
  }, [carregarMinhasMatriculas]);

  // 2. BUSCA DOS DOCUMENTOS DA MATRÍCULA SELECIONADA (GET /documentos/matricula/{id})
  // setLoadingDocs(true) acontece nos handlers de seleção; aqui só gravamos o resultado.
  const carregarDocumentosDaMatricula = useCallback((matriculaId) => {
    if (!matriculaId) return Promise.resolve();
    return api
      .get(`/documentos/matricula/${matriculaId}`)
      .then((res) => {
        setDocumentosMatricula({
          enviados_pelo_aluno: res.data.enviados_pelo_aluno || [],
          enviados_pelo_professor: res.data.enviados_pelo_professor || [],
        });
      })
      .catch((err) => {
        console.error('Erro ao buscar documentos da matrícula:', err);
        alert(err.response?.data?.detail || 'Erro ao carregar os anexos desta disciplina.');
      })
      .finally(() => {
        setLoadingDocs(false);
      });
  }, []);

  // A dependência é o id (e não o objeto) para a busca rodar na troca de vínculo
  const matriculaSelecionadaId = matriculaSelecionada ? matriculaSelecionada.id : null;

  useEffect(() => {
    if (matriculaSelecionadaId) {
      carregarDocumentosDaMatricula(matriculaSelecionadaId);
    }
  }, [matriculaSelecionadaId, carregarDocumentosDaMatricula]);

  // 3. UPLOAD DE DOCUMENTO PARA O PROFESSOR (POST /documentos/upload/{matricula_id})
  const handleUploadDocumento = async (e) => {
    e.preventDefault();
    if (!matriculaSelecionada) {
      alert('Selecione uma disciplina primeiro.');
      return;
    }
    if (!uploadForm.arquivo) {
      alert('Selecione um arquivo para enviar.');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('titulo', uploadForm.titulo.trim());
      formData.append('tipo', uploadForm.tipo);
      formData.append('arquivo', uploadForm.arquivo);

      await api.post(`/documentos/upload/${matriculaSelecionada.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      alert('Documento enviado ao professor com sucesso!');
      setUploadForm({ titulo: '', tipo: 'ATIVIDADE', arquivo: null });
      const fileInput = document.getElementById('inputFileAluno');
      if (fileInput) fileInput.value = '';

      setLoadingDocs(true);
      carregarDocumentosDaMatricula(matriculaSelecionada.id);
    } catch (err) {
      console.error('Erro no upload:', err);
      alert(err.response?.data?.detail || 'Falha ao realizar upload.');
    } finally {
      setUploading(false);
    }
  };

  // 4. DOWNLOAD E EXCLUSÃO DE DOCUMENTO (lógica compartilhada em utils/documentos)
  const handleDownloadDocumento = (docId, titulo) => baixarDocumento(docId, titulo);

  const handleDeletarDocumento = async (docId) => {
    if (!confirm('Deseja realmente excluir este documento?')) return;
    try {
      await api.delete(`/documentos/${docId}`);
      alert('Documento excluído com sucesso.');
      setLoadingDocs(true);
      carregarDocumentosDaMatricula(matriculaSelecionada.id);
    } catch (err) {
      console.error('Erro ao deletar documento:', err);
      alert(err.response?.data?.detail || 'Erro ao excluir o documento.');
    }
  };

  // 5. PREFERÊNCIAS DE APRENDIZAGEM (PATCH /matriculas/{id}/preferencias)
  const editarPreferencia = (matriculaId, texto) => {
    setPreferencias((prev) => ({ ...prev, [matriculaId]: texto }));
    setPrefSalva(null);
  };

  const salvarPreferencia = async (matriculaId) => {
    try {
      setSalvandoPref(matriculaId);
      const res = await api.patch(`/matriculas/${matriculaId}/preferencias`, {
        preferencias_do_aluno: preferencias[matriculaId] ?? '',
      });

      // O backend devolve a matrícula completa: mantém listas e rascunho em sincronia
      setMatriculas((prev) => prev.map((m) => (m.id === matriculaId ? res.data : m)));
      setPreferencias((prev) => ({ ...prev, [matriculaId]: res.data.preferencias_do_aluno || '' }));
      setPrefSalva(matriculaId);
    } catch (err) {
      console.error('Erro ao salvar preferências:', err);
      alert(err.response?.data?.detail || 'Erro ao salvar suas preferências.');
    } finally {
      setSalvandoPref(null);
    }
  };

  // 6. Seleção e navegação (setLoadingDocs(true) aqui: é handler, não efeito)
  // Quando a matrícula escolhida já é a selecionada, o efeito acima não roda:
  // a busca é feita aqui, senão o spinner de documentos ficaria para sempre.
  const selecionarMatricula = (m) => {
    setLoadingDocs(true);
    setMatriculaSelecionada(m);
    if (m.id === matriculaSelecionadaId) {
      carregarDocumentosDaMatricula(m.id);
    }
  };

  const selecionarMatriculaPorId = (matriculaId) => {
    const sel = matriculas.find((m) => m.id === matriculaId);
    if (sel) selecionarMatricula(sel);
  };

  const verDocumentosDaMatricula = (m) => {
    selecionarMatricula(m);
    setActiveTab('documentos');
  };

  // Classes literais completas (o Tailwind não gera classes a partir de template dinâmico)
  const abas = [
    { id: 'overview', label: 'Visão geral' },
    { id: 'documentos', label: `${plural(vocabulario.documento)} e atividades` },
    ...(flags.preferencias_editaveis_pelo_aluno
      ? [{ id: 'preferencias', label: 'Minhas preferências' }]
      : []),
  ];

  return (
    <AppShell
      titulo={`Painel do ${vocabulario.aluno}`}
      subtitulo="Minha jornada de aprendizagem"
      usuario={usuario}
      abas={abas}
      activeTab={activeTab}
      onTab={setActiveTab}
      onLogout={handleLogout}
    >
      {loading && (
        <div className="cartao p-8 text-center">
          <p className="animate-pulse text-sm font-medium text-[var(--texto-fraco)]">
            Buscando seus {plural(vocabulario.disciplina).toLowerCase()} no servidor...
          </p>
        </div>
      )}

      {erro && !loading && (
        <div className="mb-6 rounded-[var(--raio-card)] border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {erro}
        </div>
      )}

      {!loading && matriculas.length === 0 && !erro && (
        <div className="cartao border-dashed p-10 text-center">
          <p className="titulo-secao text-lg">
            Você ainda não possui vínculo com {vocabulario.disciplina.toLowerCase()}
          </p>
          <p className="subtitulo mt-2">
            Assim que a {vocabulario.coordenador.toLowerCase()} registrar seu {vocabulario.vinculo.toLowerCase()}, seus {plural(vocabulario.disciplina).toLowerCase()} e {plural(vocabulario.documento).toLowerCase()} aparecem aqui.
          </p>
        </div>
      )}

        {/* 1. ABA VISÃO GERAL */}
        {!loading && matriculas.length > 0 && activeTab === 'overview' && (
          <TabVisaoGeral matriculas={matriculas} onVerDocumentos={verDocumentosDaMatricula} />
        )}

        {/* 2. ABA DOCUMENTOS & ATIVIDADES */}
        {!loading && matriculas.length > 0 && activeTab === 'documentos' && (
          <TabDocumentos
            matriculas={matriculas}
            matriculaSelecionada={matriculaSelecionada}
            onSelectMatricula={selecionarMatriculaPorId}
            uploadForm={uploadForm}
            setUploadForm={setUploadForm}
            uploading={uploading}
            onSubmitUpload={handleUploadDocumento}
            loadingDocs={loadingDocs}
            documentosMatricula={documentosMatricula}
            onDownload={handleDownloadDocumento}
            onDeletar={handleDeletarDocumento}
          />
        )}

        {/* 3. ABA PREFERÊNCIAS DE APRENDIZAGEM */}
        {!loading && matriculas.length > 0 && activeTab === 'preferencias' && (
          <TabPreferencias
            matriculas={matriculas}
            preferencias={preferencias}
            onEditar={editarPreferencia}
            onSalvar={salvarPreferencia}
            salvandoId={salvandoPref}
            salvoId={prefSalva}
            somenteLeitura={!flags.preferencias_editaveis_pelo_aluno}
          />
        )}
    </AppShell>
  );
}
