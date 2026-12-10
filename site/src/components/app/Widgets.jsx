import { cx } from '@/utils/cx'
import { addDays, monthGrid, parseKey, todayKey } from '@/lib/date'
import { AccentScope } from './AccentScope'

export function StackMark({ stack, size = 'md' }) {
  return (
    <AccentScope
      accent={stack.accent}
      className={cx(
        'flex shrink-0 items-center justify-center rounded-2lg bg-accent-500/10 font-mono text-accent-600 dark:text-accent-300',
        size === 'lg' ? 'size-11 text-body-semibold' : size === 'sm' ? 'size-6 text-caption-2-semibold' : 'size-8 text-caption-1-semibold',
      )}
    >
      {stack.no}
    </AccentScope>
  )
}

// A plain SVG ring; BoardUI's ProgressCircle tops out at 32px.
export function Ring({ value, max = 100, size = 132, stroke = 10, children, className }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className={cx('relative inline-flex shrink-0 items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-background-tertiary-default" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className="ring-arc stroke-accent-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

const WEEKDAY_LABELS = ['一', '', '三', '', '五', '', '日']

// Twelve weeks of check-ins, Monday first, using BoardUI's contribution cells.
export function Heatmap({ checkins, weeks = 12 }) {
  const today = todayKey()
  const dow = (parseKey(today).getDay() + 6) % 7
  const end = addDays(today, 6 - dow)
  const start = addDays(end, -(weeks * 7 - 1))
  const cols = []
  for (let w = 0; w < weeks; w++) {
    const col = []
    for (let d = 0; d < 7; d++) {
      const key = addDays(start, w * 7 + d)
      col.push({ key, record: checkins[key], future: key > today })
    }
    cols.push(col)
  }
  const total = Object.keys(checkins).length
  return (
    <div className="flex gap-2">
      <div className="grid grid-rows-7 gap-1.5" aria-hidden="true">
        {WEEKDAY_LABELS.map((label, i) => (
          <span key={i} className="flex items-center text-caption-2-regular text-text-tertiary">
            {label}
          </span>
        ))}
      </div>
      <div
        className="contributions-grid grid flex-1 grid-cols-12 gap-1.5"
        data-accent="blue"
        role="img"
        aria-label={'近 ' + weeks + ' 周打卡记录，共 ' + total + ' 天'}
      >
        {cols.map((col, w) => (
          <div key={w} className="grid grid-rows-7 gap-1.5">
            {col.map((cell) => (
              <span
                key={cell.key}
                title={cell.record ? cell.key + ' · ' + cell.record.minutes + ' 分钟' : cell.key}
                data-tier={cell.record ? (cell.record.minutes >= 30 ? 5 : 4) : 0}
                className={cx('contribution-cell aspect-square w-full rounded-[4px]', cell.future && 'opacity-40')}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

const DAYS = ['一', '二', '三', '四', '五', '六', '日']

export function MonthCalendar({ year, month, checkins, selected, onSelect, today = todayKey() }) {
  const weeks = monthGrid(year, month)
  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-center text-caption-1-regular text-text-tertiary">
        {DAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {weeks.flat().map((cell) => {
          const record = checkins[cell.key]
          const isSelected = cell.key === selected
          const isToday = cell.key === today
          const isFuture = cell.key > today
          return (
            <button
              key={cell.key}
              type="button"
              disabled={isFuture}
              onClick={() => onSelect(cell.key)}
              aria-pressed={isSelected}
              aria-label={cell.key + (record ? ' 已打卡' : ' 未打卡')}
              className={cx(
                'relative flex aspect-square flex-col items-center justify-center rounded-2lg text-body-medium transition-colors',
                'outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                isSelected
                  ? 'bg-accent-500 text-white'
                  : record
                    ? 'bg-accent-500/10 text-accent-700 hover:bg-accent-500/20 dark:text-accent-300'
                    : 'text-text-primary hover:bg-background-secondary-hover',
                !cell.inMonth && !isSelected && !record && 'text-text-tertiary',
                isToday && !isSelected && 'ring-1 ring-inset ring-accent-500/50',
                isFuture && 'cursor-not-allowed opacity-35 hover:bg-transparent',
              )}
            >
              {cell.day}
              {record && !isSelected && <span className="absolute bottom-1.5 size-1 rounded-full bg-accent-500" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
