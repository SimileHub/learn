import { useMemo, useState } from 'react'
import {
  RiAddLine,
  RiArrowRightLine,
  RiBookOpenLine,
  RiCalendarCheckLine,
  RiCalendarLine,
  RiCheckLine,
  RiCloseLine,
  RiFireLine,
  RiStackLine,
} from '@remixicon/react'
import { StatCards, type Stat } from '@/components/application/dashboard/stat-cards'
import { Button, ButtonLink } from '@/components/base/buttons/button'
import { Checkbox } from '@/components/base/checkbox/checkbox'
import { Input } from '@/components/base/input/input'
import { ProgressBar } from '@/components/base/progress/progress'
import { toast } from '@/components/base/toast/toast'
import { cx } from '@/utils/cx'
import {
  addPlanItem,
  checkIn,
  formatFullDay,
  longestStreakOf,
  planItems,
  removePlanItem,
  streakOf,
  togglePlanItem,
  totalCheckIns,
  useStudy,
  useToday,
  weekCount,
} from '@/lib/study'
import { StudyLandscape } from './StudyLandscape'
import { CategoryBadge } from './CategoryBadge'
import { Heatmap, HeatmapLegend, heatmapStart } from './Heatmap'

export interface HomeNote {
  key: string
  title: string
  summary: string
  href: string
  minutes: number
  categoryTitle: string
  categoryIndex: number
  accent?: string
}

interface HomeBoardProps {
  notes: HomeNote[]
  categories: number
  base: string
}

function greeting(hour: number): string {
  if (hour < 6) return '凌晨好'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

/** 今日计划圆环：已完成 / 条目数。 */
function GoalRing({ done, total }: { done: number; total: number }) {
  const size = 132
  const stroke = 9
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const ratio = total > 0 ? Math.min(1, done / total) : 0

  return (
    <div className="goal-ring relative col-start-2 row-start-1 flex size-21 items-center justify-center self-center rounded-full sm:row-span-2 sm:me-7 sm:size-28 xl:me-12 xl:size-32">
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90 text-accent-500" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-accent-500/15"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap={ratio > 0 ? 'round' : 'butt'}
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          className="transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-title-2-semibold text-text-primary tabular-nums sm:text-title-1-semibold">
          {done}
          <span className="text-body-regular text-text-secondary">{total ? ` / ${total}` : ' 项'}</span>
        </span>
        <span className="text-caption-2-medium text-text-secondary sm:text-caption-1-medium">今日计划</span>
      </div>
    </div>
  )
}

/**
 * 首页上半部分包含问候与今日计划圆环、指标行、今日学习和打卡记录。
 * 笔记数据在构建时传入并由 React 在服务端渲染成 HTML；计划、打卡与已读状态来自浏览器本地。
 */
export function HomeBoard({ notes, categories, base }: HomeBoardProps) {
  const state = useStudy()
  const today = useToday()
  const ready = today !== null
  const [draft, setDraft] = useState('')

  const checked = ready ? Boolean(state.checkins[today]) : false
  const streak = ready ? streakOf(state, today) : 0
  const total = totalCheckIns(state)
  const longest = longestStreakOf(state)
  const week = ready ? weekCount(state, today) : 0
  const weeks = 52
  const start = ready ? heatmapStart(today, weeks) : ''
  const visibleCheckIns = ready ? Object.keys(state.checkins).filter((key) => key >= start && key <= today).length : 0

  const items = ready ? planItems(state, today) : []
  const doneCount = items.filter((item) => item.done).length
  const notesByKey = useMemo(() => new Map(notes.map((note) => [note.key, note])), [notes])
  const planned = new Set(items.map((item) => item.noteKey).filter((key): key is string => Boolean(key)))
  const current = notes.find((note) => !state.read[note.key]) ?? notes[0]
  const next = notes
    .filter((note) => !state.read[note.key] && note.key !== current?.key)
    .slice(0, 3)

  let read = 0
  const byCategory = new Map<number, { total: number; read: number }>()
  for (const note of notes) {
    const entry = byCategory.get(note.categoryIndex) ?? { total: 0, read: 0 }
    entry.total += 1
    if (state.read[note.key]) {
      entry.read += 1
      read += 1
    }
    byCategory.set(note.categoryIndex, entry)
  }
  const finishedCategories = [...byCategory.values()].filter((entry) => entry.total > 0 && entry.read === entry.total).length

  const allRead = notes.length > 0 && read === notes.length
  const progress = items.length
    ? doneCount === items.length ? '今天的计划已全部完成。' : `今天还有 ${items.length - doneCount} 项计划待完成。`
    : week >= state.goal ? `本周打卡 ${week} 天，目标已达成` : `本周打卡 ${week} 天，还差 ${state.goal - week} 天`

  const stats: Stat[] = [
    {
      icon: RiFireLine,
      label: '连续打卡',
      value: String(streak),
      delta: checked ? '今日已打卡' : '今日未打卡',
      deltaColor: 'neutral',
    },
    {
      icon: RiCalendarCheckLine,
      label: '累计打卡',
      value: String(total),
      delta: `最长 ${longest} 天`,
      deltaColor: 'neutral',
    },
    {
      icon: RiBookOpenLine,
      label: '已读笔记',
      value: `${read} / ${notes.length}`,
      delta: `${notes.length ? Math.round((read / notes.length) * 100) : 0}%`,
      deltaColor: 'neutral',
    },
    {
      icon: RiStackLine,
      label: '读完分类',
      value: String(finishedCategories),
      delta: `共 ${categories} 个`,
      deltaColor: 'neutral',
    },
  ]

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="relative isolate grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-5 rounded-3xl bg-background-secondary-default px-5 py-6 sm:px-8 sm:py-8">
        <StudyLandscape />
        <div className="col-start-1 row-start-1 min-w-0">
          <p className="flex min-h-4 items-center gap-1.5 text-caption-1-medium text-text-secondary">
            <RiCalendarLine className="size-3.5" aria-hidden />
            {today && formatFullDay(today)}
          </p>
          <h1 className="mt-2 text-title-1-semibold text-text-primary sm:text-display-4-semibold">
            {ready ? greeting(new Date().getHours()) : '欢迎回来'}
          </h1>
          <p className="mt-1 text-body-regular text-text-secondary">
            {ready ? progress : '从一篇笔记开始今天的学习。'}
          </p>
        </div>
        <GoalRing done={doneCount} total={items.length} />
        <div className="col-span-full row-start-2 flex flex-wrap items-center gap-2 sm:col-span-1">
          {checked ? (
            <ButtonLink href={`${base}/checkin/`} variant="secondary" leadingIcon={RiCheckLine}>
              今日已打卡
            </ButtonLink>
          ) : (
            <Button
              leadingIcon={RiCalendarCheckLine}
              disabled={!ready}
              onClick={() => {
                if (!today) return
                checkIn({}, today)
                toast.success('打卡成功', { description: `连续 ${streak + 1} 天` })
              }}
            >
              今日打卡
            </Button>
          )}
          {current && (
            <ButtonLink href={current.href} variant="secondary" trailingIcon={RiArrowRightLine} title={current.title}>
              {allRead ? '回顾笔记' : read ? '继续阅读' : '开始阅读'}
            </ButtonLink>
          )}
        </div>
      </section>

      <StatCards stats={stats} columns={4} className="study-stats gap-3 sm:gap-4" />

      <section className="rounded-3xl bg-background-secondary-default p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-title-2-semibold text-text-primary">今日学习</h2>
          <a href={`${base}/search/`} className="text-body-2-regular text-text-tertiary hover:text-text-primary">
            搜索笔记
          </a>
        </div>

        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-6">
          {current ? (
            <div className="flex min-w-0 flex-col items-start rounded-2xl bg-background-inner-default p-5">
              <div className="flex items-center gap-2 text-caption-1-medium text-text-tertiary">
                <CategoryBadge index={current.categoryIndex} accent={current.accent} />
                <span className="truncate">{current.categoryTitle}</span>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">约 {current.minutes} 分钟</span>
              </div>
              <h3 className="mt-3 text-title-2-semibold wrap-anywhere text-text-primary">{current.title}</h3>
              {current.summary && (
                <p className="mt-2 line-clamp-2 text-body-regular text-text-secondary">{current.summary}</p>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                <ButtonLink href={current.href} size="small" variant="secondary" leadingIcon={RiBookOpenLine}>
                  {allRead ? '重新阅读' : '阅读笔记'}
                </ButtonLink>
                {!planned.has(current.key) && (
                  <Button
                    size="small"
                    variant="ghost"
                    leadingIcon={RiAddLine}
                    disabled={!ready}
                    onClick={() => today && addPlanItem(current.title, current.key, today)}
                  >
                    加入计划
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <p className="min-w-0 self-start text-body-regular text-text-tertiary">还没有笔记。</p>
          )}

          <div className="flex min-w-0 flex-col">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-title-3-semibold text-text-primary">今日计划</h3>
              <span className="text-caption-1-regular text-text-tertiary tabular-nums">
                已完成 {doneCount} / {items.length}
              </span>
            </div>

            <form
              className="mt-3 flex items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                if (!today) return
                addPlanItem(draft, undefined, today)
                setDraft('')
              }}
            >
              <Input
                aria-label="新增计划"
                placeholder="今天要做什么？"
                value={draft}
                onChange={(value) => setDraft(value)}
                className="min-w-0 flex-1"
              />
              <Button
                type="submit"
                variant="secondary"
                size="medium"
                iconOnly
                leadingIcon={RiAddLine}
                aria-label="添加计划"
                disabled={!ready || !draft.trim()}
              />
            </form>

            {items.length > 0 ? (
              <ul className="mt-3 space-y-1">
                {items.map((item) => {
                  const note = item.noteKey ? notesByKey.get(item.noteKey) : undefined
                  return (
                    <li
                      key={item.id}
                      className="-mx-2 flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 hover:bg-background-secondary-hover"
                    >
                      <Checkbox
                        size="sm"
                        isSelected={item.done}
                        onChange={() => today && togglePlanItem(item.id, today)}
                        className="min-w-0 wrap-anywhere"
                      >
                        <span className={cx('text-body-regular', item.done ? 'text-text-tertiary line-through' : 'text-text-primary')}>
                          {item.text}
                        </span>
                      </Checkbox>
                      <span className="flex shrink-0 items-center gap-1">
                        {note && (
                          <a
                            href={note.href}
                            aria-label={`打开笔记 ${note.title}`}
                            title="打开笔记"
                            className="flex size-7 items-center justify-center rounded-lg text-foreground-icon-tertiary transition-colors hover:bg-background-tertiary-default hover:text-text-primary"
                          >
                            <RiBookOpenLine className="size-4" aria-hidden />
                          </a>
                        )}
                        <Button
                          variant="ghost"
                          size="xs"
                          iconOnly
                          leadingIcon={RiCloseLine}
                          aria-label={`删除计划 ${item.text}`}
                          onClick={() => today && removePlanItem(item.id, today)}
                        />
                      </span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="mt-3 text-body-regular text-text-tertiary">添加一项计划，或从笔记中挑一篇加入。</p>
            )}

            <div className="mt-auto pt-5" data-pagefind-ignore>
              <div className="border-t border-separator-border pt-4">
                <ProgressBar
                  label="本周目标"
                  value={Math.min(week, state.goal)}
                  maxValue={Math.max(1, state.goal)}
                  valueLabel={`${week} / ${state.goal} 天`}
                  size="md"
                />
              </div>
            </div>
          </div>
        </div>

        {next.length > 0 && (
          <div className="mt-5 border-t border-separator-border pt-4">
            <p className="text-caption-1-semibold text-text-tertiary">接下来读</p>
            <ul className="mt-1 divide-y divide-separator-border">
              {next.map((note) => (
                <li
                  key={note.key}
                  className="group -mx-2 flex items-center gap-1 rounded-xl px-2 transition-colors hover:bg-background-secondary-hover"
                >
                  <a
                    href={note.href}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-xl py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <CategoryBadge index={note.categoryIndex} accent={note.accent} className="size-6" />
                    <span className="min-w-0 flex-1 truncate text-body-2-medium text-text-primary">{note.title}</span>
                    <span className="shrink-0 text-caption-1-regular text-text-tertiary">
                      {note.categoryTitle} · {note.minutes} 分钟
                    </span>
                    <RiArrowRightLine
                      className="size-4 shrink-0 text-foreground-icon-tertiary transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </a>
                  {!planned.has(note.key) && (
                    <button
                      type="button"
                      onClick={() => today && addPlanItem(note.title, note.key, today)}
                      aria-label={`把「${note.title}」加入今日计划`}
                      title="加入今日计划"
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg text-foreground-icon-tertiary transition-colors outline-none hover:bg-background-tertiary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                    >
                      <RiAddLine className="size-4" aria-hidden />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-title-2-semibold text-text-primary">打卡记录</h2>
          <a href={`${base}/checkin/`} className="text-body-2-regular text-text-tertiary hover:text-text-primary">
            查看日历
          </a>
        </div>
        <div className="mt-4">
          {today ? <Heatmap state={state} today={today} weeks={weeks} cell="0.75rem" gap="0.1875rem" /> : <div className="h-24" />}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-caption-1-regular text-text-tertiary">近 {weeks} 周 · 打卡 {visibleCheckIns} 天</span>
          <HeatmapLegend />
        </div>
      </section>
    </div>
  )
}
