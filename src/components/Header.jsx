export default function Header({ t, lang, setLang, screen, go, openSetup, muted, toggleMute, theme, toggleTheme }) {
  const nav = [
    { id: 'home', label: t.home, icon: '⌂' },
    { id: 'study', label: t.study, icon: '📖' },
    { id: 'cards', label: t.cards, icon: '🃏' },
    { id: 'setup', label: t.game, icon: '🎮' },
    { id: 'exam', label: t.exam, icon: '📝' },
  ]
  const isActive = (id) =>
    id === 'setup' ? ['setup', 'game', 'results'].includes(screen) : screen === id

  return (
    <header className="header">
      <div className="header-inner">
        <button className="brand" onClick={() => go('home')}>
          <span className="brand-logo">Э</span>
          <span className="brand-text">
            <strong>{t.brand}</strong>
            <small>{t.brandSub}</small>
          </span>
        </button>

        <nav className="nav">
          {nav.map((n) => (
            <button
              key={n.id}
              className={`nav-btn ${isActive(n.id) ? 'active' : ''}`}
              onClick={() => (n.id === 'setup' ? openSetup() : go(n.id))}
            >
              <span className="nav-icon" aria-hidden="true">{n.icon}</span>
              <span className="nav-label">{n.label}</span>
            </button>
          ))}
        </nav>

        <button
          className={`theme-btn ${theme}`}
          onClick={toggleTheme}
          title={theme === 'dark' ? t.themeLight : t.themeDark}
          aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
        >
          <span className="theme-icon sun">☀️</span>
          <span className="theme-icon moon">🌙</span>
        </button>

        <button
          className={`sound-btn ${muted ? 'off' : ''}`}
          onClick={toggleMute}
          title={muted ? t.soundOff : t.soundOn}
          aria-label={muted ? t.soundOff : t.soundOn}
        >
          {muted ? '🔇' : '🔊'}
        </button>

        <div className="lang" role="group" aria-label="Language">
          {['ru', 'ky'].map((l) => (
            <button
              key={l}
              className={`lang-btn ${lang === l ? 'active' : ''}`}
              onClick={() => setLang(l)}
            >
              {l === 'ru' ? 'RU' : 'KG'}
            </button>
          ))}
          <span className={`lang-pill ${lang}`} />
        </div>
      </div>
    </header>
  )
}
