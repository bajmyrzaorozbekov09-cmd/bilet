import { useEffect, useEffectEvent, useRef } from 'react'
import { BY_ID } from '../data/tickets.js'
import { play } from '../sound.js'
import { usePersisted } from '../usePersisted.js'
import Icon from './Icon.jsx'

const SHAPES = ['▲', '◆', '●', '■']

export default function QuizGame({ t, lang, gameKey, quiz, timer, onAnswer, onFinish, onQuit }) {
  const [idx, setIdx] = usePersisted(`exam.ui.quiz.${gameKey}.idx`, 0)
  const [phase, setPhase] = usePersisted(`exam.ui.quiz.${gameKey}.phase`, 'question') // question | reveal
  const [chosen, setChosen] = usePersisted(`exam.ui.quiz.${gameKey}.chosen`, null)
  const [timeLeft, setTimeLeft] = usePersisted(`exam.ui.quiz.${gameKey}.timeLeft`, timer)
  const [score, setScore] = usePersisted(`exam.ui.quiz.${gameKey}.score`, 0)
  const [streak, setStreak] = usePersisted(`exam.ui.quiz.${gameKey}.streak`, 0)
  const [gained, setGained] = usePersisted(`exam.ui.quiz.${gameKey}.gained`, 0)
  const [log, setLog] = usePersisted(`exam.ui.quiz.${gameKey}.log`, [])
  const [hintUsed, setHintUsed] = usePersisted(`exam.ui.quiz.${gameKey}.hintUsed`, false)
  const [hidden, setHidden] = usePersisted(`exam.ui.quiz.${gameKey}.hidden`, [])
  // Момент, когда закончится время на текущий вопрос
  const deadlineRef = useRef(0)
  // После перезагрузки страницы таймер продолжает с сохранённого остатка
  const resumeRef = useRef({ idx, left: timeLeft })

  const item = quiz[idx]
  const q = BY_ID[item.qid]
  const isLast = idx === quiz.length - 1

  const answer = (optId) => {
    if (phase !== 'question' || (optId && hidden.includes(optId))) return
    const correct = optId === item.qid
    const left = timer ? Math.max(0, (deadlineRef.current - performance.now()) / 1000) : 0
    const newStreak = correct ? streak + 1 : 0
    const points = correct
      ? Math.round(timer ? 500 + 500 * (left / timer) : 1000) + Math.min(newStreak - 1, 5) * 100
      : 0
    setChosen(optId)
    setPhase('reveal')
    setStreak(newStreak)
    setScore(score + points)
    setGained(points)
    setLog([...log, { qid: item.qid, chosen: optId, correct, points }])
    play(correct ? 'correct' : optId === null ? 'timeup' : 'wrong')
    onAnswer(item.qid, correct)
  }

  const takeHint = () => {
    if (hintUsed || phase !== 'question') return
    const wrong = item.options.filter((o) => o !== item.qid)
    const keep = wrong[Math.floor(Math.random() * wrong.length)]
    setHidden(wrong.filter((o) => o !== keep))
    setHintUsed(true)
    play('hint')
  }

  const next = () => {
    if (phase !== 'reveal') return
    if (isLast) {
      onFinish(log, score)
      return
    }
    play('click')
    setIdx(idx + 1)
    setPhase('question')
    setChosen(null)
    setGained(0)
    setHidden([])
    setTimeLeft(timer)
  }

  const onTimeout = useEffectEvent(() => answer(null))
  const onTick = useEffectEvent(() => play('tick'))

  useEffect(() => {
    if (phase !== 'question') return
    const resume = resumeRef.current
    const startLeft = resume.idx === idx ? Math.min(resume.left, timer) : timer
    deadlineRef.current = performance.now() + startLeft * 1000
    if (!timer) return
    let lastSec = null
    const id = setInterval(() => {
      const left = (deadlineRef.current - performance.now()) / 1000
      if (left <= 0) {
        clearInterval(id)
        setTimeLeft(0)
        onTimeout()
      } else {
        setTimeLeft(left)
        const sec = Math.ceil(left)
        if (sec <= 5 && sec !== lastSec) onTick()
        lastSec = sec
      }
    }, 100)
    return () => clearInterval(id)
  }, [idx, phase, timer, setTimeLeft])

  const onKey = useEffectEvent((e) => {
    if (phase === 'question' && ['1', '2', '3', '4'].includes(e.key)) {
      const opt = item.options[Number(e.key) - 1]
      if (opt) answer(opt)
    } else if (phase === 'question' && ['h', 'H', 'р', 'Р'].includes(e.key)) {
      takeHint()
    } else if (phase === 'reveal' && (e.key === 'Enter' || e.code === 'Space')) {
      e.preventDefault()
      next()
    }
  })

  useEffect(() => {
    const h = (e) => onKey(e)
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const correctNow = phase === 'reveal' && chosen === item.qid
  const timePct = timer ? (timeLeft / timer) * 100 : 100
  const urgent = timer && timeLeft <= 5 && phase === 'question'

  return (
    <div className="game fade-in">
      <div className="game-top">
        <button className="btn btn-outline btn-sm" onClick={onQuit}><Icon name="x" size={16} /> {t.quit}</button>
        <div className="game-count">
          {t.question} <b>{idx + 1}</b> / {quiz.length}
        </div>
        <div className="game-score">
          <button
            className={`hint-btn ${hintUsed ? 'used' : ''}`}
            onClick={takeHint}
            disabled={hintUsed || phase !== 'question'}
            title={hintUsed ? t.hintUsed : t.hintTitle}
          >
            <Icon name="bulb" size={16} /> {t.hint}
          </button>
          {streak >= 2 && <span className="streak" key={streak}><Icon name="flame" size={16} /> {streak}</span>}
          <span className="score-pill">{t.score}: <b>{score}</b></span>
        </div>
      </div>

      <div className="game-steps">
        {quiz.map((_, i) => (
          <span
            key={i}
            className={
              i < log.length ? (log[i].correct ? 'ok' : 'no') : i === idx ? 'cur' : ''
            }
          />
        ))}
      </div>

      <section className="question-box" key={idx}>
        <div className="question-meta">
          <span className={`chip cat-${q.cat}`}>{q.cat}</span>
          <span className="muted">{t.ticket} {q.ticket} · №{q.num}</span>
        </div>
        <h2 className="question-text">{q.q[lang]}</h2>

        {timer > 0 && (
          <div className={`timer ${urgent ? 'urgent' : ''}`}>
            <div className="timer-circle" style={{ '--p': timePct }}><span>{Math.ceil(timeLeft)}</span></div>
            <div className="timer-bar"><span style={{ width: `${timePct}%` }} /></div>
          </div>
        )}
      </section>

      <div className="answers">
        {item.options.map((opt, i) => {
          const o = BY_ID[opt]
          let state = ''
          if (phase === 'reveal') {
            if (opt === item.qid) state = 'right'
            else if (opt === chosen) state = 'wrong'
            else state = 'dim'
          } else if (hidden.includes(opt)) state = 'removed'
          return (
            <button
              key={opt}
              className={`answer a${i} ${state}`}
              style={{ animationDelay: `${i * 70}ms` }}
              onClick={() => answer(opt)}
              disabled={phase !== 'question' || state === 'removed'}
            >
              <span className="answer-shape">{SHAPES[i]}</span>
              <span className="answer-text">{o.a[lang]}</span>
              <span className="answer-key">{i + 1}</span>
              {state === 'right' && <span className="answer-mark">✓</span>}
              {state === 'wrong' && <span className="answer-mark">✕</span>}
            </button>
          )
        })}
      </div>

      {phase === 'reveal' && (
        <div className={`feedback ${correctNow ? 'good' : 'bad'}`}>
          <div className="feedback-text">
            <strong>
              {correctNow ? (
                <><Icon name="check" size={18} strokeWidth={3} /> {t.correct}</>
              ) : chosen === null ? (
                <><Icon name="clock" size={18} /> {t.timeUp}</>
              ) : (
                <><Icon name="x" size={18} strokeWidth={3} /> {t.wrong}</>
              )}
            </strong>
            {correctNow ? (
              <span className="gain">+{gained}</span>
            ) : (
              <span className="feedback-right">{t.rightAnswer}: {q.a[lang]}</span>
            )}
          </div>
          <button className="btn btn-red btn-lg" onClick={next} autoFocus>
            {isLast ? t.finish : t.next} →
          </button>
        </div>
      )}

      <p className="muted center small keys-hint">{t.keysHint}</p>
    </div>
  )
}
