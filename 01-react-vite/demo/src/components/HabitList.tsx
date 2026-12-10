import type { CSSProperties } from 'react'
import type { Habit } from '../types'
import { currentStreak, lastDays, todayKey, weekdayLabel } from '../lib/date'

type Props = {
  habits: Habit[]
  onToggle: (id: string, day: string) => void
  onRemove: (id: string) => void
}

export function HabitList({ habits, onToggle, onRemove }: Props) {
  const days = lastDays(7)
  const today = todayKey()

  if (habits.length === 0) {
    return (
      <div className="empty">
        <p>还没有习惯。</p>
        <p>从上面加一个，今天就开始。</p>
      </div>
    )
  }

  return (
    <ul className="habit-list">
      {habits.map((habit) => {
        const done = new Set(habit.done)
        const streak = currentStreak(habit.done, today)
        const style = { '--habit-color': habit.color } as CSSProperties

        return (
          <li className="habit" key={habit.id} style={style}>
            <div className="habit-head">
              <span className="dot" aria-hidden="true" />
              <h2>{habit.name}</h2>
              {streak > 0 && <span className="streak">连续 {streak} 天</span>}
              <button
                className="remove"
                type="button"
                onClick={() => onRemove(habit.id)}
                aria-label={`删除 ${habit.name}`}
              >
                删除
              </button>
            </div>

            <div className="week" role="group" aria-label={`${habit.name} 最近七天`}>
              {days.map((day) => {
                const isDone = done.has(day)
                const isToday = day === today
                return (
                  <div className="day-cell" key={day}>
                    <span className="day-label">{weekdayLabel(day).slice(1)}</span>
                    <button
                      type="button"
                      className={[
                        'day',
                        isDone ? 'done' : '',
                        isToday ? 'today' : '',
                      ].join(' ')}
                      aria-pressed={isDone}
                      aria-label={`${day}${isDone ? ' 已打卡' : ' 未打卡'}`}
                      title={day}
                      onClick={() => onToggle(habit.id, day)}
                    >
                      {isDone ? '✓' : ''}
                    </button>
                  </div>
                )
              })}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
