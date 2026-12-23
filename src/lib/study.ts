import { useEffect, useState, useSyncExternalStore } from 'react'

/**
 * 学习记录：打卡、已读、今日任务、每周目标。
 *
 * 站点是纯静态的，没有后端，所以这些数据只存在浏览器的 localStorage 里
 * （键名 `learn:study`），换浏览器或清空站点数据就会丢失。
 * 所有写入都会派发 `learn:study-change`，页面上的多个组件靠它保持同步。
 */

export const STUDY_STORAGE_KEY = 'learn:study'
export const STUDY_CHANGE_EVENT = 'learn:study-change'

export interface CheckInRecord {
  /** 当天学了什么，可以为空 */
  note: string
  /** 学习时长（分钟）；0 表示没有记 */
  minutes: number
  /** 打卡时间（ISO 字符串） */
  at: string
}

export interface StudyTask {
  id: string
  text: string
  done: boolean
}

/** 今日计划条目：自己写的文字，可选关联一篇笔记。 */
export interface StudyPlanItem {
  id: string
  text: string
  /** 关联笔记的 key（`分类/slug`）；笔记删掉后条目仍在，只是不再带链接 */
  noteKey?: string
  done: boolean
}

export interface StudyPlan {
  items: StudyPlanItem[]
  /** 勾选状态对应的日期；换天后条目保留、勾选全部回到未完成 */
  day: string
}

export type FontSize = 'sm' | 'md' | 'lg'

export interface StudySettings {
  /** 阅读字号：只影响文章正文（.note-prose） */
  fontSize: FontSize
}

export interface StudyState {
  /** 日期（YYYY-MM-DD）→ 打卡记录 */
  checkins: Record<string, CheckInRecord>
  /** `分类/slug` → 标记已读的日期 */
  read: Record<string, string>
  /** 日期 → 当天的任务清单 */
  tasks: Record<string, StudyTask[]>
  /** 首页「今日计划」：条目长期保留，勾选按天重置 */
  plan: StudyPlan
  /** 每周目标打卡天数，1–7 */
  goal: number
  /** 外观与阅读偏好 */
  settings: StudySettings
}

const EMPTY = emptyState()

/** 新的一份空状态（reset 用，避免和 EMPTY 共用对象）。 */
function emptyState(): StudyState {
  return {
    checkins: {},
    read: {},
    tasks: {},
    plan: { items: [], day: '' },
    goal: 5,
    settings: { fontSize: 'md' },
  }
}

/* ------------------------------------------------------------------ 日期 */

export function dateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayKey(): string {
  return dateKey()
}

export function parseKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

export function shiftKey(key: string, days: number): string {
  const date = parseKey(key)
  date.setDate(date.getDate() + days)
  return dateKey(date)
}

/** 周一是一周的第一天。 */
export function weekStartKey(key: string): string {
  const date = parseKey(key)
  const offset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - offset)
  return dateKey(date)
}

export function weekKeys(today: string): string[] {
  const start = weekStartKey(today)
  return Array.from({ length: 7 }, (_, index) => shiftKey(start, index))
}

/** 月历网格（周一起始）。每个格子：{ key, day, inMonth }。 */
export function monthGrid(year: number, month: number): { key: string; day: number; inMonth: boolean }[][] {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const start = new Date(year, month, 1 - offset)
  const last = new Date(year, month + 1, 0)
  const total = Math.ceil((offset + last.getDate()) / 7) * 7
  const cells: { key: string; day: number; inMonth: boolean }[] = []
  for (let index = 0; index < total; index += 1) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    cells.push({
      key: dateKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === month && date.getFullYear() === year,
    })
  }
  const weeks: (typeof cells)[] = []
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7))
  return weeks
}

export function monthTitle(year: number, month: number): string {
  return `${year}年${month + 1}月`
}

const WEEKDAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export function formatDay(key: string): string {
  const date = parseKey(key)
  return `${date.getMonth() + 1} 月 ${date.getDate()} 日 ${WEEKDAY_NAMES[date.getDay()]}`
}

export function formatFullDay(key: string): string {
  const date = parseKey(key)
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 · ${WEEKDAY_NAMES[date.getDay()]}`
}

export function formatShortDay(key: string): string {
  const date = parseKey(key)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

/* ------------------------------------------------------------------ 存储 */

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function validDay(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateKey(parseKey(value)) === value
}

function validNoteKey(value: unknown): value is string {
  return typeof value === 'string' && /^[^/]+\/[^/]+$/.test(value)
}

/** 旧备份可以缺少后续新增的字段。遇到损坏的条目时中止，避免静默丢掉一部分记录。 */
function normalize(raw: unknown): StudyState {
  if (!isObject(raw) || !isObject(raw.checkins)) throw new Error('请选择 Learn 导出的学习备份。')
  const state = emptyState()
  for (const [day, record] of Object.entries(raw.checkins)) {
    if (
      !validDay(day) ||
      !isObject(record) ||
      (record.note !== undefined && typeof record.note !== 'string') ||
      (record.at !== undefined && typeof record.at !== 'string')
    ) {
      throw new Error('备份中的打卡日期或记录无效。')
    }
    const minutes = record.minutes === undefined ? 0 : record.minutes
    if (typeof minutes !== 'number' || !Number.isInteger(minutes) || minutes < 0 || minutes > 600) {
      throw new Error('备份中的学习时长应为 0 到 600 之间的整数分钟。')
    }
    state.checkins[day] = { note: record.note ?? '', minutes, at: record.at ?? '' }
  }

  if (raw.read !== undefined) {
    if (!isObject(raw.read)) throw new Error('备份中的已读记录无效。')
    for (const [key, day] of Object.entries(raw.read)) {
      if (!validNoteKey(key) || !validDay(day)) throw new Error('备份中的已读笔记或日期无效。')
      state.read[key] = day
    }
  }

  function items(list: unknown, isPlan = false): StudyPlanItem[] {
    if (!Array.isArray(list)) throw new Error('备份中的任务列表无效。')
    const ids = new Set<string>()
    return list.map((item) => {
      if (
        !isObject(item) ||
        typeof item.text !== 'string' ||
        (item.done !== undefined && typeof item.done !== 'boolean') ||
        (isPlan && item.noteKey !== undefined && !validNoteKey(item.noteKey))
      ) {
        throw new Error('备份中的任务或计划格式无效。')
      }
      // 旧记录可能没有 id，重复的 id 会让一次勾选同时改变多项。
      let id = typeof item.id === 'string' ? item.id : ''
      if (!id || ids.has(id)) id = newTaskId()
      ids.add(id)
      return {
        id,
        text: item.text,
        done: item.done ?? false,
        ...(isPlan && validNoteKey(item.noteKey) ? { noteKey: item.noteKey } : {}),
      }
    })
  }
  if (raw.tasks !== undefined) {
    if (!isObject(raw.tasks)) throw new Error('备份中的任务无效。')
    for (const [day, list] of Object.entries(raw.tasks)) {
      if (!validDay(day)) throw new Error('备份中的任务日期无效。')
      state.tasks[day] = items(list)
    }
  }
  if (raw.plan !== undefined) {
    if (!isObject(raw.plan)) throw new Error('备份中的计划无效。')
    const day = raw.plan.day ?? ''
    if (day !== '' && !validDay(day)) throw new Error('备份中的计划日期无效。')
    state.plan = { items: items(raw.plan.items, true), day }
  }

  if (raw.goal !== undefined) {
    if (typeof raw.goal !== 'number' || !Number.isInteger(raw.goal) || raw.goal < 1 || raw.goal > 7) {
      throw new Error('备份中的每周目标应为 1 到 7 天。')
    }
    state.goal = raw.goal
  }
  if (raw.settings !== undefined) {
    if (!isObject(raw.settings)) throw new Error('备份中的阅读设置无效。')
    const size = raw.settings.fontSize ?? 'md'
    if (size !== 'sm' && size !== 'md' && size !== 'lg') throw new Error('备份中的阅读字号无效。')
    state.settings.fontSize = size
  }
  return state
}

/** 只解析和校验，不修改当前数据，供导入确认时预览。 */
export function parseStudyBackup(json: string): StudyState {
  let parsed: unknown
  try {
    parsed = JSON.parse(json.replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('无法解析备份，请选择完整的 JSON 文件。')
  }
  return normalize(parsed)
}

let cache: StudyState | null = null
let savedSnapshot: string | null = null
let storageIssue: 'unreadable' | 'unsaved' | 'conflict' | null = null

/** 同一次更新的所有订阅者共享一份快照。读不到旧记录时，不用空状态覆盖它。 */
export function getStudyState(): StudyState {
  if (typeof window === 'undefined') return EMPTY
  if (cache) return cache
  try {
    const raw = window.localStorage.getItem(STUDY_STORAGE_KEY)
    cache = raw === null ? EMPTY : parseStudyBackup(raw)
    savedSnapshot = raw
    storageIssue = null
  } catch {
    storageIssue = 'unreadable'
    cache = EMPTY
  }
  return cache
}

function commit(next: StudyState, replace = false): void {
  if (typeof window === 'undefined') return
  if (replace || storageIssue !== 'unreadable') {
    try {
      // 写入失败、后台休眠或 storage 事件尚未送达时，快照可能已落后于另一页。
      if (!replace && window.localStorage.getItem(STUDY_STORAGE_KEY) !== savedSnapshot) {
        storageIssue = 'conflict'
      } else {
        const json = JSON.stringify(next)
        window.localStorage.setItem(STUDY_STORAGE_KEY, json)
        savedSnapshot = json
        storageIssue = null
      }
    } catch {
      // 整份替换必须成功写盘后才生效。日常改动则允许留在当前页并导出。
      if (replace) throw new Error('无法写入浏览器存储，原有数据未更改。请检查可用空间和存储权限。')
      storageIssue = 'unsaved'
    }
  }
  cache = next
  window.dispatchEvent(new CustomEvent(STUDY_CHANGE_EVENT))
}

function refreshStudy() {
  // 标签页自己还没保存的修改不能被外部事件覆盖。
  if (storageIssue && cache !== EMPTY) return
  cache = null
  window.dispatchEvent(new CustomEvent(STUDY_CHANGE_EVENT))
}

function onStorage(event: StorageEvent) {
  if (event.key === null || event.key === STUDY_STORAGE_KEY) refreshStudy()
}

function onPageShow(event: PageTransitionEvent) {
  if (event.persisted) refreshStudy()
}

let subscriptions = 0

export function subscribeStudy(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  if (subscriptions++ === 0) {
    window.addEventListener('storage', onStorage)
    window.addEventListener('pageshow', onPageShow)
  }
  window.addEventListener(STUDY_CHANGE_EVENT, listener)
  return () => {
    window.removeEventListener(STUDY_CHANGE_EVENT, listener)
    if (--subscriptions === 0) {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('pageshow', onPageShow)
    }
  }
}

export function useStudy(): StudyState {
  return useSyncExternalStore(subscribeStudy, getStudyState, () => EMPTY)
}

export function useStorageIssue() {
  return useSyncExternalStore(subscribeStudy, () => {
    getStudyState()
    return storageIssue
  }, () => null)
}

/** 按本地午夜更新。后台休眠或浏览器从历史缓存恢复后也要重新核对日期。 */
export function useToday(): string | null {
  const [today, setToday] = useState<string | null>(null)
  useEffect(() => {
    let timer: number
    const refresh = () => {
      window.clearTimeout(timer)
      const now = new Date()
      setToday(dateKey(now))
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime())
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])
  return today
}

/* ------------------------------------------------------------------ 写入 */

export function checkIn(input: { note?: string; minutes?: number } = {}, date: string = todayKey()): void {
  const state = getStudyState()
  const previous = state.checkins[date]
  commit({
    ...state,
    checkins: {
      ...state.checkins,
      [date]: {
        note: input.note ?? previous?.note ?? '',
        minutes: input.minutes ?? previous?.minutes ?? 0,
        at: previous?.at || new Date().toISOString(),
      },
    },
  })
}

export function undoCheckIn(date: string = todayKey()): void {
  const state = getStudyState()
  if (!state.checkins[date]) return
  const checkins = { ...state.checkins }
  delete checkins[date]
  commit({ ...state, checkins })
}

export function toggleRead(noteKey: string): void {
  const state = getStudyState()
  const read = { ...state.read }
  if (read[noteKey]) delete read[noteKey]
  else read[noteKey] = todayKey()
  commit({ ...state, read })
}

function newTaskId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function addTask(text: string, date: string = todayKey()): void {
  const trimmed = text.trim()
  if (!trimmed) return
  const state = getStudyState()
  const list = state.tasks[date] ?? []
  commit({
    ...state,
    tasks: { ...state.tasks, [date]: [...list, { id: newTaskId(), text: trimmed, done: false }] },
  })
}

export function toggleTask(id: string, date: string = todayKey()): void {
  const state = getStudyState()
  const list = state.tasks[date]
  if (!list) return
  commit({
    ...state,
    tasks: { ...state.tasks, [date]: list.map((task) => (task.id === id ? { ...task, done: !task.done } : task)) },
  })
}

export function removeTask(id: string, date: string = todayKey()): void {
  const state = getStudyState()
  const list = state.tasks[date]
  if (!list) return
  commit({ ...state, tasks: { ...state.tasks, [date]: list.filter((task) => task.id !== id) } })
}

export function setGoal(goal: number): void {
  if (!Number.isFinite(goal)) return
  commit({ ...getStudyState(), goal: Math.min(7, Math.max(1, Math.round(goal))) })
}

export function setFontSize(size: FontSize): void {
  const state = getStudyState()
  commit({ ...state, settings: { ...state.settings, fontSize: size } })
}

/** 导出全部学习记录（JSON 字符串），用于备份。 */
export function exportStudy(): string {
  return JSON.stringify(getStudyState(), null, 2)
}

export function downloadStudyBackup(): void {
  const url = URL.createObjectURL(new Blob([exportStudy()], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `learn-study-${todayKey()}.json`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** 导入和清空都需要调用方先确认覆盖。 */
export function importStudy(json: string): void {
  commit(parseStudyBackup(json), true)
}

export function resetStudy(): void {
  commit(emptyState(), true)
}

/** 某一天标记为已读的笔记 key（`分类/slug`）。 */
export function readOn(state: StudyState, date: string): string[] {
  return Object.entries(state.read)
    .filter(([, day]) => day === date)
    .map(([key]) => key)
}

/* ------------------------------------------------------------------ 今日计划 */

/**
 * 今日计划条目。勾选只在 `plan.day` 等于今天时有效：
 * 换天后条目保留，勾选全部回到未完成（不写盘，下次写入时才落库）。
 */
export function planItems(state: StudyState, today: string = todayKey()): StudyPlanItem[] {
  const plan = state.plan ?? { items: [], day: '' }
  const fresh = plan.day === today
  return plan.items.map((item) => ({ ...item, done: fresh ? item.done : false }))
}

function planOf(state: StudyState, today: string): StudyPlan {
  return { items: planItems(state, today), day: today }
}

export function addPlanItem(text: string, noteKey?: string, today: string = todayKey()): void {
  const trimmed = text.trim()
  if (!trimmed) return
  const state = getStudyState()
  const plan = planOf(state, today)
  commit({
    ...state,
    plan: {
      day: today,
      items: [...plan.items, { id: newTaskId(), text: trimmed, ...(noteKey ? { noteKey } : {}), done: false }],
    },
  })
}

export function togglePlanItem(id: string, today: string = todayKey()): void {
  const state = getStudyState()
  const plan = planOf(state, today)
  if (!plan.items.some((item) => item.id === id)) return
  commit({
    ...state,
    plan: {
      day: today,
      items: plan.items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    },
  })
}

export function removePlanItem(id: string, today: string = todayKey()): void {
  const state = getStudyState()
  const plan = planOf(state, today)
  commit({ ...state, plan: { day: today, items: plan.items.filter((item) => item.id !== id) } })
}

/* ------------------------------------------------------------------ 统计 */

/** 连续打卡天数。今天还没打卡时，从昨天往前数（今天结束前连续记录不算断）。 */
export function streakOf(state: StudyState, today: string = todayKey()): number {
  let cursor = state.checkins[today] ? today : shiftKey(today, -1)
  let count = 0
  while (state.checkins[cursor]) {
    count += 1
    cursor = shiftKey(cursor, -1)
  }
  return count
}

export function longestStreakOf(state: StudyState): number {
  let best = 0
  let run = 0
  let previous = ''
  for (const key of Object.keys(state.checkins).sort()) {
    run = previous && shiftKey(previous, 1) === key ? run + 1 : 1
    best = Math.max(best, run)
    previous = key
  }
  return best
}

export function totalCheckIns(state: StudyState): number {
  return Object.keys(state.checkins).length
}

export function monthCount(state: StudyState, today: string = todayKey()): number {
  const prefix = today.slice(0, 8)
  return Object.keys(state.checkins).filter((key) => key.startsWith(prefix)).length
}

export function weekCount(state: StudyState, today: string = todayKey()): number {
  return weekKeys(today).filter((key) => state.checkins[key]).length
}

export function readCount(state: StudyState): number {
  return Object.keys(state.read).length
}

export function isRead(state: StudyState, noteKey: string): boolean {
  return Boolean(state.read[noteKey])
}

/** 热力图强度：0 没有打卡，越高代表学得越久。 */
export function tierOf(record: CheckInRecord | undefined): number {
  if (!record) return 0
  const minutes = record.minutes
  if (!minutes) return 2
  if (minutes < 20) return 1
  if (minutes < 45) return 2
  if (minutes < 90) return 3
  if (minutes < 150) return 4
  return 5
}

export function formatMinutes(minutes: number): string {
  if (!minutes) return '未记时长'
  if (minutes < 60) return `${minutes} 分钟`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} 小时 ${rest} 分` : `${hours} 小时`
}
