import { BY_ID } from '../data/tickets.js'
import Code from './Code.jsx'
import Icon from './Icon.jsx'

const CONFETTI = Array.from({ length: 40 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 53) % 30) / 10,
  dur: 3 + ((i * 17) % 20) / 10,
  size: 6 + ((i * 7) % 8),
  white: i % 3 === 0,
}))

export default function Results({ t, lang, result, best, onAgain, onSetup, onHome }) {
  const { log, score, record } = result
  const right = log.filter((l) => l.correct).length
  const pct = log.length ? Math.round((right / log.length) * 100) : 0
  const mistakes = log.filter((l) => !l.correct)
  const grade = pct >= 80 ? t.gradeTop : pct >= 50 ? t.gradeMid : t.gradeLow
  const medal = pct >= 80 ? 'trophy' : pct >= 50 ? 'award' : 'book'
  const tone = pct >= 80 ? 'success' : pct >= 50 ? 'warn' : 'danger'

  return (
    <div className="results fade-in">
      {pct >= 70 && (
        <div className="confetti" aria-hidden="true">
          {CONFETTI.map((c, i) => (
            <span
              key={i}
              className={c.white ? 'w' : ''}
              style={{
                left: `${c.left}%`,
                width: c.size,
                height: c.size * 1.6,
                animationDelay: `${c.delay}s`,
                animationDuration: `${c.dur}s`,
              }}
            />
          ))}
        </div>
      )}

      <section className="result-hero pop-in">
        <div className={`hero-badge big ${tone}`} aria-hidden="true"><Icon name={medal} size={34} /></div>
        {record && <div className="record"><Icon name="star" size={16} /> {t.newRecord}</div>}
        <h2>{t.results}</h2>
        <div className="result-score">{score}</div>
        <p className="result-grade">{grade}</p>

        <div className="result-stats">
          <div>
            <div className="ring-progress big" style={{ '--p': pct }}>
              <span>{pct}%</span>
            </div>
            <small>{t.accuracy}</small>
          </div>
          <div>
            <strong>{right}/{log.length}</strong>
            <small>{t.correctCount}</small>
          </div>
          <div>
            <strong>{best}</strong>
            <small>{t.statBest}</small>
          </div>
        </div>

        <div className="row-gap center">
          <button className="btn btn-red btn-lg" onClick={onAgain}><Icon name="refresh" size={18} /> {t.playAgain}</button>
          <button className="btn btn-outline btn-lg" onClick={onSetup}><Icon name="sliders" size={18} /> {t.game}</button>
          <button className="btn btn-outline btn-lg" onClick={onHome}><Icon name="home" size={18} /> {t.toHome}</button>
        </div>
      </section>

      <section className="review">
        <h3>{t.mistakes}</h3>
        {mistakes.length === 0 ? (
          <div className="empty good"><Icon name="target" size={20} /> {t.noMistakes}</div>
        ) : (
          <div className="qa-list">
            {mistakes.map((m) => {
              const q = BY_ID[m.qid]
              return (
                <article key={m.qid} className="review-item">
                  <div className="qa-head">
                    <span className="qa-num">{q.ticket}.{q.num}</span>
                    <span className={`chip cat-${q.cat}`}>{q.cat}</span>
                  </div>
                  <h4 className="qa-q">{q.q[lang]}</h4>
                  <p className="review-wrong">
                    <b>✕ {t.yourAnswer}:</b> {m.chosen ? BY_ID[m.chosen].a[lang] : t.noAnswer}
                  </p>
                  <p className="review-right">
                    <b>✓ {t.rightAnswer}:</b> {q.a[lang]}
                  </p>
                  <Code code={q.code} label={t.codeExample} />
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
