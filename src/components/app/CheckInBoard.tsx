import { useRef, useState } from 'react'
import {
  RiAddLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCalendarCheckLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiEditLine,
  RiTrophyLine,
} from '@remixicon/react'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { Checkbox } from '@/components/base/checkbox/checkbox'
import { Input } from '@/components/base/input/input'
import { AlertDialog } from '@/components/base/modal/modal'
import { ProgressBar } from '@/components/base/progress/progress'
import { toast } from '@/components/base/toast/toast'
import { cx } from '@/utils/cx'
import {
  addTask,
  dateKey,
  formatFullDay,
  formatMinutes,
  longestStreakOf,
  monthCount,
  monthTitle,
  parseKey,
  readOn,
  removeTask,
  streakOf,
  toggleTask,
  totalCheckIns,
  undoCheckIn,
  useStudy,
  useToday,
  weekCount,
  type CheckInRecord,
} from '@/lib/study'
import { CheckInModal, type CheckInNote } from './CheckInModal'
import { MonthCalendar } from './MonthCalendar'

const MILESTONES = [3, 7, 14, 21, 30, 60, 100]

interface CheckInDialog {
  action: 'edit' | 'delete'
  day: string
  original?: CheckInRecord
}

/**
 * 每日打卡页：月历 + 选中日详情 + 统计与里程碑 + 最近记录 + 今日任务。
 * 日期相关的界面等挂载后才渲染（useToday），避免水合不一致。
 */
export function CheckInBoard({ notes }: { notes: CheckInNote[] }) {
  const state = useStudy()
  const today = useToday()
  // 没有选中历史日期时随本地日期更新。弹窗打开后锁定操作日期和当时的记录。
  const [historyDay, setHistoryDay] = useState<string | null>(null)
  const [dialog, setDialog] = useState<CheckInDialog | null>(null)
  const detailRef = useRef<HTMLElement>(null)
  const [taskText, setTaskText] = useState('')

  if (!today) return <div className="h-96" />

  const selected = dialog?.day ?? historyDay ?? today
  const date = parseKey(selected)
  const year = date.getFullYear()
  const month = date.getMonth()
  const atCurrentMonth = selected.slice(0, 7) === today.slice(0, 7)
  const record = state.checkins[selected]
  const changed = dialog !== null && (
    record?.at !== dialog.original?.at ||
    record?.note !== dialog.original?.note ||
    record?.minutes !== dialog.original?.minutes
  )
  const streak = streakOf(state, today)
  const longest = longestStreakOf(state)
  const count = monthCount(state, selected)
  const week = weekCount(state, today)
  const history = Object.keys(state.checkins).sort().reverse().slice(0, 10)
  const readNotes = readOn(state, selected)
  const tasks = state.tasks[today] ?? []

  const selectDay = (key: string) => setHistoryDay(key < today ? key : null)

  function shiftMonth(delta: number) {
    const lastDay = new Date(year, month + delta + 1, 0).getDate()
    selectDay(dateKey(new Date(year, month + delta, Math.min(date.getDate(), lastDay))))
  }

  function openDialog(action: CheckInDialog['action']) {
    setDialog({ action, day: selected, original: record })
  }

  function remove() {
    undoCheckIn(selected)
    toast.success('已删除这一天的打卡记录')
  }

  const tiles = [
    { label: '连续打卡', value: streak },
    { label: '最长连续', value: longest },
    { label: '累计打卡', value: totalCheckIns(state) },
    { label: atCurrentMonth ? '本月打卡' : `${month + 1} 月打卡`, value: count },
  ]

  return (
    <div className="space-y-4">
      <h1 className="sr-only">每日打卡</h1>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-12">
        <section className="rounded-3xl bg-background-secondary-default p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-title-2-semibold text-text-primary" aria-live="polite">{monthTitle(year, month)}</h2>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="small" disabled={selected === today} onClick={() => selectDay(today)}>
                今天
              </Button>
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiArrowLeftSLine}
                aria-label="上个月"
                onClick={() => shiftMonth(-1)}
              />
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiArrowRightSLine}
                aria-label="下个月"
                disabled={atCurrentMonth}
                onClick={() => shiftMonth(1)}
              />
            </div>
          </div>
          <div className="mt-4">
            <MonthCalendar
              year={year}
              month={month}
              checkins={state.checkins}
              selected={selected}
              onSelect={selectDay}
              today={today}
            />
          </div>
          <p className="mt-3 text-caption-1-regular text-text-tertiary">
            {month + 1} 月打卡 {count} 天 · 点日期查看详情，漏掉的日子可以补卡。
          </p>
        </section>

        <div className="space-y-4 lg:col-span-5">
          <section
            ref={detailRef}
            tabIndex={-1}
            aria-label="打卡详情"
            className="scroll-mt-3 rounded-3xl bg-background-secondary-default p-5 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <p className="text-caption-1-medium text-text-tertiary" aria-live="polite">{formatFullDay(selected)}</p>
            {record ? (
              <>
                <p className="mt-1 text-title-2-semibold text-text-primary">已打卡 · {formatMinutes(record.minutes)}</p>
                {record.note && (
                  <p className="mt-2 text-body-regular whitespace-pre-wrap wrap-anywhere text-text-secondary">{record.note}</p>
                )}
                <div className="mt-4 flex items-center gap-2">
                  <Button variant="secondary" size="small" leadingIcon={RiEditLine} onClick={() => openDialog('edit')}>
                    编辑
                  </Button>
                  <Button variant="ghost" size="small" leadingIcon={RiDeleteBinLine} onClick={() => openDialog('delete')}>
                    删除
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-1 text-title-2-semibold text-text-primary">
                  {selected === today ? '今天还没打卡' : '这一天没有打卡'}
                </p>
                <p className="mt-1 text-body-regular text-text-secondary">
                  {selected === today ? '读了一篇？记一笔，连续天数会接着算。' : '可以补卡，补上之后连续天数会重新计算。'}
                </p>
                <Button className="mt-4" leadingIcon={RiCalendarCheckLine} onClick={() => openDialog('edit')}>
                  {selected === today ? '今日打卡' : '补打卡'}
                </Button>
              </>
            )}
            {readNotes.length > 0 && (
              <div className="mt-4 border-t border-separator-border pt-3">
                <p className="text-caption-1-medium text-text-tertiary">当天已读</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {readNotes.map((key) => {
                    const note = notes.find((item) => item.key === key)
                    return (
                      <Chip key={key} variant="subtle" color="blue" className="max-w-full whitespace-normal wrap-anywhere">
                        {note ? (
                          <a
                            href={note.href}
                            className="rounded-md outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                          >
                            {note.title}
                          </a>
                        ) : key}
                      </Chip>
                    )
                  })}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-3xl bg-background-secondary-default p-5">
            <dl className="grid grid-cols-2 gap-2">
              {tiles.map((tile) => (
                <div key={tile.label} className="rounded-2xl bg-background-inner-default p-3">
                  <dt className="text-caption-1-medium text-text-tertiary">{tile.label}</dt>
                  <dd className="mt-1 text-title-1-semibold text-text-primary">
                    {tile.value}
                    <span className="ms-1 text-caption-1-regular text-text-tertiary">天</span>
                  </dd>
                </div>
              ))}
            </dl>
            <ProgressBar
              className="mt-4"
              label="本周目标"
              value={Math.min(week, state.goal)}
              maxValue={state.goal}
              valueLabel={`${week} / ${state.goal} 天`}
            />
            <div className="mt-4">
              <p className="flex items-center gap-1.5 text-caption-1-semibold text-text-tertiary">
                <RiTrophyLine className="size-4" aria-hidden />
                连续打卡里程碑
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MILESTONES.map((days) => (
                  <span
                    key={days}
                    className={cx(
                      'rounded-full px-2.5 py-1 text-caption-1-medium',
                      longest >= days
                        ? 'bg-status-lime-background text-status-lime-text'
                        : 'bg-background-tertiary-default text-text-tertiary',
                    )}
                  >
                    {days} 天
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">最近记录</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-body-regular text-text-secondary">还没有打卡记录。今天读一篇，然后打个卡吧。</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {history.map((key) => {
              const item = state.checkins[key]
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => {
                      selectDay(key)
                      detailRef.current?.focus({ preventScroll: true })
                      detailRef.current?.scrollIntoView({ block: 'nearest' })
                    }}
                    className="flex w-full flex-col gap-1.5 rounded-2xl bg-background-inner-default p-3.5 text-start transition-colors outline-none hover:bg-background-tertiary-default focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <span className="flex w-full flex-wrap items-center justify-between gap-2">
                      <span className="text-body-medium text-text-primary">{formatFullDay(key)}</span>
                      <span className="text-caption-1-medium text-text-tertiary">{formatMinutes(item.minutes)}</span>
                    </span>
                    {item.note && (
                      <span className="text-body-regular whitespace-pre-wrap wrap-anywhere text-text-secondary">{item.note}</span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-title-3-semibold text-text-primary">今日任务</h2>
          <Chip variant="caption" color="neutral">
            {tasks.filter((task) => task.done).length} / {tasks.length}
          </Chip>
        </div>
        <form
          className="mt-4 flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            addTask(taskText, today)
            setTaskText('')
          }}
        >
          <Input
            aria-label="新增任务"
            placeholder="今天要做什么？"
            value={taskText}
            onChange={(value) => setTaskText(value)}
            className="min-w-0 flex-1"
          />
          <Button
            type="submit"
            variant="secondary"
            size="medium"
            iconOnly
            leadingIcon={RiAddLine}
            aria-label="添加任务"
            disabled={!taskText.trim()}
          />
        </form>
        {tasks.length ? (
          <ul className="mt-3 space-y-1">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-2 rounded-2lg px-1 py-1 hover:bg-background-secondary-hover"
              >
                <Checkbox
                  size="sm"
                  isSelected={task.done}
                  onChange={() => toggleTask(task.id, today)}
                  className="min-w-0 wrap-anywhere"
                >
                  <span className={cx('text-body-regular', task.done ? 'text-text-tertiary line-through' : 'text-text-primary')}>
                    {task.text}
                  </span>
                </Checkbox>
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  leadingIcon={RiCloseLine}
                  aria-label={`删除任务 ${task.text}`}
                  onClick={() => removeTask(task.id, today)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-body-regular text-text-tertiary">还没有任务，写一条今天想完成的事。</p>
        )}
      </section>

      <CheckInModal
        isOpen={dialog?.action === 'edit'}
        onOpenChange={() => setDialog(null)}
        dateKey={selected}
        today={today}
        original={dialog?.original}
        changed={changed}
        notes={notes}
      />
      <AlertDialog
        isOpen={dialog?.action === 'delete'}
        onOpenChange={() => setDialog(null)}
        title={`删除 ${selected} 的打卡记录？`}
        description={changed ? '记录已在其他页面更改，请取消后核对。' : '删除后连续天数会重新计算，这个操作无法撤销。'}
        isConfirmDisabled={changed}
        confirmLabel="删除"
        cancelLabel="取消"
        onConfirm={remove}
      />
    </div>
  )
}
