import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useTheme from '../hooks/useTheme';
import ThemeToggle from '../components/ThemeToggle';
import { usePlugin } from '../contexts/PluginContext';

export default function Login() {
  const navigate = useNavigate();
  const { vocabulario } = usePlugin();
  const [identificador, setIdentificador] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const { isDarkMode, setTheme } = useTheme();

  // Submissão do formulário de autenticação
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setLoading(true);

    try {
      // O OAuth2 do FastAPI espera os dados no padrão application/x-www-form-urlencoded
      const params = new URLSearchParams();
      params.append('username', identificador.trim());
      params.append('password', password);

      const response = await api.post('/auth/login', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      const token = response.data.access_token;
      localStorage.setItem('token', token);

      const userRes = await api.get('/auth/me');
      const user = userRes.data;
      localStorage.setItem('user', JSON.stringify(user));

      if (user.role === 'COORDENADOR') {
        navigate('/coordenador/dashboard');
      } else if (user.role === 'PROFESSOR') {
        navigate('/professor/dashboard');
      } else if (user.role === 'ALUNO') {
        navigate('/aluno/dashboard');
      } else {
        setErro('Perfil de usuário não reconhecido pelo sistema.');
      }
    } catch (err) {
      console.error('Erro de autenticação:', err);
      const msg = err.response?.data?.detail || 'Erro ao conectar com o servidor.';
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
          <p className="rotulo">Sistema de apoio à educação inclusiva</p>
          <h1 className="titulo-secao mt-1 text-3xl">Entrar no SAEI</h1>
          <span className="chip-codigo mt-3 inline-block !text-[11px]">{vocabulario.nivel}</span>
        </div>

        {erro && (
          <div className="mb-4 rounded-[var(--raio-controle)] border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="rotulo mb-1 block">E-mail ou {vocabulario.vinculo}</span>
            <input
              type="text"
              required
              autoComplete="username"
              placeholder={`Digite seu e-mail ou ${vocabulario.vinculo.toLowerCase()}`}
              value={identificador}
              onChange={(e) => setIdentificador(e.target.value)}
              className="campo"
            />
          </label>

          <label className="block">
            <span className="rotulo mb-1 block">Senha</span>
            <div className="relative">
              <input
                type={mostrarSenha ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="campo pr-10"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--texto-fraco)] hover:text-[var(--texto)] focus:outline-none"
                tabIndex="-1"
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {mostrarSenha ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <button type="submit" disabled={loading} className="btn-primario w-full py-2.5">
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--texto-fraco)]">
          Ainda não tem conta?{' '}
          <Link to="/cadastro" className="font-semibold text-[var(--acento)] hover:underline">
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
}
