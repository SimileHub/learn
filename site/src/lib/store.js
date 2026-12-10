import { useSyncExternalStore } from 'react'
import { addDays, todayKey } from './date'

// Everything the learner does is kept in localStorage. One key, one JSON blob,
// so export / import / reset are trivial.
const KEY = 'learn-site:state:v1'

// Days until a card comes back, by how many times in a row it was remembered.
const INTERVALS = [1, 3, 7, 14, 30]

const DEFAULT = {
  v: 1,
  startedAt: null,
  checkins: {}, // 'YYYY-MM-DD' -> { at, minutes, note, items: [{ stackId, chapterId }] }
  read: {}, // 'stackId/chapterId' -> 'YYYY-MM-DD'
  tasks: {}, // taskId -> true
  quiz: {}, // stackId -> { score, total, at }
  cards: {}, // cardId -> { level, next, seen }
  notes: {}, // 'stackId/chapterId' -> string
  last: null, // { stackId, chapterId, at }
  settings: { fontSize: 'md', dailyGoal: 2 },
}

function fresh() {
  return { ...DEFAULT, startedAt: new Date().toISOString() }
}

function load() {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return fresh()
    const parsed = JSON.parse(raw)
    return { ...fresh(), ...parsed, settings: { ...DEFAULT.settings, ...(parsed.settings || {}) } }
  } catch {
    return fresh()
  }
}

let state = load()
const listeners = new Set()

function emit() {
  listeners.forEach((fn) => fn())
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked (private mode): keep working in memory.
  }
}

export function update(fn) {
  const next = fn(state)
  if (!next || next === state) return
  state = next
  save()
  emit()
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function getSnapshot() {
  return state
}

export function getState() {
  return state
}

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export const actions = {
  setRead(stackId, chapterId, value) {
    const key = stackId + '/' + chapterId
    update((s) => {
      const read = { ...s.read }
      if (value) read[key] = todayKey()
      else delete read[key]
      return { ...s, read }
    })
  },

  toggleRead(stackId, chapterId) {
    actions.setRead(stackId, chapterId, !state.read[stackId + '/' + chapterId])
  },

  setLast(stackId, chapterId) {
    const last = state.last
    if (last && last.stackId === stackId && last.chapterId === chapterId) return
    update((s) => ({ ...s, last: { stackId, chapterId, at: new Date().toISOString() } }))
  },

  toggleTask(taskId) {
    update((s) => {
      const tasks = { ...s.tasks }
      if (tasks[taskId]) delete tasks[taskId]
      else tasks[taskId] = true
      return { ...s, tasks }
    })
  },

  saveCheckIn(dateKey, record) {
    update((s) => ({ ...s, checkins: { ...s.checkins, [dateKey]: { ...record, at: new Date().toISOString() } } }))
  },

  removeCheckIn(dateKey) {
    update((s) => {
      const checkins = { ...s.checkins }
      delete checkins[dateKey]
      return { ...s, checkins }
    })
  },

  saveQuiz(stackId, score, total) {
    update((s) => ({ ...s, quiz: { ...s.quiz, [stackId]: { score, total, at: new Date().toISOString() } } }))
  },

  gradeCard(cardId, remembered) {
    update((s) => {
      const prev = s.cards[cardId] || { level: 0, seen: 0 }
      const level = remembered ? Math.min(prev.level + 1, INTERVALS.length) : 0
      const days = remembered ? INTERVALS[level - 1] : 0
      return {
        ...s,
        cards: { ...s.cards, [cardId]: { level, next: addDays(todayKey(), days), seen: prev.seen + 1 } },
      }
    })
  },

  setNote(stackId, chapterId, text) {
    const key = stackId + '/' + chapterId
    update((s) => {
      const notes = { ...s.notes }
      if (text.trim()) notes[key] = text
      else delete notes[key]
      return { ...s, notes }
    })
  },

  setSetting(key, value) {
    update((s) => ({ ...s, settings: { ...s.settings, [key]: value } }))
  },

  exportData() {
    return JSON.stringify(state, null, 2)
  },

  importData(json) {
    const parsed = JSON.parse(json)
    if (!parsed || typeof parsed !== 'object' || typeof parsed.checkins !== 'object') {
      throw new Error('不是有效的学习数据文件')
    }
    state = { ...fresh(), ...parsed, settings: { ...DEFAULT.settings, ...(parsed.settings || {}) } }
    save()
    emit()
  },

  reset() {
    state = fresh()
    save()
    emit()
  },
}
