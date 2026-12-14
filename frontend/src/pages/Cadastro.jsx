import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useTheme from '../hooks/useTheme';
import ThemeToggle from '../components/ThemeToggle';
import { usePlugin } from '../contexts/PluginContext';

function Olho({ aberto }) {
  return aberto ? (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  );
}

export default function Cadastro() {
  const navigate = useNavigate();
  const { vocabulario } = usePlugin();
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    role: 'ALUNO',
    matricula: '',
  });

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const { isDarkMode, setTheme } = useTheme();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    if (formData.senha !== formData.confirmarSenha) {
      setErro('As senhas digitadas não conferem.');
      return;
    }

    if (formData.senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      if (formData.role === 'ALUNO') {
        if (!formData.matricula.trim()) {
          setErro(`O ${vocabulario.vinculo.toLowerCase()} é obrigatório para ${vocabulario.aluno.toLowerCase()}s.`);
          setLoading(false);
          return;
        }
        await api.post('/auth/register/aluno', {
          nome: formData.nome,
          email: formData.email,
          senha: formData.senha,
          matricula: formData.matricula.trim(),
        });
      } else if (formData.role === 'PROFESSOR') {
        await api.post('/auth/register/professor', {
          nome: formData.nome,
          email: formData.email,
          senha: formData.senha,
        });
      } else if (formData.role === 'COORDENADOR') {
        await api.post('/auth/register/coordenador', {
          nome: formData.nome,
          email: formData.email,
          senha: formData.senha,
        });
      }

      alert('Cadastro realizado com sucesso! Faça login.');
      navigate('/login');
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.detail || 'Falha ao registrar usuário.';
      setErro(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fundo-app relative flex min-h-screen items-center justify-center p-4">
      <div className="absolute right-5 top-5">
        <ThemeToggle isDarkMode={isDarkMode} setTheme={setTheme} tone="claro" />
      </div>

      <div className="cartao w-full max-w-md p-8">
        <div className="mb-7 border-b border-[var(--borda)] pb-5">
          <p className="rotulo">Criar conta</p>
          <h1 className="titulo-secao mt-1 text-2xl">Cadastro no SAEI</h1>
          <p className="subtitulo mt-1">{vocabulario.nivel}</p>
        </div>

        {erro && (
          <div className="mb-4 rounded-[var(--raio-controle)] border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="rotulo mb-1 block">Nome completo</span>
            <input
              type="text"
              name="nome"
              required
              placeholder="Digite seu nome completo"
              value={formData.nome}
              onChange={handleChange}
              className="campo"
            />
          </label>

          <label className="block">
            <span className="rotulo mb-1 block">Papel de acesso</span>
            <select name="role" value={formData.role} onChange={handleChange} className="campo">
              <option value="ALUNO">{vocabulario.aluno}</option>
              <option value="PROFESSOR">{vocabulario.professor}</option>
              <option value="COORDENADOR">{vocabulario.coordenador}</option>
            </select>
          </label>

          {formData.role === 'ALUNO' && (
            <label className="block">
              <span className="rotulo mb-1 block">{vocabulario.vinculo} do {vocabulario.aluno}</span>
              <input
                type="text"
                name="matricula"
                required
                placeholder="Ex: 20260199"
                value={formData.matricula}
                onChange={handleChange}
                className="campo"
              />
            </label>
          )}

          <label className="block">
            <span className="rotulo mb-1 block">E-mail</span>
            <input
              type="email"
              name="email"
              required
              placeholder="seuemail@instituicao.edu.br"
              value={formData.email}
              onChange={handleChange}
              className="campo"
            />
          </label>

          <label className="block">
            <span className="rotulo mb-1 block">Senha</span>
            <div className="relative">
              <input
                type={mostrarSenha ? 'text' : 'password'}
                name="senha"
                required
                placeholder="Crie uma senha forte"
                value={formData.senha}
                onChange={handleChange}
                className="campo pr-10"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--texto-fraco)] hover:text-[var(--texto)] focus:outline-none"
                tabIndex="-1"
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              >
                <Olho aberto={mostrarSenha} />
              </button>
            </div>
          </label>

          <label className="block">
            <span className="rotulo mb-1 block">Confirmar senha</span>
            <div className="relative">
              <input
                type={mostrarConfirmarSenha ? 'text' : 'password'}
                name="confirmarSenha"
                required
                placeholder="Repita sua senha"
                value={formData.confirmarSenha}
                onChange={handleChange}
                className="campo pr-10"
              />
              <button
                type="button"
                onClick={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--texto-fraco)] hover:text-[var(--texto)] focus:outline-none"
                tabIndex="-1"
                aria-label={mostrarConfirmarSenha ? 'Ocultar confirmação' : 'Mostrar confirmação'}
              >
                <Olho aberto={mostrarConfirmarSenha} />
              </button>
            </div>
          </label>

          <button type="submit" disabled={loading} className="btn-primario w-full py-2.5">
            {loading ? 'Cadastrando...' : 'Cadastrar conta'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--texto-fraco)]">
          Já possui conta?{' '}
          <Link to="/login" className="font-semibold text-[var(--acento)] hover:underline">
            Voltar ao login
          </Link>
        </p>
      </div>
    </div>
  );
}
