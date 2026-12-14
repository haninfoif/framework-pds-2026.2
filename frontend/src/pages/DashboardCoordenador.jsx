import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import AppShell from '../components/layout/AppShell';
import { baixarDocumento } from '../utils/documentos';
import { encerrarSessao } from '../utils/sessao';
import TabVisaoGeral from '../components/coordenador/TabVisaoGeral';
import TabTutoria from '../components/coordenador/TabTutoria';
import TabDisciplinas from '../components/coordenador/TabDisciplinas';
import TabProfessores from '../components/coordenador/TabProfessores';
import TabMatriculas from '../components/coordenador/TabMatriculas';
import ModalEditarDisciplina from '../components/coordenador/ModalEditarDisciplina';
import ModalMudarProfessor from '../components/coordenador/ModalMudarProfessor';
import ModalDocumentosMatricula from '../components/coordenador/ModalDocumentosMatricula';
import { usePlugin } from '../contexts/PluginContext';

// Página do painel da coordenação: concentra apenas o estado, a carga de dados e os
// handlers de negócio. A renderização foi decomposta nas abas/modais de components/coordenador.
export default function DashboardCoordenador() {
  const navigate = useNavigate();
  const { vocabulario, plural } = usePlugin();
  const [activeTab, setActiveTab] = useState('overview');

  // Estados com dados reais do banco
  const [disciplinas, setDisciplinas] = useState([]);
  const [professores, setProfessores] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [tutorados, setTutorados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  // Formulários de cadastro
  const [novaDisciplina, setNovaDisciplina] = useState({ nome: '', codigo: '' });
  const [novaMatricula, setNovaMatricula] = useState({
    aluno_matricula: '',
    professor_email: '',
    disciplina_codigo: '',
  });
  const [matriculaTutorar, setMatriculaTutorar] = useState('');

  // Modais de edição
  const [disciplinaEditando, setDisciplinaEditando] = useState(null);
  const [novoNomeDisciplina, setNovoNomeDisciplina] = useState('');
  const [matriculaEditando, setMatriculaEditando] = useState(null);
  const [novoProfessorEmail, setNovoProfessorEmail] = useState('');

  // Modal de Documentos e Anexos da Matrícula (Para o Coordenador ver e baixar)
  const [matriculaDocsVisualizando, setMatriculaDocsVisualizando] = useState(null);
  const [documentosMatricula, setDocumentosMatricula] = useState({
    enviados_pelo_aluno: [],
    enviados_pelo_professor: [],
  });
  const [loadingDocs, setLoadingDocs] = useState(false);

  // Logout declarado antes dos handlers que o utilizam no fluxo de erro
  const handleLogout = () => encerrarSessao(navigate);

  // 1. BUSCA COMPLETA DE DADOS NO BACKEND
  const carregarDadosDoBanco = async () => {
    try {
      setLoading(true);
      setErro('');

      const [resDisciplinas, resProfessores, resMatriculas, resTutorados] = await Promise.all([
        api.get('/disciplinas/'),
        api.get('/auth/professores'),
        api.get('/matriculas/'),
        api.get('/coordenador/meus-vinculos'),
      ]);

      setDisciplinas(resDisciplinas.data);
      setProfessores(resProfessores.data);
      setMatriculas(resMatriculas.data);
      setTutorados(resTutorados.data.tutorados || []);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        alert('Sessão expirada ou não autorizada. Faça login novamente.');
        handleLogout();
        return;
      }
      setErro('Não foi possível carregar os dados do servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDadosDoBanco();
  }, []);

  // 2. CARREGAR DOCUMENTOS DE UMA MATRÍCULA SELECIONADA
  const abrirModalDocumentos = async (matricula) => {
    setMatriculaDocsVisualizando(matricula);
    setLoadingDocs(true);
    try {
      const res = await api.get(`/documentos/matricula/${matricula.id}`);
      setDocumentosMatricula({
        enviados_pelo_aluno: res.data.enviados_pelo_aluno || [],
        enviados_pelo_professor: res.data.enviados_pelo_professor || [],
      });
    } catch (err) {
      console.error('Erro ao buscar documentos:', err);
      alert(err.response?.data?.detail || 'Erro ao carregar os documentos desta matrícula.');
    } finally {
      setLoadingDocs(false);
    }
  };

  // 3. DOWNLOAD E EXCLUSÃO DE DOCUMENTO (lógica compartilhada em utils/documentos)
  const handleDownloadDocumento = (docId, titulo) => baixarDocumento(docId, titulo);

  const handleDeletarDocumento = async (docId) => {
    if (!confirm('Como coordenador, tem certeza que deseja excluir este documento permanentemente?')) return;
    try {
      await api.delete(`/documentos/${docId}`);
      alert('Documento excluído.');
      if (matriculaDocsVisualizando) {
        abrirModalDocumentos(matriculaDocsVisualizando);
      }
    } catch (err) {
      console.error('Erro ao excluir documento:', err);
      alert(err.response?.data?.detail || 'Erro ao excluir documento.');
    }
  };

  // 4. AÇÕES DE DISCIPLINA
  const handleAddDisciplina = async (e) => {
    e.preventDefault();
    try {
      await api.post('/disciplinas/criar', {
        nome: novaDisciplina.nome.trim(),
        codigo: novaDisciplina.codigo.trim().toUpperCase(),
      });
      setNovaDisciplina({ nome: '', codigo: '' });
      carregarDadosDoBanco();
    } catch (err) {
      alert(err.response?.data?.detail || 'Erro ao cadastrar disciplina.');
    }
  };

  const handleEditarNomeDisciplina = async (e) => {
    e.preventDefault();
    if (!novoNomeDisciplina.trim()) return;

    try {
      await api.patch(`/disciplinas/${disciplinaEditando.codigo}/nome`, {
        novo_nome: novoNomeDisciplina.trim(),
      });
      setDisciplinaEditando(null);
      setNovoNomeDisciplina('');
      carregarDadosDoBanco();
    } catch (err) {
      alert(err.response?.data?.detail || 'Erro ao atualizar nome da disciplina.');
    }
  };

  const handleDeletarDisciplina = async (codigo) => {
    if (!confirm(`Atenção: Ao excluir ${codigo}, as matrículas ligadas a ela serão canceladas. Deseja continuar?`)) {
      return;
    }

    try {
      await api.delete(`/disciplinas/${codigo}`);
      carregarDadosDoBanco();
    } catch (err) {
      alert(err.response?.data?.detail || 'Erro ao excluir disciplina.');
    }
  };

  // 5. AÇÕES DE MATRÍCULA
  const handleAddMatricula = async (e) => {
    e.preventDefault();
    try {
      await api.post('/matriculas/criar', {
        aluno_matricula: novaMatricula.aluno_matricula.trim(),
        professor_email: novaMatricula.professor_email,
        disciplina_codigo: novaMatricula.disciplina_codigo,
      });
      setNovaMatricula({ aluno_matricula: '', professor_email: '', disciplina_codigo: '' });
      carregarDadosDoBanco();
    } catch (err) {
      alert(err.response?.data?.detail || 'Erro ao efetivar matrícula.');
    }
  };

  const handleMudarProfessor = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/matriculas/${matriculaEditando.id}/mudar-professor`, {
        novo_professor_email: novoProfessorEmail,
      });
      setMatriculaEditando(null);
      setNovoProfessorEmail('');
      carregarDadosDoBanco();
    } catch (err) {
      alert(err.response?.data?.detail || 'Erro ao mudar professor.');
    }
  };

  const handleDeletarMatricula = async (id) => {
    if (!confirm('Deseja realmente cancelar esta matrícula?')) return;
    try {
      await api.delete(`/matriculas/${id}`);
      carregarDadosDoBanco();
    } catch (err) {
      alert(err.response?.data?.detail || 'Erro ao cancelar matrícula.');
    }
  };

  // 6. AÇÕES DE TUTORIA
  const handleVincularTutor = async (e) => {
    e.preventDefault();
    if (!matriculaTutorar.trim()) return;

    try {
      await api.post('/aluno/definir-coordenador-tutor', {
        aluno_matricula: matriculaTutorar.trim(),
      });
      alert('Você agora é o tutor responsável por este aluno!');
      setMatriculaTutorar('');
      carregarDadosDoBanco();
    } catch (err) {
      alert(err.response?.data?.detail || 'Erro ao vincular tutoria.');
    }
  };

  // 7. Abertura dos modais a partir das tabelas
  // A edição busca os dados atuais da disciplina no servidor (GET /disciplinas/{codigo})
  // para não editar um nome já desatualizado na lista carregada no início da sessão.
  const abrirEdicaoDisciplina = async (disc) => {
    setDisciplinaEditando(disc);
    setNovoNomeDisciplina(disc.nome);
    try {
      const res = await api.get(`/disciplinas/${disc.codigo}`);
      setDisciplinaEditando(res.data);
      setNovoNomeDisciplina(res.data.nome);
    } catch (err) {
      // Sem internet/servidor: o modal segue com os dados da lista (fallback)
      console.error('Erro ao buscar disciplina para edição:', err);
    }
  };

  const abrirTrocaProfessor = (m) => {
    setMatriculaEditando(m);
    setNovoProfessorEmail(m.professor.email);
  };

  // Classes literais completas (o Tailwind não gera classes a partir de template dinâmico)
  const abas = [
    { id: 'overview', label: 'Visão geral' },
    { id: 'tutoria', label: `Tutoria (${tutorados.length})` },
    { id: 'disciplinas', label: `${plural(vocabulario.disciplina)} (${disciplinas.length})` },
    { id: 'professores', label: `${plural(vocabulario.professor)} (${professores.length})` },
    { id: 'matriculas', label: `${plural(vocabulario.vinculo)} (${matriculas.length})` },
  ];

  return (
    <AppShell
      titulo="Painel de gestão"
      subtitulo={`Gestão inclusiva e acompanhamento · ${vocabulario.coordenador}`}
      abas={abas}
      activeTab={activeTab}
      onTab={setActiveTab}
      onLogout={handleLogout}
      onAtualizar={carregarDadosDoBanco}
    >
      {loading && (
        <div className="cartao p-8 text-center">
          <p className="animate-pulse text-sm font-medium text-[var(--texto-fraco)]">Carregando dados...</p>
        </div>
      )}

      {erro && !loading && (
        <div className="mb-6 rounded-[var(--raio-card)] border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {erro}
        </div>
      )}

        {/* 1. ABA VISÃO GERAL */}
        {!loading && activeTab === 'overview' && (
          <TabVisaoGeral
            tutorados={tutorados}
            disciplinas={disciplinas}
            professores={professores}
            matriculas={matriculas}
          />
        )}

        {/* 2. ABA TUTORIA INCLUSIVA */}
        {!loading && activeTab === 'tutoria' && (
          <TabTutoria
            tutorados={tutorados}
            matriculaTutorar={matriculaTutorar}
            setMatriculaTutorar={setMatriculaTutorar}
            onVincularTutor={handleVincularTutor}
          />
        )}

        {/* 3. ABA DISCIPLINAS */}
        {!loading && activeTab === 'disciplinas' && (
          <TabDisciplinas
            disciplinas={disciplinas}
            novaDisciplina={novaDisciplina}
            setNovaDisciplina={setNovaDisciplina}
            onAddDisciplina={handleAddDisciplina}
            onEditarDisciplina={abrirEdicaoDisciplina}
            onDeletarDisciplina={handleDeletarDisciplina}
          />
        )}

        {/* 4. ABA PROFESSORES */}
        {!loading && activeTab === 'professores' && <TabProfessores professores={professores} />}

        {/* 5. ABA MATRÍCULAS COM VISUALIZAÇÃO DE DOCUMENTOS */}
        {!loading && activeTab === 'matriculas' && (
          <TabMatriculas
            matriculas={matriculas}
            professores={professores}
            disciplinas={disciplinas}
            novaMatricula={novaMatricula}
            setNovaMatricula={setNovaMatricula}
            onAddMatricula={handleAddMatricula}
            onVerDocumentos={abrirModalDocumentos}
            onMudarProfessor={abrirTrocaProfessor}
            onDeletarMatricula={handleDeletarMatricula}
          />
        )}

      {/* MODAL 1: EDITAR NOME DE DISCIPLINA */}
      {disciplinaEditando && (
        <ModalEditarDisciplina
          disciplina={disciplinaEditando}
          novoNome={novoNomeDisciplina}
          setNovoNome={setNovoNomeDisciplina}
          onSubmit={handleEditarNomeDisciplina}
          onCancelar={() => setDisciplinaEditando(null)}
        />
      )}

      {/* MODAL 2: MUDAR PROFESSOR DA MATRÍCULA */}
      {matriculaEditando && (
        <ModalMudarProfessor
          matricula={matriculaEditando}
          professores={professores}
          novoEmail={novoProfessorEmail}
          setNovoEmail={setNovoProfessorEmail}
          onSubmit={handleMudarProfessor}
          onCancelar={() => setMatriculaEditando(null)}
        />
      )}

      {/* MODAL 3: VISUALIZAR E BAIXAR DOCUMENTOS / LAUDOS (COORDENAÇÃO) */}
      {matriculaDocsVisualizando && (
        <ModalDocumentosMatricula
          matricula={matriculaDocsVisualizando}
          documentos={documentosMatricula}
          loading={loadingDocs}
          onFechar={() => setMatriculaDocsVisualizando(null)}
          onDownload={handleDownloadDocumento}
          onDeletar={handleDeletarDocumento}
        />
      )}
    </AppShell>
  );
}
