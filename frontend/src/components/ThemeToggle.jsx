// Seletor de tema Sol/Lua. A tonalidade acompanha o fundo onde ele é usado:
//   escuro -> cabeçalhos e trilhos com fundo forte;
//   claro  -> superfícies claras (login, cabeçalho da Educação Infantil).
const TONS = {
  escuro: {
    container: 'border border-white/20 bg-white/10',
    botaoBase: 'flex h-7 w-7 items-center justify-center rounded-full transition',
    claroAtivo: 'bg-white text-amber-500 shadow-sm',
    claroInativo: 'text-white/70 hover:text-white',
    escuroAtivo: 'bg-slate-900 text-yellow-300 shadow-sm',
    escuroInativo: 'text-white/70 hover:text-white',
    icone: 'h-3.5 w-3.5',
  },
  claro: {
    container: 'border border-[var(--borda)] bg-[var(--superficie)]',
    botaoBase: 'flex h-7 w-7 items-center justify-center rounded-full transition',
    claroAtivo: 'bg-amber-100 text-amber-700 shadow-sm',
    claroInativo: 'text-[var(--texto-fraco)] hover:text-[var(--texto)]',
    escuroAtivo: 'bg-[var(--acento)] text-white shadow-sm',
    escuroInativo: 'text-[var(--texto-fraco)] hover:text-[var(--texto)]',
    icone: 'h-3.5 w-3.5',
  },
};

export default function ThemeToggle({ isDarkMode, setTheme, tone = 'claro' }) {
  const t = TONS[tone] || TONS.claro;

  return (
    <div className={`flex items-center gap-1 rounded-full p-1 ${t.container}`}>
      <button
        type="button"
        onClick={() => setTheme(false)}
        className={`${t.botaoBase} ${!isDarkMode ? t.claroAtivo : t.claroInativo}`}
        title="Modo claro"
        aria-label="Modo claro"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={t.icone}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
          />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => setTheme(true)}
        className={`${t.botaoBase} ${isDarkMode ? t.escuroAtivo : t.escuroInativo}`}
        title="Modo escuro"
        aria-label="Modo escuro"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={t.icone}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
          />
        </svg>
      </button>
    </div>
  );
}
