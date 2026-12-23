import { QUESTIONS } from './data/tickets.js'

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Три неверных варианта: сначала из той же категории, но с другой темой,
// чтобы неверный ответ не оказался случайно тоже верным.
function pickDistractors(q) {
  const usedText = new Set([q.a.ru])
  const ok = (o) => o.topic !== q.topic && !usedText.has(o.a.ru)
  const same = shuffle(QUESTIONS.filter((o) => o.cat === q.cat && ok(o)))
  const other = shuffle(QUESTIONS.filter((o) => o.cat !== q.cat && ok(o)))
  const picked = []
  for (const o of [...same, ...other]) {
    if (picked.length === 3) break
    if (usedText.has(o.a.ru)) continue
    usedText.add(o.a.ru)
    picked.push(o.id)
  }
  return picked
}

export function buildQuiz(questions, count, keepOrder = false) {
  const chosen = (keepOrder ? questions : shuffle(questions)).slice(0, count || questions.length)
  return chosen.map((q) => ({
    qid: q.id,
    options: shuffle([q.id, ...pickDistractors(q)]),
  }))
}

export function load(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : JSON.parse(v)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* хранилище недоступно — просто не сохраняем */
  }
}
