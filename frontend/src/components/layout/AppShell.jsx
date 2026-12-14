// Casca única dos painéis (aluno, professor, coordenação).
//
// A estrutura do layout muda com o nível de ensino ativo (data no plugin):
//   barra     -> Ensino Médio: faixa escura no topo + abas sublinhadas;
//   acolhedor -> Educação Infantil: cabeçalho claro, navegação em pílulas;
//   rail      -> Ensino Superior: trilho lateral acadêmico + conteúdo denso.
// Cores, raios e tipografia vêm dos tokens em index.css (var(--...)).
import useTheme from '../../hooks/useTheme';
import ThemeToggle from '../ThemeToggle';
import { usePlugin } from '../../contexts/PluginContext';

function Marca({ tom = 'escuro' }) {
  const { vocabulario } = usePlugin();
  const tile =
    tom === 'escuro'
      ? 'bg-white/10 text-[var(--cabecalho-texto)] border border-white/15'
      : 'bg-[var(--acento)] text-white';
  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[calc(var(--raio-controle)*0.75)] text-sm font-black ${tile}`}
        aria-hidden="true"
      >
        S
      </span>
      <div className="leading-tight">
        <p className="text-[15px] font-bold tracking-tight">SAEI</p>
        <p className="text-[11px] opacity-80">{vocabulario.nivel}</p>
      </div>
    </div>
  );
}

function Acoes({ tom, isDarkMode, setTheme, onLogout, onAtualizar }) {
  return (
    <div className="flex items-center gap-2">
      {onAtualizar && (
        <button
          type="button"
          onClick={onAtualizar}
          className={
            tom === 'escuro'
              ? 'rounded-[var(--raio-controle)] border border-white/25 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10'
              : 'btn-contorno'
          }
        >
          Atualizar
        </button>
      )}
      <ThemeToggle isDarkMode={isDarkMode} setTheme={setTheme} tone={tom} />
      <button type="button" onClick={onLogout} className="btn-sair">
        Sair
      </button>
    </div>
  );
}

export default function AppShell({
  titulo,
  subtitulo,
  usuario,
  abas,
  activeTab,
  onTab,
  onLogout,
  onAtualizar,
  children,
}) {
  const { aparencia, vocabulario } = usePlugin();
  const { isDarkMode, setTheme } = useTheme();
  const identificacao = usuario?.nome ? `${subtitulo} · ${usuario.nome}` : subtitulo;

  // --- Ensino Superior: trilho lateral ---
  if (aparencia === 'rail') {
    return (
      <div className="fundo-app flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col bg-[var(--cabecalho)] px-5 py-6 text-[var(--cabecalho-texto)] lg:flex">
          <div className="border-b border-white/10 pb-5">
            <p className="text-[11px] uppercase tracking-[0.22em] opacity-70">Sistema de apoio</p>
            <p className="mt-1 font-serif text-2xl font-semibold">SAEI</p>
            <p className="mt-0.5 text-xs opacity-80">{vocabulario.nivel}</p>
          </div>

          <nav className="mt-6 space-y-1" aria-label="Seções do painel">
            {abas.map((aba, indice) => {
              const ativo = activeTab === aba.id;
              return (
                <button
                  key={aba.id}
                  onClick={() => onTab(aba.id)}
                  className={`flex w-full items-center gap-3 border-l-2 px-3 py-2 text-left text-[13px] transition ${
                    ativo
                      ? 'border-[var(--acento)] bg-white/10 font-semibold text-white'
                      : 'border-transparent text-[var(--cabecalho-fraco)] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-60">0{indice + 1}</span>
                  <span className="leading-snug">{aba.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-white/10 pt-4">
            <p className="text-[11px] uppercase tracking-[0.18em] opacity-60">Sessão</p>
            <p className="mt-1 truncate text-sm">{usuario?.nome || 'Sessão ativa'}</p>
            <div className="mt-3">
              <Acoes tom="escuro" isDarkMode={isDarkMode} setTheme={setTheme} onLogout={onLogout} onAtualizar={onAtualizar} />
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-[var(--borda)] bg-[var(--superficie)] px-4 py-3 lg:px-8">
            <div className="min-w-0">
              <p className="rotulo">{titulo}</p>
              <p className="truncate text-xs text-[var(--texto-fraco)]">{identificacao}</p>
            </div>
            <div className="lg:hidden">
              <Acoes tom="claro" isDarkMode={isDarkMode} setTheme={setTheme} onLogout={onLogout} onAtualizar={onAtualizar} />
            </div>
          </header>

          <nav className="flex gap-2 overflow-x-auto border-b border-[var(--borda)] bg-[var(--superficie)] px-4 py-2 lg:hidden">
            {abas.map((aba) => (
              <button
                key={aba.id}
                onClick={() => onTab(aba.id)}
                className={`whitespace-nowrap border px-3 py-1.5 text-xs font-semibold ${
                  activeTab === aba.id
                    ? 'border-[var(--acento)] bg-[var(--acento-suave)] text-[var(--acento-forte)]'
                    : 'border-[var(--borda)] text-[var(--texto-fraco)]'
                }`}
              >
                {aba.label}
              </button>
            ))}
          </nav>

          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    );
  }

  // --- Educação Infantil: cabeçalho claro e navegação em pílulas ---
  if (aparencia === 'acolhedor') {
    return (
      <div className="fundo-app min-h-screen">
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
          <header className="flex flex-wrap items-center justify-between gap-4 border border-[var(--borda)] bg-[var(--cabecalho)] px-5 py-4 text-[var(--cabecalho-texto)] [border-radius:var(--raio-card)]">
            <div className="flex items-center gap-4">
              <Marca tom="claro" />
              <span className="hidden h-8 w-px bg-[var(--cabecalho-fraco)]/30 sm:block" />
              <div className="hidden sm:block">
                <p className="text-sm font-bold">{titulo}</p>
                <p className="text-xs opacity-75">{identificacao}</p>
              </div>
            </div>
            <Acoes tom="claro" isDarkMode={isDarkMode} setTheme={setTheme} onLogout={onLogout} onAtualizar={onAtualizar} />
          </header>

          <div className="mt-3 sm:hidden">
            <p className="text-sm font-bold text-[var(--texto-forte)]">{titulo}</p>
            <p className="text-xs text-[var(--texto-fraco)]">{identificacao}</p>
          </div>

          <nav
            className="mt-4 flex gap-2 overflow-x-auto pb-1"
            aria-label="Seções do painel"
          >
            {abas.map((aba) => {
              const ativo = activeTab === aba.id;
              return (
                <button
                  key={aba.id}
                  onClick={() => onTab(aba.id)}
                  className={`whitespace-nowrap px-4 py-2 text-[13px] font-semibold transition ${
                    ativo
                      ? 'bg-[var(--acento)] text-white shadow-[var(--sombra)]'
                      : 'border border-[var(--borda)] bg-[var(--superficie)] text-[var(--texto)] hover:bg-[var(--superficie-2)]'
                  }`}
                  style={{ borderRadius: 'var(--raio-controle)' }}
                >
                  {aba.label}
                </button>
              );
            })}
          </nav>
        </div>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    );
  }

  // --- Ensino Médio (padrão): faixa institucional + abas sublinhadas ---
  return (
    <div className="fundo-app flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-[var(--cabecalho)] px-6 py-4 text-[var(--cabecalho-texto)]">
        <div className="flex items-center gap-4">
          <Marca tom="escuro" />
          <span className="hidden h-9 w-px bg-white/15 md:block" />
          <div className="hidden md:block">
            <p className="text-sm font-semibold">{titulo}</p>
            <p className="text-xs text-[var(--cabecalho-fraco)]">{identificacao}</p>
          </div>
        </div>
        <Acoes tom="escuro" isDarkMode={isDarkMode} setTheme={setTheme} onLogout={onLogout} onAtualizar={onAtualizar} />
      </header>

      <div className="border-b border-[var(--borda)] bg-[var(--superficie)] px-6">
        <nav className="flex gap-6 overflow-x-auto" aria-label="Seções do painel">
          {abas.map((aba) => {
            const ativo = activeTab === aba.id;
            return (
              <button
                key={aba.id}
                onClick={() => onTab(aba.id)}
                className={`whitespace-nowrap border-b-2 px-0.5 py-3 text-sm font-semibold transition ${
                  ativo
                    ? 'border-[var(--acento)] text-[var(--acento-forte)]'
                    : 'border-transparent text-[var(--texto-fraco)] hover:text-[var(--texto)]'
                }`}
              >
                {aba.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-b border-[var(--borda)] bg-[var(--superficie)] px-6 py-2 md:hidden">
        <p className="text-sm font-semibold text-[var(--texto-forte)]">{titulo}</p>
        <p className="text-xs text-[var(--texto-fraco)]">{identificacao}</p>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 p-6">{children}</main>
    </div>
  );
}
