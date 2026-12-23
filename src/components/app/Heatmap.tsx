import { memo, useEffect, useRef, type CSSProperties } from 'react'
import { cx } from '@/utils/cx'
import { formatDay, formatMinutes, shiftKey, tierOf, weekStartKey, type StudyState } from '@/lib/study'

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']
/** 只标一、三、五、日四行，其余留空，格子更干净。 */
const LABEL_ROWS = [0, 2, 4, 6]

export function heatmapStart(today: string, weeks: number): string {
  return shiftKey(weekStartKey(today), -(weeks - 1) * 7)
}

/**
 * 打卡热力图：每列一周（周一起始），颜色越深代表当天学得越久。
 * `cell` / `gap` 是格子的边长与间距，用来让一整年（52 周）刚好撑满卡片。
 */
export const Heatmap = memo(function Heatmap({
  state,
  today,
  weeks,
  cell = '0.875rem',
  gap = '0.25rem',
}: {
  state: StudyState
  today: string
  weeks: number
  cell?: string
  gap?: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const start = heatmapStart(today, weeks)
  const cells = Array.from({ length: weeks * 7 }, (_, index) => shiftKey(start, index))
  useEffect(() => {
    // 窄屏先显示最近几周，保留向前翻看的能力。
    const el = wrap.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [today, weeks])

  return (
    <div ref={wrap} className="checkin-heatmap-wrap" style={{ '--cell': cell, '--gap': gap } as CSSProperties}>
      <div className="checkin-heatmap-labels" aria-hidden>
        {WEEKDAYS.map((day, row) => (
          <span key={day} className="flex items-center text-caption-2-regular text-text-tertiary">
            {LABEL_ROWS.includes(row) ? day : ''}
          </span>
        ))}
      </div>
      <div className="contributions-grid checkin-heatmap" data-accent="blue">
        {cells.map((key, index) => {
          const future = key > today
          const record = state.checkins[key]
          return (
            <span
              key={key}
              title={future ? undefined : `${formatDay(key)} · ${record ? formatMinutes(record.minutes) : '未打卡'}`}
              className={cx('contribution-cell', !future && 'animate-cell-pop', future && 'opacity-0')}
              data-tier={future ? 0 : tierOf(record)}
              style={{ animationDelay: `${(index % 23) * 18}ms` }}
            />
          )
        })}
      </div>
    </div>
  )
})

const TIERS = [0, 1, 2, 3, 4, 5]

/** 热力图图例：少 → 多。 */
export function HeatmapLegend() {
  return (
    <div className="flex items-center gap-1.5 text-caption-2-regular text-text-tertiary">
      少
      <span className="contributions-grid flex gap-1" data-accent="blue">
        {TIERS.map((tier) => (
          <span key={tier} className="contribution-cell size-3 rounded-[3px]" data-tier={tier} />
        ))}
      </span>
      多
    </div>
  )
}
