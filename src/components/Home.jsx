import { QUESTIONS, TICKETS } from '../data/tickets.js'
import { summarize } from '../stats.js'
import Icon from './Icon.jsx'

function Progress({ value, label }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label={label}
    >
      <span style={{ width: `${value}%` }} />
    </div>
  )
}

export default function Home({ t, learned, best, bestAcc, stats, go, openSetup }) {
  const s = summarize(stats)
  const ticketsPct = Math.round((learned.length / TICKETS.length) * 100)
  const cardsPct = Math.round((s.mastered / QUESTIONS.length) * 100)

  const main = [
    {
      id: 'study',
      tone: 'red',
      icon: 'book',
      title: t.study,
      text: t.modeStudyText,
      value: `${learned.length}/${TICKETS.length}`,
      caption: t.statLearned,
      pct: ticketsPct,
      action: () => go('study'),
    },
    {
      id: 'cards',
      tone: 'blue',
      icon: 'cards',
      title: t.cards,
      text: t.modeCardsText,
      value: `${s.mastered}/${QUESTIONS.length}`,
      caption: t.statsMastered,
      pct: cardsPct,
      action: () => go('cards'),
    },
    {
      id: 'game',
      tone: 'amber',
      icon: 'play',
      title: t.game,
      text: t.modeGameText,
      value: `${bestAcc}%`,
      caption: `${t.bestAcc} · ${t.record}: ${best}`,
      pct: bestAcc,
      action: openSetup,
      primary: true,
    },
  ]

  const extra = [
    { id: 'write', tone: 'violet', icon: 'pen', title: t.write, text: t.modeWriteText },
    { id: 'exam', tone: 'red', icon: 'exam', title: t.exam, text: t.modeExamText },
    { id: 'stats', tone: 'teal', icon: 'chart', title: t.stats, text: t.modeStatsText },
  ]

  return (
    <div className="home fade-in">
      <section className="intro">
        <div className="intro-art" aria-hidden="true">
          <div className="art-card c3"><span className="chip cat-JS">JS</span><i /><i /></div>
          <div className="art-card c2"><span className="chip cat-CSS">CSS</span><i /><i /><i /></div>
          <div className="art-card c1">
            <span className="chip cat-React">React</span>
            <b>useState</b>
            <i /><i />
            <span className="art-ok">✓</span>
          </div>
        </div>
        <div className="intro-body">
        <p className="eyebrow">{t.brandSub}</p>
        <h1>{t.heroTitle}</h1>
        <p className="lead">{t.heroText}</p>
        <div className="intro-actions">
          <button className="btn btn-red btn-lg" onClick={openSetup}>
            <Icon name="play" size={18} /> {t.startGame}
          </button>
          <button className="btn btn-outline btn-lg" onClick={() => go('study')}>
            {t.startStudy}
          </button>
        </div>
        </div>
      </section>

      <section className="mode-grid" aria-label={t.modes}>
        {main.map((m) => (
          <button
            key={m.id}
            className={`mode-card tone-${m.tone} ${m.primary ? 'primary' : ''}`}
            onClick={m.action}
          >
            <span className="mode-top">
              <span className="mode-icon"><Icon name={m.icon} /></span>
              <span className="mode-value">{m.value}</span>
            </span>
            <span className="mode-title">{m.title}</span>
            <span className="mode-text">{m.text}</span>
            <Progress value={m.pct} label={`${m.title}: ${m.pct}%`} />
            <span className="mode-caption">{m.caption}</span>
          </button>
        ))}
      </section>

      <section className="extra">
        <h2 className="section-title">{t.otherModes}</h2>
        <div className="extra-list">
          {extra.map((m) => (
            <button key={m.id} className={`extra-item tone-${m.tone}`} onClick={() => go(m.id)}>
              <span className="mode-icon small"><Icon name={m.icon} size={20} /></span>
              <span className="extra-text">
                <strong>{m.title}</strong>
                <small>{m.text}</small>
              </span>
              <Icon name="arrow" size={18} />
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
