import { useEffect, useState } from 'react'
import { T } from './i18n.js'
import { load, save, buildQuiz } from './utils.js'
import { QUESTIONS } from './data/tickets.js'
import Header from './components/Header.jsx'
import Home from './components/Home.jsx'
import Study from './components/Study.jsx'
import Flashcards from './components/Flashcards.jsx'
import QuizSetup from './components/QuizSetup.jsx'
import QuizGame from './components/QuizGame.jsx'
import Results from './components/Results.jsx'
import Exam from './components/Exam.jsx'
import Write from './components/Write.jsx'
import Stats from './components/Stats.jsx'
import { addAnswer, smartOrder, weakQuestions } from './stats.js'
import { isMuted, setMuted, play } from './sound.js'
import './App.css'
import { usePersisted, clearPersisted } from './usePersisted.js'

export default function App() {
  const [lang, setLangState] = useState(() => load('exam.lang', 'ru'))
  const [screen, setScreen] = usePersisted('exam.ui.app.screen', 'home')
  const [learned, setLearned] = useState(() => load('exam.learned', []))
  const [best, setBest] = useState(() => load('exam.best', 0))
  const [bestAcc, setBestAcc] = useState(() => load('exam.bestAcc', 0))
  const [setupPreset, setSetupPreset] = usePersisted('exam.ui.app.setupPreset', null)
  const [game, setGame] = usePersisted('exam.ui.app.game', null) // { quiz, timer, config, key }
  const [result, setResult] = usePersisted('exam.ui.app.result', null) // { log, score, record }
  const [muted, setMutedState] = useState(isMuted)
  const [stats, setStats] = useState(() => load('exam.stats', {}))

  // Записать ответ в статистику (игра, экзамен, карточки, «Напиши сам»)
  const recordAnswer = (qid, ok) => {
    setStats((prev) => {
      const next = addAnswer(prev, qid, ok)
      save('exam.stats', next)
      return next
    })
  }

  const resetStats = () => {
    setStats({})
    save('exam.stats', {})
  }
  const [theme, setTheme] = useState(() =>
    load(
      'exam.theme',
      window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    ),
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121214' : '#f7f7f8')
  }, [theme])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    save('exam.theme', next)
    play('flip')
  }

  const t = T[lang]

  const setLang = (l) => {
    setLangState(l)
    save('exam.lang', l)
  }

  const toggleMute = () => {
    setMuted(!muted)
    setMutedState(!muted)
    if (muted) play('click')
  }

  const go = (s) => {
    setScreen(s)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleLearned = (num) => {
    const next = learned.includes(num)
      ? learned.filter((n) => n !== num)
      : [...learned, num].sort((a, b) => a - b)
    setLearned(next)
    save('exam.learned', next)
  }

  const startGame = (config) => {
    let pool =
      config.source === 'weak'
        ? weakQuestions(stats)
        : QUESTIONS.filter((q) =>
            config.source === 'cat'
              ? q.cat === config.cat
              : config.source === 'ticket'
                ? q.ticket === config.ticket
                : true,
          )
    if (pool.length === 0) pool = QUESTIONS
    const smart = config.smart && config.source !== 'ticket'
    play('start')
    clearPersisted('exam.ui.quiz.') // состояние прошлой игры больше не нужно
    setGame({
      quiz: buildQuiz(smart ? smartOrder(pool, stats) : pool, config.count, smart),
      timer: config.timer,
      config,
      key: Date.now(),
    })
    go('game')
  }

  const finishGame = (log, score) => {
    const record = score > best
    if (record) {
      setBest(score)
      save('exam.best', score)
    }
    const right = log.filter((l) => l.correct).length
    const acc = Math.round((right / log.length) * 100)
    if (acc > bestAcc) {
      setBestAcc(acc)
      save('exam.bestAcc', acc)
    }
    play(right / log.length >= 0.5 ? 'win' : 'lose')
    setResult({ log, score, record })
    go('results')
  }

  const playTicket = (num) => {
    setSetupPreset({ source: 'ticket', ticket: num })
    go('setup')
  }

  const trainWeak = () => {
    startGame({ source: 'weak', count: 0, timer: game?.config?.timer ?? 20, smart: false })
  }

  const openSetup = () => {
    setSetupPreset(null)
    go('setup')
  }

  return (
    <div className="app">
      <Header
        t={t}
        lang={lang}
        setLang={setLang}
        screen={screen}
        go={go}
        openSetup={openSetup}
        muted={muted}
        toggleMute={toggleMute}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      <main className="main">
        {screen === 'home' && (
          <Home
            t={t}
            learned={learned}
            best={best}
            bestAcc={bestAcc}
            stats={stats}
            go={go}
            openSetup={openSetup}
          />
        )}
        {screen === 'study' && (
          <Study
            t={t}
            lang={lang}
            learned={learned}
            toggleLearned={toggleLearned}
            onPlayTicket={playTicket}
          />
        )}
        {screen === 'cards' && (
          <Flashcards t={t} lang={lang} stats={stats} onAnswer={recordAnswer} />
        )}
        {screen === 'write' && <Write t={t} lang={lang} stats={stats} onAnswer={recordAnswer} />}
        {screen === 'exam' && <Exam t={t} lang={lang} onAnswer={recordAnswer} />}
        {screen === 'stats' && (
          <Stats t={t} lang={lang} stats={stats} onTrainWeak={trainWeak} onReset={resetStats} />
        )}
        {screen === 'setup' && (
          <QuizSetup
            key={JSON.stringify(setupPreset)}
            t={t}
            preset={setupPreset}
            last={game?.config}
            weakCount={weakQuestions(stats).length}
            onStart={startGame}
          />
        )}
        {screen === 'game' && game && (
          <QuizGame
            key={game.key}
            gameKey={game.key}
            t={t}
            lang={lang}
            quiz={game.quiz}
            timer={game.timer}
            onAnswer={recordAnswer}
            onFinish={finishGame}
            onQuit={() => go('setup')}
          />
        )}
        {screen === 'results' && result && (
          <Results
            t={t}
            lang={lang}
            result={result}
            best={best}
            onAgain={() => startGame(game.config)}
            onSetup={openSetup}
            onHome={() => go('home')}
          />
        )}
      </main>

      {screen !== 'game' && <footer className="footer">{t.footer}</footer>}
    </div>
  )
}
