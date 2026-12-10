export type Habit = {
  id: string
  name: string
  color: string
  /** 已打卡日期，格式 YYYY-MM-DD */
  done: string[]
}

export type Stats = {
  total: number
  doneToday: number
  bestStreak: number
}
