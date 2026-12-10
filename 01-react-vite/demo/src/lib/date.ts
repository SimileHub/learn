const DAY_MS = 86_400_000
const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

/** 把本地日期格式化成 YYYY-MM-DD，避免 toISOString 的时区偏移 */
export function toKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayKey(): string {
  return toKey(new Date())
}

/** 返回最近 n 天，从旧到新，最后一项是今天 */
export function lastDays(n: number, end = new Date()): string[] {
  const days: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    days.push(toKey(new Date(end.getTime() - i * DAY_MS)))
  }
  return days
}

export function weekdayLabel(key: string): string {
  const date = new Date(`${key}T12:00:00`)
  return WEEKDAYS[date.getDay()]
}

/**
 * 连续打卡天数：从今天开始往前数；如果今天还没打卡，则从昨天开始。
 * 这样“昨天刚打过卡”不会被显示成 0 天。
 */
export function currentStreak(done: string[], today = todayKey()): number {
  const set = new Set(done)
  const cursor = new Date(`${today}T12:00:00`)
  if (!set.has(today)) cursor.setDate(cursor.getDate() - 1)

  let count = 0
  while (set.has(toKey(cursor))) {
    count += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
}
