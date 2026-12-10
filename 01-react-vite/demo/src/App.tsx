import { useMemo } from 'react'
import { AddHabitForm } from './components/AddHabitForm'
import { HabitList } from './components/HabitList'
import { StatsBar } from './components/StatsBar'
import { useLocalStorage } from './hooks/useLocalStorage'
import { currentStreak, lastDays, todayKey } from './lib/date'
import type { Habit } from './types'
import './styles.css'

const seedHabits: Habit[] = [
  {
    id: 'seed-read',
    name: '阅读 20 分钟',
    color: '#0891b2',
    done: lastDays(7).slice(1, 6),
  },
  {
    id: 'seed-walk',
    name: '散步 6000 步',
    color: '#16a34a',
    done: lastDays(7).slice(0, 4),
  },
  {
    id: 'seed-code',
    name: '写一段代码',
    color: '#7c3aed',
    done: lastDays(7).slice(3),
  },
]

export default function App() {
  const [habits, setHabits] = useLocalStorage<Habit[]>('habit-tracker:v1', seedHabits)
  const today = todayKey()

  const stats = useMemo(() => {
    const doneToday = habits.filter((habit) => habit.done.includes(today)).length
    const bestStreak = habits.reduce(
      (max, habit) => Math.max(max, currentStreak(habit.done, today)),
      0,
    )
    return { total: habits.length, doneToday, bestStreak }
  }, [habits, today])

  function addHabit(name: string, color: string) {
    setHabits((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name,
        color,
        done: [],
      },
    ])
  }

  function toggleDay(id: string, day: string) {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== id) return habit
        const done = habit.done.includes(day)
          ? habit.done.filter((item) => item !== day)
          : [...habit.done, day]
        return { ...habit, done }
      }),
    )
  }

  function removeHabit(id: string) {
    setHabits((prev) => prev.filter((habit) => habit.id !== id))
  }

  const dateLabel = new Intl.DateTimeFormat('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(new Date())

  return (
    <main className="shell">
      <header className="hero">
        <div>
          <p className="eyebrow">REACT 19 · VITE 8 · TYPESCRIPT</p>
          <h1>
            今天，<br />
            想坚持什么？
          </h1>
          <p className="intro">
            一个最小可用的习惯打卡器：组件拆分、受控表单、派生状态、localStorage 持久化，
            都在这一页里。
          </p>
        </div>
        <div className="hero-side">
          <span className="date">{dateLabel}</span>
          <StatsBar
            total={stats.total}
            doneToday={stats.doneToday}
            bestStreak={stats.bestStreak}
          />
        </div>
      </header>

      <AddHabitForm onAdd={addHabit} />
      <HabitList habits={habits} onToggle={toggleDay} onRemove={removeHabit} />

      <footer className="foot">
        <span>数据只保存在本机浏览器</span>
        <span>点任意一天可以补卡 / 取消</span>
      </footer>
    </main>
  )
}
