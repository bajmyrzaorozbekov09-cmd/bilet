import { CATEGORIES, QUESTIONS, TICKETS } from '../data/tickets.js'
import Code from './Code.jsx'
import { usePersisted } from '../usePersisted.js'
import Icon from './Icon.jsx'

// Случайный номер билета, не совпадающий с текущим
function randomTicketNum(current) {
  let n
  do n = 1 + Math.floor(Math.random() * TICKETS.length)
  while (n === current && TICKETS.length > 1)
  return n
}

function QAItem({ q, lang, t, open, onToggle, showTicket }) {
  return (
    <article className={`qa ${open ? 'open' : ''}`}>
      <div className="qa-head">
        <span className="qa-num">{showTicket ? `${q.ticket}.${q.num}` : q.num}</span>
        <span className={`chip cat-${q.cat}`}>{q.cat}</span>
      </div>
      <h4 className="qa-q">{q.q[lang]}</h4>
      <div className="qa-answer">
        <div className="qa-answer-inner">
          <p>{q.a[lang]}</p>
          <Code code={q.code} label={t.codeExample} />
        </div>
      </div>
      <button className="qa-toggle" onClick={onToggle}>
        <Icon name={open ? 'chevronUp' : 'chevronDown'} size={18} /> {open ? t.hideAnswer : t.showAnswer}
      </button>
    </article>
  )
}

export default function Study({ t, lang, learned, toggleLearned, onPlayTicket }) {
  const [cat, setCat] = usePersisted('exam.ui.study.cat', 'all')
  const [query, setQuery] = usePersisted('exam.ui.study.query', '')
  const [ticketNum, setTicketNum] = usePersisted('exam.ui.study.ticketNum', null)
  const [revealedList, setRevealedList] = usePersisted('exam.ui.study.revealed', [])
  const revealed = new Set(revealedList)
  const setRevealed = (set) => setRevealedList([...set])

  const toggle = (id) => {
    const next = new Set(revealed)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setRevealed(next)
  }

  const setMany = (ids, show) => {
    const next = new Set(revealed)
    ids.forEach((id) => (show ? next.add(id) : next.delete(id)))
    setRevealed(next)
  }

  const openTicket = (n) => {
    setTicketNum(n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const randomTicket = () => {
    const n = randomTicketNum(ticketNum)
    setCat('all')
    setQuery('')
    const ids = TICKETS[n - 1].questions.map((q) => q.id)
    setMany(ids, false)
    openTicket(n)
  }

  const q = query.trim().toLowerCase()
  const filtering = q !== '' || cat !== 'all'
  const filtered = QUESTIONS.filter(
    (x) =>
      (cat === 'all' || x.cat === cat) &&
      (q === '' || `${x.q[lang]} ${x.a[lang]}`.toLowerCase().includes(q)),
  )
  const pct = Math.round((learned.length / TICKETS.length) * 100)

  const ticket = ticketNum ? TICKETS[ticketNum - 1] : null
  const ticketIds = ticket ? ticket.questions.map((x) => x.id) : []
  const allOpen = ticketIds.length > 0 && ticketIds.every((id) => revealed.has(id))

  return (
    <div className="study fade-in">
      <div className="page-head">
        <h2>{t.study}</h2>
        <button className="btn btn-red" onClick={randomTicket}><Icon name="dice" size={18} /> {t.randomTicket}</button>
      </div>

      <div className="progress-card">
        <div className="progress-top">
          <span>{t.progress}</span>
          <strong>{learned.length} / {TICKETS.length} · {pct}%</strong>
        </div>
        <div className="bar"><span style={{ width: `${pct}%` }} /></div>
      </div>

      <div className="toolbar">
        <div className="search">
          <span className="search-icon" aria-hidden="true"><Icon name="search" size={18} /></span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
          />
          {query && (
            <button className="search-clear" onClick={() => setQuery('')} aria-label="clear"><Icon name="x" size={18} /></button>
          )}
        </div>
        <div className="filters">
          {['all', ...CATEGORIES].map((c) => (
            <button
              key={c}
              className={`filter ${cat === c ? 'active' : ''}`}
              onClick={() => setCat(c)}
            >
              {c === 'all' ? t.all : c}
            </button>
          ))}
        </div>
      </div>

      {filtering ? (
        <>
          <p className="muted">{t.found}: <b>{filtered.length}</b></p>
          {filtered.length === 0 ? (
            <div className="empty"><Icon name="search" size={20} /> {t.nothing}</div>
          ) : (
            <div className="qa-list">
              {filtered.map((x) => (
                <QAItem
                  key={x.id}
                  q={x}
                  lang={lang}
                  t={t}
                  showTicket
                  open={revealed.has(x.id)}
                  onToggle={() => toggle(x.id)}
                />
              ))}
            </div>
          )}
        </>
      ) : ticket ? (
        <section className="ticket-view" key={ticket.num}>
          <div className="ticket-banner">
            <button className="btn btn-outline btn-sm" onClick={() => setTicketNum(null)}>
              ← {t.tickets}
            </button>
            <h3>{t.ticket} {ticket.num}</h3>
            <label className={`learn-toggle ${learned.includes(ticket.num) ? 'on' : ''}`}>
              <input
                type="checkbox"
                checked={learned.includes(ticket.num)}
                onChange={() => toggleLearned(ticket.num)}
              />
              <span className="learn-box">✓</span>
              {learned.includes(ticket.num) ? t.learned : t.markLearned}
            </label>
          </div>

          <div className="ticket-actions">
            <button className="btn btn-outline" onClick={() => setMany(ticketIds, !allOpen)}>
              {allOpen ? t.hideAll : t.showAll}
            </button>
            <button className="btn btn-red" onClick={() => onPlayTicket(ticket.num)}>
              <Icon name="play" size={18} /> {t.playTicket}
            </button>
          </div>

          <div className="qa-list">
            {ticket.questions.map((x) => (
              <QAItem
                key={x.id}
                q={x}
                lang={lang}
                t={t}
                open={revealed.has(x.id)}
                onToggle={() => toggle(x.id)}
              />
            ))}
          </div>

          <div className="ticket-nav">
            <button
              className="btn btn-outline"
              disabled={ticket.num === 1}
              onClick={() => openTicket(ticket.num - 1)}
            >
              ← {t.ticket} {ticket.num - 1 || ''}
            </button>
            <button
              className="btn btn-outline"
              disabled={ticket.num === TICKETS.length}
              onClick={() => openTicket(ticket.num + 1)}
            >
              {t.ticket} {ticket.num < TICKETS.length ? ticket.num + 1 : ''} →
            </button>
          </div>
        </section>
      ) : (
        <div className="ticket-grid">
          {TICKETS.map((tk, i) => {
            const done = learned.includes(tk.num)
            return (
              <button
                key={tk.num}
                className={`ticket-card ${done ? 'done' : ''}`}
                style={{ animationDelay: `${i * 30}ms` }}
                onClick={() => openTicket(tk.num)}
              >
                <span className="ticket-label">{t.ticket}</span>
                <span className="ticket-num">{tk.num}</span>
                <span className="ticket-preview">{tk.questions[0].q[lang]}</span>
                <span className="ticket-dots">
                  {tk.questions.map((x) => (
                    <span key={x.id} className={`dot cat-${x.cat}`} title={x.cat} />
                  ))}
                </span>
                {done && <span className="ticket-done">✓ {t.learned}</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
