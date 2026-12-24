import { useState } from 'react'
import { CATEGORIES, QUESTIONS, TICKETS } from '../data/tickets.js'
import { errorRate, summarize, weakQuestions } from '../stats.js'
import Code from './Code.jsx'
import Icon from './Icon.jsx'

const level = (acc) => (acc === null ? 'none' : acc >= 80 ? 'hi' : acc >= 50 ? 'mid' : 'lo')

export default function Stats({ t, lang, stats, onTrainWeak, onReset }) {
  const [open, setOpen] = useState(null)
  const all = summarize(stats)
  const weak = weakQuestions(stats).slice(0, 10)

  if (all.total === 0) {
    return (
      <div className="stats fade-in">
        <div className="page-head"><h2>{t.stats}</h2></div>
        <div className="empty big"><div className="hero-badge" aria-hidden="true"><Icon name="chart" size={28} /></div><p>{t.noStats}</p></div>
      </div>
    )
  }

  return (
    <div className="stats fade-in">
      <div className="page-head">
        <h2>{t.stats}</h2>
        <div className="row-gap">
          <button className="btn btn-red" onClick={onTrainWeak} disabled={weak.length === 0}>
            <Icon name="target" size={18} /> {t.trainWeak} {weak.length > 0 && `(${weakQuestions(stats).length})`}
          </button>
          <button
            className="btn btn-outline"
            onClick={() => {
              if (window.confirm(t.resetConfirm)) onReset()
            }}
          >
            <Icon name="trash" size={18} /> {t.resetStats}
          </button>
        </div>
      </div>

      <div className="stat-tiles">
        <div className="stat-tile red">
          <div className="ring-progress big" style={{ '--p': all.acc ?? 0 }}>
            <span>{all.acc ?? 0}%</span>
          </div>
          <small>{t.accuracy}</small>
        </div>
        <div className="stat-tile">
          <strong>{all.total}</strong>
          <small>{t.statsAnswers}</small>
          <span className="tile-sub">✓ {all.r} · ✕ {all.w}</span>
        </div>
        <div className="stat-tile">
          <strong>{all.seen}<em>/{QUESTIONS.length}</em></strong>
          <small>{t.statsSeen}</small>
        </div>
        <div className="stat-tile">
          <strong>{all.mastered}<em>/{QUESTIONS.length}</em></strong>
          <small>{t.statsMastered}</small>
        </div>
      </div>

      <section className="stats-section">
        <h3>{t.byCats}</h3>
        <div className="cat-bars">
          {CATEGORIES.map((c) => {
            const s = summarize(stats, QUESTIONS.filter((q) => q.cat === c))
            return (
              <div key={c} className={`cat-bar ${level(s.acc)}`}>
                <span className={`chip cat-${c}`}>{c}</span>
                <div className="bar">
                  <span style={{ width: `${s.acc ?? 0}%` }} />
                </div>
                <strong>{s.acc === null ? '—' : `${s.acc}%`}</strong>
                <small className="muted">✓{s.r} ✕{s.w}</small>
              </div>
            )
          })}
        </div>
      </section>

      <section className="stats-section">
        <h3>{t.byTickets}</h3>
        <div className="heat">
          {TICKETS.map((tk) => {
            const s = summarize(stats, tk.questions)
            return (
              <div
                key={tk.num}
                className={`heat-cell ${level(s.acc)}`}
                title={s.acc === null ? t.notSeen : `${s.acc}%`}
              >
                <small>{t.ticket}</small>
                <strong>{tk.num}</strong>
                <span>{s.acc === null ? '—' : `${s.acc}%`}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="stats-section">
        <h3>{t.hardest}</h3>
        {weak.length === 0 ? (
          <div className="empty good"><Icon name="target" size={20} /> {t.noWeak}</div>
        ) : (
          <div className="qa-list">
            {weak.map((q, i) => {
              const s = stats[q.id]
              const isOpen = open === q.id
              return (
                <article key={q.id} className={`qa hard ${isOpen ? 'open' : ''}`}>
                  <div className="qa-head">
                    <span className="qa-num">{i + 1}</span>
                    <span className={`chip cat-${q.cat}`}>{q.cat}</span>
                    <span className="muted small">{t.ticket} {q.ticket}.{q.num}</span>
                    <span className="hard-score">
                      ✕{s.w} ✓{s.r} · {Math.round(errorRate(s) * 100)}%
                    </span>
                  </div>
                  <h4 className="qa-q">{q.q[lang]}</h4>
                  <div className="qa-answer">
                    <div className="qa-answer-inner">
                      <p>{q.a[lang]}</p>
                      <Code code={q.code} label={t.codeExample} />
                    </div>
                  </div>
                  <button className="qa-toggle" onClick={() => setOpen(isOpen ? null : q.id)}>
                    <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} size={18} /> {isOpen ? t.hideAnswer : t.showAnswer}
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
