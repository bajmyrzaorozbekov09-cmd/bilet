import { useEffect, useEffectEvent } from 'react'
import { BY_ID, CATEGORIES, QUESTIONS } from '../data/tickets.js'
import { shuffle } from '../utils.js'
import { play } from '../sound.js'
import { smartOrder } from '../stats.js'
import Code from './Code.jsx'
import { usePersisted } from '../usePersisted.js'
import Icon from './Icon.jsx'

const idsFor = (cat) => QUESTIONS.filter((q) => cat === 'all' || q.cat === cat).map((q) => q.id)

export default function Flashcards({ t, lang, stats, onAnswer }) {
  const [cat, setCat] = usePersisted('exam.ui.cards.cat', 'all')
  const [deck, setDeck] = usePersisted('exam.ui.cards.deck', () => idsFor('all'))
  const [idx, setIdx] = usePersisted('exam.ui.cards.idx', 0)
  const [flipped, setFlipped] = usePersisted('exam.ui.cards.flipped', false)
  const [known, setKnown] = usePersisted('exam.ui.cards.known', [])
  const [unknown, setUnknown] = usePersisted('exam.ui.cards.unknown', [])

  const reset = (ids) => {
    setDeck(ids)
    setIdx(0)
    setFlipped(false)
    setKnown([])
    setUnknown([])
  }

  const chooseCat = (c) => {
    setCat(c)
    reset(idsFor(c))
  }

  const flip = () => {
    setFlipped((f) => !f)
    play('flip')
  }

  const done = idx >= deck.length
  const card = done ? null : BY_ID[deck[idx]]

  const mark = (isKnown) => {
    if (!card) return
    onAnswer(card.id, isKnown)
    if (isKnown) setKnown([...known, card.id])
    else setUnknown([...unknown, card.id])
    play(isKnown ? 'correct' : 'click')
    if (idx + 1 >= deck.length) play('win')
    setFlipped(false)
    setIdx(idx + 1)
  }

  const onKey = useEffectEvent((e) => {
    if (e.target.tagName === 'INPUT' || done) return
    if (e.code === 'Space') {
      e.preventDefault()
      flip()
    } else if (e.key === 'ArrowRight') mark(true)
    else if (e.key === 'ArrowLeft') mark(false)
  })

  useEffect(() => {
    const h = (e) => onKey(e)
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const pct = deck.length ? Math.round((idx / deck.length) * 100) : 0

  return (
    <div className="cards-page fade-in">
      <div className="page-head">
        <h2>{t.cards}</h2>
        <div className="row-gap">
          <button
            className="btn btn-outline"
            onClick={() => reset(smartOrder(QUESTIONS.filter((q) => deck.includes(q.id)), stats).map((q) => q.id))}
          >
            <Icon name="sparkles" size={18} /> {t.weakFirst}
          </button>
          <button className="btn btn-outline" onClick={() => reset(shuffle(deck))}><Icon name="shuffle" size={18} /> {t.shuffle}</button>
          <button className="btn btn-outline" onClick={() => reset(idsFor(cat))}><Icon name="refresh" size={18} /> {t.restart}</button>
        </div>
      </div>

      <div className="filters center">
        {['all', ...CATEGORIES].map((c) => (
          <button key={c} className={`filter ${cat === c ? 'active' : ''}`} onClick={() => chooseCat(c)}>
            {c === 'all' ? t.all : c}
          </button>
        ))}
      </div>

      <div className="cards-progress">
        <span className="pill good">✓ {known.length}</span>
        <div className="bar"><span style={{ width: `${pct}%` }} /></div>
        <span className="pill bad">↺ {unknown.length}</span>
      </div>

      {done ? (
        <div className="cards-done pop-in">
          <div className="hero-badge success" aria-hidden="true"><Icon name="trophy" size={28} /></div>
          <h3>{t.cardsDone}</h3>
          <div className="done-stats">
            <div><strong className="good-text">{known.length}</strong><small>{t.known}</small></div>
            <div><strong className="bad-text">{unknown.length}</strong><small>{t.unknown}</small></div>
          </div>
          <div className="row-gap center">
            {unknown.length > 0 && (
              <button className="btn btn-red" onClick={() => reset(shuffle(unknown))}>
                <Icon name="refresh" size={18} /> {t.repeatUnknown} ({unknown.length})
              </button>
            )}
            <button className="btn btn-outline" onClick={() => reset(idsFor(cat))}>{t.restart}</button>
          </div>
        </div>
      ) : (
        <>
          <p className="muted center">{idx + 1} / {deck.length}</p>
          <div className="flip-scene" key={card.id}>
            <div
              role="button"
              tabIndex={0}
              aria-label={flipped ? t.hideAnswer : t.showAnswer}
              className={`flip-card ${flipped ? 'flipped' : ''}`}
              onClick={flip}
              onKeyDown={(e) => {
                if (e.key === 'Enter') flip()
              }}
            >
              <div className="flip-face front">
                <div className="flip-meta">
                  <span className={`chip cat-${card.cat}`}>{card.cat}</span>
                  <span>{t.ticket} {card.ticket} · №{card.num}</span>
                </div>
                <small className="flip-kind">{t.question}</small>
                <p className="flip-text">{card.q[lang]}</p>
                <span className="flip-hint"><Icon name="rotate" size={14} /> {t.flipHint}</span>
              </div>
              <div className="flip-face back">
                <div className="flip-meta">
                  <span className="chip chip-light">{card.cat}</span>
                  <span>{t.ticket} {card.ticket} · №{card.num}</span>
                </div>
                <small className="flip-kind">{t.answer}</small>
                <p className="flip-text">{card.a[lang]}</p>
                <span className="flip-hint"><Icon name="rotate" size={14} /> {t.flipHint}</span>
              </div>
            </div>
          </div>
          {flipped && card.code && (
            <div className="cards-code slide-in">
              <Code code={card.code} label={t.codeExample} />
            </div>
          )}
          <div className="cards-actions">
            <button className="btn btn-outline btn-lg flip-btn" onClick={flip}>
              <Icon name="rotate" size={18} /> {flipped ? t.hideAnswer : t.showAnswer}
            </button>
          </div>
          <div className="cards-actions">
            <button className="btn btn-outline btn-lg" onClick={() => mark(false)}><Icon name="refresh" size={18} /> {t.unknown}</button>
            <button className="btn btn-red btn-lg" onClick={() => mark(true)}><Icon name="check" size={18} /> {t.know}</button>
          </div>
          <p className="muted center small">Space — ↻ · ← {t.unknown} · → {t.know}</p>
        </>
      )}
    </div>
  )
}
