import { cx } from '@/utils/cx'
import { monthGrid, type CheckInRecord } from '@/lib/study'

const DAYS = ['一', '二', '三', '四', '五', '六', '日']

/**
 * 月历：周一起始。已打卡的日子带强调色底和圆点，选中态是实心强调色，
 * 今天有一圈描边，未来的日子不可选。
 */
export function MonthCalendar({
  year,
  month,
  checkins,
  selected,
  onSelect,
  today,
}: {
  year: number
  month: number
  checkins: Record<string, CheckInRecord>
  selected: string
  onSelect: (key: string) => void
  today: string
}) {
  const weeks = monthGrid(year, month)

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-center text-caption-1-regular text-text-tertiary">
        {DAYS.map((day) => (
          <span key={day}>{day}</span>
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
              aria-current={isToday ? 'date' : undefined}
              aria-label={`${cell.key}${record ? ' 已打卡' : ' 未打卡'}`}
              className={cx(
                'relative flex aspect-square max-h-16 w-full flex-col items-center justify-center rounded-2lg text-body-medium transition-colors',
                'outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                isSelected
                  ? 'bg-accent-600 text-text-white'
                  : record
                    ? 'bg-accent-500/10 text-status-blue-text hover:bg-accent-500/20'
                    : 'text-text-primary hover:bg-background-secondary-hover',
                !cell.inMonth && !isSelected && !record && 'text-text-tertiary',
                isToday && !isSelected && 'ring-1 ring-inset ring-accent-500/50',
                isFuture && 'cursor-not-allowed opacity-35 hover:bg-transparent',
              )}
            >
              {cell.day}
              {record && !isSelected && <span className="absolute bottom-0.5 size-1 rounded-full bg-accent-500 sm:bottom-1.5" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
