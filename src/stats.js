// Статистика ответов: { [id вопроса]: { r: правильно, w: неправильно, t: время последнего ответа } }
import { QUESTIONS } from './data/tickets.js'

export function addAnswer(stats, qid, ok) {
  const cur = stats[qid] || { r: 0, w: 0, t: 0 }
  return {
    ...stats,
    [qid]: { r: cur.r + (ok ? 1 : 0), w: cur.w + (ok ? 0 : 1), t: Date.now(), last: ok },
  }
}

// Насколько вопрос «слабый»: от 0 (знаешь) до 1 (часто ошибаешься).
export function errorRate(s) {
  if (!s) return 0.5
  return (s.w + 1) / (s.r + s.w + 2)
}

// Вес для умного режима: слабые и новые вопросы выпадают чаще.
function weight(s) {
  if (!s) return 1.5
  const e = errorRate(s)
  let w = 0.2 + e * e * 10
  if (s.last === false) w += 4
  return w
}

// Взвешенное перемешивание (чем больше вес, тем ближе к началу).
export function smartOrder(questions, stats) {
  return questions
    .map((q) => ({ q, k: Math.pow(Math.random(), 1 / weight(stats[q.id])) }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.q)
}

export const isWeak = (s) => !!s && s.w > 0 && errorRate(s) >= 0.4

export function weakQuestions(stats) {
  return QUESTIONS.filter((q) => isWeak(stats[q.id])).sort(
    (a, b) => errorRate(stats[b.id]) - errorRate(stats[a.id]) || stats[b.id].w - stats[a.id].w,
  )
}

export const isMastered = (s) => !!s && s.r >= 2 && s.last !== false && errorRate(s) < 0.34

export function summarize(stats, list = QUESTIONS) {
  let r = 0
  let w = 0
  let seen = 0
  let mastered = 0
  for (const q of list) {
    const s = stats[q.id]
    if (!s) continue
    seen++
    r += s.r
    w += s.w
    if (isMastered(s)) mastered++
  }
  return { r, w, total: r + w, seen, mastered, acc: r + w ? Math.round((r / (r + w)) * 100) : null }
}
