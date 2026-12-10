type Props = {
  total: number
  doneToday: number
  bestStreak: number
}

export function StatsBar({ total, doneToday, bestStreak }: Props) {
  const rate = total === 0 ? 0 : Math.round((doneToday / total) * 100)

  return (
    <section className="stats" aria-label="今日概览">
      <div>
        <strong>
          {doneToday}
          <span>/{total}</span>
        </strong>
        <small>今天已完成</small>
      </div>
      <div>
        <strong>{rate}%</strong>
        <small>完成率</small>
      </div>
      <div>
        <strong>{bestStreak}</strong>
        <small>最长连续天数</small>
      </div>
    </section>
  )
}
