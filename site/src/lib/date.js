const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export const pad = (n) => String(n).padStart(2, '0')

// All keys are local calendar dates: 'YYYY-MM-DD'.
export function toKey(date) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
}

export function todayKey() {
  return toKey(new Date())
}

export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key, n) {
  const d = parseKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

export function diffDays(a, b) {
  return Math.round((parseKey(a).getTime() - parseKey(b).getTime()) / 86400000)
}

export function formatShort(key) {
  const d = parseKey(key)
  return d.getMonth() + 1 + '月' + d.getDate() + '日'
}

export function formatLong(key) {
  return formatShort(key) + ' ' + WEEKDAYS[parseKey(key).getDay()]
}

export function formatFull(key) {
  return parseKey(key).getFullYear() + '年' + formatShort(key)
}

export function monthTitle(year, month) {
  return year + '年' + (month + 1) + '月'
}

// Weeks of a month grid, Monday first. Each cell: { key, day, inMonth }.
export function monthGrid(year, month) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const start = new Date(year, month, 1 - offset)
  const last = new Date(year, month + 1, 0)
  const total = Math.ceil((offset + last.getDate()) / 7) * 7
  const cells = []
  for (let i = 0; i < total; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    cells.push({ key: toKey(d), day: d.getDate(), inMonth: d.getMonth() === month && d.getFullYear() === year })
  }
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

// Consecutive days ending today (or yesterday, if today is still open).
export function currentStreak(checkins) {
  let key = todayKey()
  if (!checkins[key]) key = addDays(key, -1)
  let n = 0
  while (checkins[key]) {
    n++
    key = addDays(key, -1)
  }
  return n
}

export function longestStreak(checkins) {
  const keys = Object.keys(checkins).sort()
  let best = 0
  let run = 0
  let prev = null
  for (const key of keys) {
    run = prev && diffDays(key, prev) === 1 ? run + 1 : 1
    if (run > best) best = run
    prev = key
  }
  return best
}

export function lastDays(n, end = todayKey()) {
  const out = []
  for (let i = n - 1; i >= 0; i--) out.push(addDays(end, -i))
  return out
}

export function greeting(now = new Date()) {
  const h = now.getHours()
  if (h < 6) return '夜深了'
  if (h < 12) return '早上好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
}
