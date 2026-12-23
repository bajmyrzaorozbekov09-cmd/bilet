import { CATEGORIES, QUESTIONS, TICKETS } from '../data/tickets.js'

export default function Home({ t, learned, best, go, openSetup }) {
  const pct = Math.round((learned.length / TICKETS.length) * 100)
  const modes = [
    { id: 'study', icon: '📖', title: t.study, text: t.modeStudyText, action: () => go('study') },
    { id: 'cards', icon: '🃏', title: t.cards, text: t.modeCardsText, action: () => go('cards') },
    { id: 'game', icon: '🏆', title: t.game, text: t.modeGameText, action: openSetup, hot: true },
    { id: 'exam', icon: '📝', title: t.exam, text: t.modeExamText, action: () => go('exam') },
  ]

  return (
    <div className="home fade-in">
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <span className="ring r1" />
          <span className="ring r2" />
          <span className="ring r3" />
        </div>
        <div className="hero-content">
          <div className="chips">
            {CATEGORIES.map((c) => (
              <span key={c} className="chip chip-light">{c}</span>
            ))}
          </div>
          <h1>{t.heroTitle}</h1>
          <p>{t.heroText}</p>
          <div className="hero-actions">
            <button className="btn btn-white btn-lg" onClick={openSetup}>
              ▶ {t.startGame}
            </button>
            <button className="btn btn-ghost-light btn-lg" onClick={() => go('study')}>
              {t.startStudy}
            </button>
          </div>
        </div>

        <div className="hero-stats">
          <div className="stat">
            <div className="ring-progress" style={{ '--p': pct }}>
              <span>{learned.length}/{TICKETS.length}</span>
            </div>
            <small>{t.statLearned}</small>
          </div>
          <div className="stat">
            <strong>{best}</strong>
            <small>{t.statBest}</small>
          </div>
          <div className="stat">
            <strong>{QUESTIONS.length}</strong>
            <small>{t.statQuestions}</small>
          </div>
        </div>
      </section>

      <section className="modes">
        {modes.map((m, i) => (
          <button
            key={m.id}
            className={`mode-card ${m.hot ? 'hot' : ''}`}
            style={{ animationDelay: `${i * 80}ms` }}
            onClick={m.action}
          >
            <span className="mode-icon">{m.icon}</span>
            <h3>{m.title}</h3>
            <p>{m.text}</p>
            <span className="mode-go">{t.open} →</span>
          </button>
        ))}
      </section>
    </div>
  )
}
