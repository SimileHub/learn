import { allCards, stackById, stacks, totalChapters } from './content'
import { todayKey } from './date'

export function isRead(state, stackId, chapterId) {
  return Boolean(state.read[stackId + '/' + chapterId])
}

export function stackProgress(state, stack) {
  const total = stack.chapters.length
  const done = stack.chapters.filter((c) => isRead(state, stack.id, c.id)).length
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 }
}

export function overallProgress(state) {
  const done = stacks.reduce((n, s) => n + stackProgress(state, s).done, 0)
  return { done, total: totalChapters, pct: Math.round((done / totalChapters) * 100) }
}

export function completedStacks(state) {
  return stacks.filter((s) => stackProgress(state, s).done === s.chapters.length).length
}

// Chapters marked read on a given day: [{ stackId, stackTitle, chapterId, title, minutes }]
export function readOn(state, dateKey = todayKey()) {
  const out = []
  for (const stack of stacks) {
    for (const chapter of stack.chapters) {
      if (state.read[stack.id + '/' + chapter.id] === dateKey) {
        out.push({ stackId: stack.id, stackTitle: stack.title, chapterId: chapter.id, title: chapter.title, minutes: chapter.minutes })
      }
    }
  }
  return out
}

export function dueCards(state, cards = allCards, today = todayKey()) {
  return cards.filter((c) => {
    const s = state.cards[c.id]
    return !s || s.next <= today
  })
}

export function masteredCards(state, cards = allCards) {
  return cards.filter((c) => (state.cards[c.id]?.level ?? 0) >= 3).length
}

// Where to pick up: the last chapter if it is still unread, then the rest of
// that stack, then the next stack in the recommended order.
export function nextChapter(state) {
  const unread = (stack) => stack.chapters.find((c) => !isRead(state, stack.id, c.id))
  const last = state.last && stackById[state.last.stackId]
  if (last) {
    const current = last.chapters.find((c) => c.id === state.last.chapterId)
    if (current && !isRead(state, last.id, current.id)) return { stack: last, chapter: current }
    const next = unread(last)
    if (next) return { stack: last, chapter: next }
  }
  for (const stack of stacks) {
    const chapter = unread(stack)
    if (chapter) return { stack, chapter }
  }
  return null
}

// A short plan for today: enough unread chapters to reach the daily goal.
export function todayPlan(state, goal = state.settings.dailyGoal) {
  const done = readOn(state).length
  const need = Math.max(0, goal - done)
  const plan = []
  if (need === 0) return plan
  const first = nextChapter(state)
  if (!first) return plan
  for (let i = stacks.indexOf(first.stack); i < stacks.length && plan.length < need; i++) {
    for (const chapter of stacks[i].chapters) {
      if (plan.length >= need) break
      if (!isRead(state, stacks[i].id, chapter.id)) plan.push({ stack: stacks[i], chapter })
    }
  }
  return plan
}
