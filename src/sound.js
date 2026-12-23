// Звуки синтезируются через Web Audio API — никаких файлов не нужно.
import { load, save } from './utils.js'

let ctx = null
let muted = load('exam.muted', false)

export const isMuted = () => muted
export function setMuted(v) {
  muted = v
  save('exam.muted', v)
}

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext
    if (!C) return null
    ctx = new C()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(freq, { at = 0, dur = 0.15, type = 'sine', vol = 0.2, to = null } = {}) {
  const c = ac()
  if (!c) return
  const t0 = c.currentTime + at
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

const SOUNDS = {
  click: () => tone(660, { dur: 0.06, type: 'triangle', vol: 0.12 }),
  select: () => tone(520, { dur: 0.09, type: 'triangle', vol: 0.15, to: 780 }),
  flip: () => tone(300, { dur: 0.18, type: 'sine', vol: 0.12, to: 900 }),
  tick: () => tone(1200, { dur: 0.04, type: 'square', vol: 0.05 }),
  correct: () => {
    ;[523, 659, 784, 1047].forEach((f, i) => tone(f, { at: i * 0.07, dur: 0.18, type: 'triangle', vol: 0.18 }))
  },
  wrong: () => {
    tone(330, { dur: 0.18, type: 'sawtooth', vol: 0.1, to: 220 })
    tone(220, { at: 0.16, dur: 0.3, type: 'sawtooth', vol: 0.1, to: 120 })
  },
  timeup: () => {
    tone(200, { dur: 0.5, type: 'square', vol: 0.08 })
    tone(150, { dur: 0.5, type: 'square', vol: 0.06 })
  },
  hint: () => {
    tone(400, { dur: 0.25, type: 'sine', vol: 0.12, to: 1400 })
    tone(800, { at: 0.12, dur: 0.2, type: 'triangle', vol: 0.08, to: 1600 })
  },
  start: () => {
    ;[392, 523, 659].forEach((f, i) => tone(f, { at: i * 0.1, dur: 0.14, type: 'square', vol: 0.07 }))
    tone(784, { at: 0.3, dur: 0.35, type: 'square', vol: 0.08 })
  },
  win: () => {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319]
    notes.forEach((f, i) => tone(f, { at: i * 0.11, dur: 0.22, type: 'triangle', vol: 0.16 }))
    tone(1568, { at: notes.length * 0.11, dur: 0.6, type: 'triangle', vol: 0.14 })
  },
  lose: () => {
    ;[392, 349, 311, 262].forEach((f, i) => tone(f, { at: i * 0.16, dur: 0.26, type: 'triangle', vol: 0.14 }))
  },
}

export function play(name) {
  if (muted) return
  try {
    SOUNDS[name]?.()
  } catch {
    /* звук недоступен — тихо пропускаем */
  }
}
