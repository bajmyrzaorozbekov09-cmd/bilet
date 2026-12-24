import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'

const GAME_SCREENS = ['setup', 'game', 'results']

export default function Header({
  t,
  lang,
  setLang,
  screen,
  go,
  openSetup,
  muted,
  toggleMute,
  theme,
  toggleTheme,
}) {
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef(null)

  const primary = [
    { id: 'home', label: t.home, icon: 'home' },
    { id: 'study', label: t.study, icon: 'book' },
    { id: 'cards', label: t.cards, icon: 'cards' },
    { id: 'setup', label: t.game, icon: 'play' },
  ]
  const secondary = [
    { id: 'write', label: t.write, icon: 'pen' },
    { id: 'exam', label: t.exam, icon: 'exam' },
    { id: 'stats', label: t.stats, icon: 'chart' },
  ]

  const isActive = (id) => (id === 'setup' ? GAME_SCREENS.includes(screen) : screen === id)
  const open = (id) => {
    setMoreOpen(false)
    if (id === 'setup') openSetup()
    else go(id)
  }
  const moreActive = secondary.some((s) => isActive(s.id))

  // Закрытие меню «Ещё» по Escape и клику снаружи
  useEffect(() => {
    if (!moreOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMoreOpen(false)
    }
    const onClick = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onClick)
    moreRef.current?.querySelector('.more-menu button')?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onClick)
    }
  }, [moreOpen])

  const themeLabel = theme === 'dark' ? t.themeLight : t.themeDark
  const soundLabel = muted ? t.soundOff : t.soundOn

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <button className="brand" onClick={() => open('home')} aria-label={t.home}>
            <span className="brand-logo" aria-hidden="true">Э</span>
            <span className="brand-text">
              <strong>{t.brand}</strong>
              <small>{t.brandSub}</small>
            </span>
          </button>

          <nav className="tabs" aria-label={t.menu}>
            {[...primary, ...secondary].map((n) => (
              <button
                key={n.id}
                className={`tab ${isActive(n.id) ? 'active' : ''}`}
                aria-current={isActive(n.id) ? 'page' : undefined}
                onClick={() => open(n.id)}
              >
                {n.label}
              </button>
            ))}
          </nav>

          <div className="header-tools">
            <button className="icon-btn" onClick={toggleTheme} title={themeLabel} aria-label={themeLabel}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
            </button>
            <button
              className="icon-btn"
              onClick={toggleMute}
              title={soundLabel}
              aria-label={soundLabel}
              aria-pressed={!muted}
            >
              <Icon name={muted ? 'mute' : 'volume'} size={20} />
            </button>
            <div className="lang" role="group" aria-label="Язык / Тил">
              {['ru', 'ky'].map((l) => (
                <button
                  key={l}
                  className={`lang-btn ${lang === l ? 'active' : ''}`}
                  aria-pressed={lang === l}
                  onClick={() => setLang(l)}
                >
                  {l === 'ru' ? 'RU' : 'KG'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Нижняя панель — только на телефоне */}
      <nav className="tabbar" aria-label={t.menu}>
        {primary.map((n) => (
          <button
            key={n.id}
            className={`tabbar-btn ${isActive(n.id) ? 'active' : ''}`}
            aria-current={isActive(n.id) ? 'page' : undefined}
            onClick={() => open(n.id)}
          >
            <Icon name={n.icon} />
            <span>{n.label}</span>
          </button>
        ))}
        <div className="more" ref={moreRef}>
          <button
            className={`tabbar-btn ${moreActive || moreOpen ? 'active' : ''}`}
            aria-expanded={moreOpen}
            aria-haspopup="true"
            onClick={() => setMoreOpen(!moreOpen)}
          >
            <Icon name="more" />
            <span>{t.more}</span>
          </button>
          {moreOpen && (
            <div className="more-menu" role="menu">
              {secondary.map((n) => (
                <button
                  key={n.id}
                  role="menuitem"
                  className={isActive(n.id) ? 'active' : ''}
                  onClick={() => open(n.id)}
                >
                  <Icon name={n.icon} size={20} />
                  {n.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>
    </>
  )
}
