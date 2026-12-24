import { useState } from 'react'
import { BY_ID, CATEGORIES, QUESTIONS } from '../data/tickets.js'
import { shuffle } from '../utils.js'
import { smartOrder } from '../stats.js'
import { play } from '../sound.js'
import Code from './Code.jsx'

const STOP = new Set([
  'который', 'которая', 'которые', 'чтобы', 'можно', 'например', 'через', 'нужно', 'если', 'этого',
  'жана', 'менен', 'үчүн', 'аркылуу', 'мисалы', 'болот', 'керек',
])

const words = (text) =>
  text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .split(/[^a-zа-яөүң0-9]+/i)
    .filter(Boolean)

const stem = (w) => w.slice(0, 5)

// Разбивает правильный ответ на части и отмечает слова, которые есть у пользователя.
function compare(answer, userText) {
  const userStems = new Set(words(userText).map(stem))
  const parts = answer.split(/([a-zA-Zа-яА-ЯёЁөүңӨҮҢ0-9]+)/)
  let keys = 0
  let hit = 0
  const marked = parts.map((p, i) => {
    const w = words(p)[0]
    if (!w || w.length < 4 || STOP.has(w)) return p
    keys++
    const ok = userStems.has(stem(w))
    if (ok) hit++
    return ok ? <mark key={i}>{p}</mark> : p
  })
  return { marked, pct: keys ? Math.round((hit / keys) * 100) : 0 }
}

const idsFor = (cat) => QUESTIONS.filter((q) => cat === 'all' || q.cat === cat)

export default function Write({ t, lang, stats, onAnswer }) {
  const [cat, setCat] = useState('all')
  const [deck, setDeck] = useState(() => idsFor('all').map((q) => q.id))
  const [idx, setIdx] = useState(0)
  const [text, setText] = useState('')
  const [checked, setChecked] = useState(false)
  const [score, setScore] = useState({ ok: 0, no: 0 })

  const reset = (ids) => {
    setDeck(ids)
    setIdx(0)
    setText('')
    setChecked(false)
    setScore({ ok: 0, no: 0 })
  }

  const done = idx >= deck.length
  const q = done ? null : BY_ID[deck[idx]]
  const result = checked && q ? compare(q.a[lang], text) : null

  const check = () => {
    if (checked) return
    setChecked(true)
    play('flip')
  }

  const grade = (ok) => {
    onAnswer(q.id, ok)
    setScore({ ok: score.ok + (ok ? 1 : 0), no: score.no + (ok ? 0 : 1) })
    play(ok ? 'correct' : 'click')
    if (idx + 1 >= deck.length) play('win')
    setIdx(idx + 1)
    setText('')
    setChecked(false)
  }

  const pct = deck.length ? Math.round((idx / deck.length) * 100) : 0

  return (
    <div className="write fade-in">
      <div className="page-head">
        <h2>✍️ {t.write}</h2>
        <div className="row-gap">
          <button className="btn btn-outline" onClick={() => reset(smartOrder(idsFor(cat), stats).map((x) => x.id))}>
            🧠 {t.weakFirst}
          </button>
          <button className="btn btn-outline" onClick={() => reset(shuffle(deck))}>🔀 {t.shuffle}</button>
        </div>
      </div>

      <div className="filters center">
        {['all', ...CATEGORIES].map((c) => (
          <button
            key={c}
            className={`filter ${cat === c ? 'active' : ''}`}
            onClick={() => {
              setCat(c)
              reset(idsFor(c).map((x) => x.id))
            }}
          >
            {c === 'all' ? t.all : c}
          </button>
        ))}
      </div>

      <div className="cards-progress">
        <span className="pill good">✓ {score.ok}</span>
        <div className="bar"><span style={{ width: `${pct}%` }} /></div>
        <span className="pill bad">✕ {score.no}</span>
      </div>

      {done ? (
        <div className="cards-done pop-in">
          <div className="big-emoji">✍️</div>
          <h3>{t.writeDone}</h3>
          <div className="done-stats">
            <div><strong className="good-text">{score.ok}</strong><small>{t.iKnew}</small></div>
            <div><strong className="bad-text">{score.no}</strong><small>{t.iDidnt}</small></div>
          </div>
          <div className="row-gap center">
            <button className="btn btn-red" onClick={() => reset(smartOrder(idsFor(cat), stats).map((x) => x.id))}>
              🧠 {t.weakFirst}
            </button>
            <button className="btn btn-outline" onClick={() => reset(idsFor(cat).map((x) => x.id))}>{t.restart}</button>
          </div>
        </div>
      ) : (
        <section className="write-card" key={q.id}>
          <div className="question-meta">
            <span className={`chip cat-${q.cat}`}>{q.cat}</span>
            <span className="muted">{t.ticket} {q.ticket} · №{q.num} · {idx + 1}/{deck.length}</span>
          </div>
          <h2 className="question-text">{q.q[lang]}</h2>

          {!checked ? (
            <>
              <textarea
                className="write-input"
                value={text}
                autoFocus
                rows={4}
                placeholder={t.writePlaceholder}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) check()
                }}
              />
              <div className="write-actions">
                <button className="btn btn-outline" onClick={check}>🙈 {t.reveal}</button>
                <button className="btn btn-red" onClick={check} disabled={!text.trim()}>✓ {t.check}</button>
              </div>
              <p className="muted small center">{t.ctrlEnter}</p>
            </>
          ) : (
            <div className="write-result slide-in">
              {text.trim() && (
                <div className="write-box mine">
                  <small>{t.yourText}</small>
                  <p>{text}</p>
                </div>
              )}
              <div className="write-box right">
                <small>✓ {t.rightAnswer}</small>
                <p>{text.trim() ? result.marked : q.a[lang]}</p>
              </div>
              {text.trim() && (
                <div className="match">
                  <div className="match-top">
                    <span>{t.match}</span>
                    <strong>{result.pct}%</strong>
                  </div>
                  <div className="bar"><span style={{ width: `${result.pct}%` }} /></div>
                  <small className="muted">{t.matchHint}</small>
                </div>
              )}
              <Code code={q.code} label={t.codeExample} />
              <div className="write-actions">
                <button className="btn btn-outline btn-lg" onClick={() => grade(false)}>✕ {t.iDidnt}</button>
                <button className="btn btn-red btn-lg" onClick={() => grade(true)}>✓ {t.iKnew}</button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
