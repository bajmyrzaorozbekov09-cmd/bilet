import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { BY_ID, TICKETS } from '../data/tickets.js'
import { buildQuiz, load, save } from '../utils.js'
import { play } from '../sound.js'
import Code from './Code.jsx'
import { usePersisted } from '../usePersisted.js'
import Icon from './Icon.jsx'

const LETTERS = ['A', 'B', 'C', 'D']

const fmt = (sec) => {
  const s = Math.max(0, Math.ceil(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

const gradeOf = (right) => (right >= 5 ? 5 : right === 4 ? 4 : right === 3 ? 3 : 2)

export default function Exam({ t, lang, onAnswer }) {
  const [stage, setStage] = usePersisted('exam.ui.exam.stage', 'setup') // setup | run | done
  const [ticketNum, setTicketNum] = usePersisted('exam.ui.exam.ticketNum', null)
  const [drawing, setDrawing] = useState(false)
  const [minutes, setMinutes] = usePersisted('exam.ui.exam.minutes', 10)
  const [items, setItems] = usePersisted('exam.ui.exam.items', [])
  const [answers, setAnswers] = usePersisted('exam.ui.exam.answers', {})
  const [idx, setIdx] = usePersisted('exam.ui.exam.idx', 0)
  const [endAt, setEndAt] = usePersisted('exam.ui.exam.endAt', 0)
  const [startedAt, setStartedAt] = usePersisted('exam.ui.exam.startedAt', 0)
  const [timeLeft, setTimeLeft] = useState(() => Math.max(0, (endAt - Date.now()) / 1000))
  const [result, setResult] = usePersisted('exam.ui.exam.result', null)
  const [history, setHistory] = useState(() => load('exam.history', []))
  const drawRef = useRef(null)

  useEffect(() => () => clearInterval(drawRef.current), [])

  const drawTicket = () => {
    if (drawing) return
    setDrawing(true)
    let n = 0
    drawRef.current = setInterval(() => {
      n++
      setTicketNum(1 + Math.floor(Math.random() * TICKETS.length))
      play('tick')
      if (n >= 14) {
        clearInterval(drawRef.current)
        setDrawing(false)
        play('select')
      }
    }, 90)
  }

  const start = (num = ticketNum) => {
    if (!num) return
    const now = Date.now()
    setTicketNum(num)
    setItems(buildQuiz(TICKETS[num - 1].questions, 0, true))
    setAnswers({})
    setIdx(0)
    setStartedAt(now)
    setEndAt(now + minutes * 60 * 1000)
    setTimeLeft(minutes * 60)
    setResult(null)
    setStage('run')
    play('start')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = (auto = false) => {
    if (stage !== 'run') return
    if (!auto && Object.keys(answers).length < items.length && !window.confirm(t.submitWarn)) return
    const right = items.filter((it) => answers[it.qid] === it.qid).length
    items.forEach((it) => onAnswer(it.qid, answers[it.qid] === it.qid))
    const grade = gradeOf(right)
    const spent = Math.min(Date.now() - startedAt, minutes * 60 * 1000) / 1000
    setResult({ right, grade, auto, spent })
    const entry = { ticket: ticketNum, grade, right, date: Date.now() }
    const nextHistory = [entry, ...history].slice(0, 6)
    setHistory(nextHistory)
    save('exam.history', nextHistory)
    setStage('done')
    play(grade >= 4 ? 'win' : grade === 3 ? 'correct' : 'lose')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onTimeUp = useEffectEvent(() => {
    play('timeup')
    submit(true)
  })
  const onTickSound = useEffectEvent(() => play('tick'))

  useEffect(() => {
    if (stage !== 'run') return
    let lastSec = null
    const id = setInterval(() => {
      const left = (endAt - Date.now()) / 1000
      if (left <= 0) {
        clearInterval(id)
        setTimeLeft(0)
        onTimeUp()
        return
      }
      setTimeLeft(left)
      const sec = Math.ceil(left)
      if (sec <= 10 && sec !== lastSec) onTickSound()
      lastSec = sec
    }, 250)
    return () => clearInterval(id)
  }, [stage, endAt])

  const choose = (qid, opt) => {
    setAnswers({ ...answers, [qid]: opt })
    play('select')
  }

  const goTo = (i) => {
    setIdx(i)
    play('click')
  }

  /* ---------- SETUP ---------- */
  if (stage === 'setup') {
    return (
      <div className="exam fade-in">
        <div className="exam-hero">
          <div className="hero-badge" aria-hidden="true"><Icon name="exam" size={28} /></div>
          <h2>{t.exam}</h2>
          <p>{t.modeExamText}</p>
          <span className="exam-rules">{t.examRules}</span>
        </div>

        <div className="setup-card">
          <div className="draw-zone">
            <div className={`draw-ticket ${drawing ? 'spinning' : ''} ${ticketNum ? 'has' : ''}`}>
              <small>{t.ticket}</small>
              <strong>{ticketNum ?? '?'}</strong>
            </div>
            <button className="btn btn-red btn-lg" onClick={drawTicket} disabled={drawing}>
              <Icon name="dice" size={18} /> {drawing ? t.examDrawing : t.examDraw}
            </button>
          </div>

          <div className="field">
            <label>{t.examChoose}</label>
            <div className="num-grid">
              {TICKETS.map((tk) => (
                <button
                  key={tk.num}
                  disabled={drawing}
                  className={ticketNum === tk.num ? 'active' : ''}
                  onClick={() => {
                    setTicketNum(tk.num)
                    play('click')
                  }}
                >
                  {tk.num}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label>{t.examTime}</label>
            <div className="seg">
              {[5, 10, 15].map((m) => (
                <button key={m} className={minutes === m ? 'active' : ''} onClick={() => setMinutes(m)}>
                  {m} {t.min}
                </button>
              ))}
            </div>
          </div>

          <button
            className={`btn btn-red btn-xl btn-block ${ticketNum && !drawing ? 'pulse' : ''}`}
            disabled={!ticketNum || drawing}
            onClick={() => start()}
          >
            <Icon name="play" size={20} /> {t.examStart}
          </button>
        </div>

        {history.length > 0 && (
          <div className="history">
            <h3>{t.history}</h3>
            <div className="history-list">
              {history.map((h) => (
                <div key={h.date} className={`history-item g${h.grade}`}>
                  <span className="history-grade">{h.grade}</span>
                  <span>
                    {t.ticket} {h.ticket}
                    <small>{h.right}/5 · {new Date(h.date).toLocaleDateString()}</small>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  /* ---------- RUN ---------- */
  if (stage === 'run') {
    const item = items[idx]
    const q = BY_ID[item.qid]
    const answeredCount = Object.keys(answers).length
    const total = minutes * 60
    const urgent = timeLeft <= 60

    return (
      <div className="exam fade-in">
        <div className="exam-bar">
          <div className="exam-ticket-badge">{t.ticket} {ticketNum}</div>
          <div className={`exam-clock ${urgent ? 'urgent' : ''}`}>
            <span className="clock-label"><Icon name="clock" size={16} /> {t.examLeft}</span>
            <strong>{fmt(timeLeft)}</strong>
          </div>
          <div className="exam-answered">
            {answeredCount}/{items.length} {t.answered}
          </div>
        </div>
        <div className="timer-bar exam-timeline">
          <span style={{ width: `${(timeLeft / total) * 100}%` }} />
        </div>

        <div className="exam-steps">
          {items.map((it, i) => (
            <button
              key={it.qid}
              className={`${i === idx ? 'cur' : ''} ${answers[it.qid] ? 'done' : ''}`}
              onClick={() => goTo(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <section className="exam-question" key={idx}>
          <div className="question-meta">
            <span className={`chip cat-${q.cat}`}>{q.cat}</span>
            <span className="muted">{t.question} {idx + 1} / {items.length}</span>
          </div>
          <h2 className="question-text">{q.q[lang]}</h2>

          <div className="exam-options">
            {item.options.map((opt, i) => (
              <button
                key={opt}
                className={`exam-option ${answers[item.qid] === opt ? 'picked' : ''}`}
                onClick={() => choose(item.qid, opt)}
              >
                <span className="exam-letter">{LETTERS[i]}</span>
                <span>{BY_ID[opt].a[lang]}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="exam-nav">
          <button className="btn btn-outline" disabled={idx === 0} onClick={() => goTo(idx - 1)}>
            ← {t.prev}
          </button>
          {idx < items.length - 1 ? (
            <button className="btn btn-red" onClick={() => goTo(idx + 1)}>
              {t.next} →
            </button>
          ) : (
            <button className="btn btn-red pulse" onClick={() => submit(false)}>
              ✓ {t.submit}
            </button>
          )}
        </div>
        {idx < items.length - 1 && (
          <div className="center row-gap exam-submit-row">
            <button className="btn btn-outline btn-sm" onClick={() => submit(false)}>
              ✓ {t.submit}
            </button>
          </div>
        )}
      </div>
    )
  }

  /* ---------- DONE ---------- */
  const gradeLabel = { 5: t.grade5, 4: t.grade4, 3: t.grade3, 2: t.grade2 }[result.grade]
  return (
    <div className="exam fade-in">
      <section className={`grade-hero g${result.grade} pop-in`}>
        {result.auto && <div className="record"><Icon name="clock" size={16} /> {t.examTimeUp}</div>}
        <small>{t.yourGrade} · {t.ticket} {ticketNum}</small>
        <div className="grade-num">{result.grade}</div>
        <div className="grade-label">{gradeLabel}</div>
        <div className="grade-meta">
          <span><Icon name="check" size={16} /> {result.right}/5 {t.correctCount}</span>
          <span><Icon name="clock" size={16} /> {fmt(result.spent)} {t.timeSpent}</span>
        </div>
        <div className="row-gap center">
          <button className="btn btn-red btn-lg" onClick={() => start(ticketNum)}><Icon name="refresh" size={18} /> {t.retake}</button>
          <button
            className="btn btn-outline btn-lg"
            onClick={() => {
              setTicketNum(null)
              setStage('setup')
            }}
          >
            <Icon name="dice" size={18} /> {t.newTicket}
          </button>
        </div>
      </section>

      <section className="review">
        <div className="qa-list">
          {items.map((it, i) => {
            const q = BY_ID[it.qid]
            const mine = answers[it.qid]
            const ok = mine === it.qid
            return (
              <article key={it.qid} className={`review-item ${ok ? 'ok' : 'no'}`}>
                <div className="qa-head">
                  <span className="qa-num">{i + 1}</span>
                  <span className={`chip cat-${q.cat}`}>{q.cat}</span>
                  <span className={`verdict ${ok ? 'ok' : 'no'}`}>{ok ? `✓ ${t.correct}` : `✕ ${t.wrong}`}</span>
                </div>
                <h4 className="qa-q">{q.q[lang]}</h4>
                {!ok && (
                  <p className="review-wrong">
                    <b>✕ {t.yourAnswer}:</b> {mine ? BY_ID[mine].a[lang] : t.noAnswer}
                  </p>
                )}
                <p className="review-right">
                  <b>✓ {t.rightAnswer}:</b> {q.a[lang]}
                </p>
                {!ok && <Code code={q.code} label={t.codeExample} />}
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
