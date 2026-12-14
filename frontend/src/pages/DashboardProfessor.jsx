import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import AppShell from '../components/layout/AppShell';
import { baixarDocumento } from '../utils/documentos';
import { encerrarSessao } from '../utils/sessao';
import TabVisaoGeral from '../components/professor/TabVisaoGeral';
import TabAlunos from '../components/professor/TabAlunos';
import TabDocumentos from '../components/professor/TabDocumentos';
import { usePlugin } from '../contexts/PluginContext';

// Página do painel do professor: concentra apenas o estado, a carga de dados e os
// handlers de negócio. A renderização foi decomposta nas abas de components/professor.
export default function DashboardProfessor() {
  const navigate = useNavigate();
  const { vocabulario, plural } = usePlugin();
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
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [erro, setErro] = useState('');

  // Formulário de Upload de Documento
  const [uploadForm, setUploadForm] = useState({
    titulo: '',
    tipo: 'PLANO_DE_AULA',
    arquivo: null,
  });

  // Logout declarado antes dos handlers que o utilizam no fluxo de erro
  const handleLogout = () => encerrarSessao(navigate);

  // 1. BUSCA DAS MATRÍCULAS DO PROFESSOR (GET /matriculas/minhas-matriculas-professor)
  const carregarMinhasMatriculas = async () => {
    try {
      setLoading(true);
      setErro('');

      const userSalvo = localStorage.getItem('user');
      if (userSalvo) {
        setUsuario(JSON.parse(userSalvo));
      }

      const res = await api.get('/matriculas/minhas-matriculas-professor');
      const lista = res.data.matriculas || [];
      setMatriculas(lista);

      if (lista.length > 0 && !matriculaSelecionada) {
        setMatriculaSelecionada(lista[0]);
      }
    } catch (err) {
      console.error('Erro ao carregar matrículas do professor:', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        alert('Sessão expirada ou não autorizada. Faça login novamente.');
        handleLogout();
        return;
      }
      setErro('Não foi possível carregar suas turmas e alunos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarMinhasMatriculas();
  }, []);

  // 2. BUSCA DOS DOCUMENTOS DA MATRÍCULA SELECIONADA (GET /documentos/matricula/{id})
  const carregarDocumentosDaMatricula = async (matriculaId) => {
    if (!matriculaId) return;
    try {
      setLoadingDocs(true);
      const res = await api.get(`/documentos/matricula/${matriculaId}`);
      setDocumentosMatricula({
        enviados_pelo_aluno: res.data.enviados_pelo_aluno || [],
        enviados_pelo_professor: res.data.enviados_pelo_professor || [],
      });
    } catch (err) {
      console.error('Erro ao buscar documentos da matrícula:', err);
      alert(err.response?.data?.detail || 'Erro ao carregar anexos desta matrícula.');
    } finally {
      setLoadingDocs(false);
    }
  };

  // A dependência é o id (e não o objeto) para a busca rodar na troca de vínculo
  const matriculaSelecionadaId = matriculaSelecionada ? matriculaSelecionada.id : null;

  useEffect(() => {
    if (matriculaSelecionadaId) {
      carregarDocumentosDaMatricula(matriculaSelecionadaId);
    }
  }, [matriculaSelecionadaId]);

  // 3. UPLOAD DE DOCUMENTO (POST /documentos/upload/{matricula_id})
  const handleUploadDocumento = async (e) => {
    e.preventDefault();
    if (!matriculaSelecionada) {
      alert('Selecione uma matrícula primeiro.');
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

      alert('Documento enviado com sucesso!');
      setUploadForm({ titulo: '', tipo: 'PLANO_DE_AULA', arquivo: null });
      const fileInput = document.getElementById('inputFileProfessor');
      if (fileInput) fileInput.value = '';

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
      carregarDocumentosDaMatricula(matriculaSelecionada.id);
    } catch (err) {
      console.error('Erro ao deletar documento:', err);
      alert(err.response?.data?.detail || 'Erro ao excluir o documento.');
    }
  };

  // Quando a matrícula escolhida já é a selecionada, o efeito acima não roda:
  // a busca é feita aqui para os documentos não ficarem desatualizados.
  const selecionarMatricula = (m) => {
    setMatriculaSelecionada(m);
    if (m.id === matriculaSelecionadaId) {
      carregarDocumentosDaMatricula(m.id);
    }
  };

  // 5. Seleção de matrícula pela lista da aba de documentos
  const selecionarMatriculaPorId = (matriculaId) => {
    const sel = matriculas.find((m) => m.id === matriculaId);
    if (sel) selecionarMatricula(sel);
  };

  // Visão geral: "Ver Laudos e Arquivos" leva à aba de documentos com a matrícula escolhida
  const verDocumentosDaMatricula = (m) => {
    selecionarMatricula(m);
    setActiveTab('documentos');
  };

  const disciplinasUnicas = Array.from(new Set(matriculas.map((m) => m.disciplina.codigo)));

  // Classes literais completas (o Tailwind não gera classes a partir de template dinâmico)
  const abas = [
    { id: 'overview', label: 'Visão geral' },
    { id: 'alunos', label: `${plural(vocabulario.aluno)} e ${plural(vocabulario.disciplina)} (${matriculas.length})` },
    { id: 'documentos', label: `${plural(vocabulario.documento)} e laudos` },
  ];

  return (
    <AppShell
      titulo={`Painel do ${vocabulario.professor}`}
      subtitulo="Gestão pedagógica e material inclusivo"
      usuario={usuario}
      abas={abas}
      activeTab={activeTab}
      onTab={setActiveTab}
      onLogout={handleLogout}
    >
      {loading && (
        <div className="cartao p-8 text-center">
          <p className="animate-pulse text-sm font-medium text-[var(--texto-fraco)]">
            Buscando suas turmas no servidor...
          </p>
        </div>
      )}

      {erro && !loading && (
        <div className="mb-6 rounded-[var(--raio-card)] border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {erro}
        </div>
      )}

        {/* 1. ABA VISÃO GERAL */}
        {!loading && activeTab === 'overview' && (
          <TabVisaoGeral matriculas={matriculas} disciplinasUnicas={disciplinasUnicas} />
        )}

        {/* 2. ABA MEUS ALUNOS E DISCIPLINAS */}
        {!loading && activeTab === 'alunos' && (
          <TabAlunos matriculas={matriculas} onVerDocumentos={verDocumentosDaMatricula} />
        )}

        {/* 3. ABA DOCUMENTOS & LAUDOS */}
        {!loading && activeTab === 'documentos' && (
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
    </AppShell>
  );
}
