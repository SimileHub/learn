import { useState } from 'react'
import {
  RiArrowRightLine,
  RiArrowRightSLine,
  RiBookOpenLine,
  RiCalendarCheckLine,
  RiCheckLine,
  RiEditLine,
  RiFireLine,
  RiStackLine,
  RiTimeLine,
} from '@remixicon/react'
import { StatCards } from '@/components/application/dashboard/stat-cards'
import { Button } from '@/components/base/buttons/button'
import { cx } from '@/utils/cx'
import { CheckInModal } from '@/components/app/CheckInModal'
import { Heatmap, Ring, StackMark } from '@/components/app/Widgets'
import { stackById, stacks, stages } from '@/lib/content'
import { currentStreak, formatFull, formatLong, greeting, longestStreak, parseKey, todayKey } from '@/lib/date'
import { completedStacks, nextChapter, overallProgress, readOn, stackProgress, todayPlan } from '@/lib/progress'
import { Link, navigate } from '@/lib/router'
import { useStore } from '@/lib/store'

export function TodayPage() {
  const state = useStore()
  const today = todayKey()
  const record = state.checkins[today]
  const streak = currentStreak(state.checkins)
  const longest = longestStreak(state.checkins)
  const total = Object.keys(state.checkins).length
  const readToday = readOn(state)
  const goal = state.settings.dailyGoal
  const overall = overallProgress(state)
  const upNext = nextChapter(state)
  const plan = todayPlan(state)
  const planMinutes = plan.reduce((n, p) => n + p.chapter.minutes, 0)
  const [checkInOpen, setCheckInOpen] = useState(false)

  let headline
  if (record) headline = '今天已打卡，连续 ' + streak + ' 天。'
  else if (readToday.length >= goal) headline = '今天的章节读完了，打个卡吧。'
  else if (readToday.length > 0) headline = '再读 ' + (goal - readToday.length) + ' 节，就完成今天的目标。'
  else if (plan.length) headline = '今天读 ' + plan.length + ' 节，大约 ' + planMinutes + ' 分钟。'
  else headline = '所有章节都读完了，去复习卡片吧。'

  const stats = [
    { icon: RiFireLine, label: '连续打卡', value: String(streak), delta: record ? '今日已打卡' : '今日未打卡', deltaColor: record ? 'lime' : 'neutral' },
    { icon: RiCalendarCheckLine, label: '累计打卡', value: String(total), delta: '最长 ' + longest + ' 天', deltaColor: 'neutral' },
    { icon: RiBookOpenLine, label: '已读章节', value: overall.done + ' / ' + overall.total, delta: overall.pct + '%', deltaColor: 'neutral' },
    { icon: RiStackLine, label: '读完技术栈', value: String(completedStacks(state)), delta: '共 ' + stacks.length + ' 个', deltaColor: 'neutral' },
  ]

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-3xl bg-background-secondary-default p-6 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -top-28 -end-28 size-80 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-caption-1-semibold tracking-wide text-text-tertiary">
              {formatFull(today)} · {formatLong(today).split(' ')[1]}
            </p>
            <h1 className="mt-2 text-display-4-semibold text-text-primary sm:text-display-3-semibold">
              {greeting()}，{headline}
            </h1>
            <p className="mt-2 max-w-xl text-body-regular text-text-secondary">
              每天读一两节，建立对技术栈的基本认知；用 AI 写代码时，知道该说什么、该检查什么。
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                variant={record ? 'secondary' : 'primary'}
                leadingIcon={record ? RiEditLine : RiCalendarCheckLine}
                onClick={() => setCheckInOpen(true)}
              >
                {record ? '今日已打卡 · 编辑' : '今日打卡'}
              </Button>
              {upNext && (
                <Button
                  variant="ghost"
                  trailingIcon={RiArrowRightLine}
                  onClick={() => navigate('/stack/' + upNext.stack.id + '/' + upNext.chapter.id)}
                >
                  继续读：{upNext.chapter.title}
                </Button>
              )}
            </div>
          </div>
          <Ring value={readToday.length} max={goal} size={136} stroke={12} className="self-start sm:self-center">
            <span className="text-display-4-semibold text-text-primary">
              {readToday.length}
              <span className="text-title-3-medium text-text-tertiary">/{goal}</span>
            </span>
            <span className="text-caption-1-medium text-text-secondary">今日章节</span>
          </Ring>
        </div>
      </section>

      <StatCards columns={4} stats={stats} />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <section className="rounded-3xl bg-background-secondary-default p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-title-3-semibold text-text-primary">继续学习</h2>
              <Link to="/stacks" className="text-body-2-medium text-text-secondary transition-colors hover:text-text-primary">
                全部技术栈
              </Link>
            </div>
            {upNext ? (
              <div className="mt-3 rounded-2xl bg-background-primary-default p-4 shadow-card">
                <div className="flex items-start gap-3">
                  <StackMark stack={upNext.stack} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="text-caption-1-medium text-text-tertiary">
                      {upNext.stack.title} · {upNext.stack.role}
                    </p>
                    <p className="mt-0.5 text-title-2-semibold text-text-primary">{upNext.chapter.title}</p>
                    <p className="mt-1 text-body-regular text-text-secondary">
                      {upNext.chapter.sections.length ? upNext.chapter.sections.map((s) => s.title).join(' · ') : '本章没有小节'}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <Button trailingIcon={RiArrowRightLine} onClick={() => navigate('/stack/' + upNext.stack.id + '/' + upNext.chapter.id)}>
                        开始阅读
                      </Button>
                      <span className="flex items-center gap-1 text-caption-1-regular text-text-tertiary">
                        <RiTimeLine className="size-3.5" aria-hidden />
                        约 {upNext.chapter.minutes} 分钟
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-body-regular text-text-secondary">{stacks.length} 个技术栈都读完了。去「复习」把卡片过一遍吧。</p>
            )}
          </section>

          <section className="rounded-3xl bg-background-secondary-default p-5">
            <h2 className="text-title-3-semibold text-text-primary">学习路线</h2>
            <ol className="mt-3 space-y-2">
              {stages.map((stage) => {
                const items = stage.stacks.map((id) => stackById[id]).filter(Boolean)
                const done = items.reduce((n, s) => n + stackProgress(state, s).done, 0)
                const count = items.reduce((n, s) => n + s.chapters.length, 0)
                const complete = count > 0 && done === count
                return (
                  <li key={stage.id} className="flex gap-3 rounded-2xl bg-background-primary-default p-4 shadow-card">
                    <span
                      className={cx(
                        'flex size-7 shrink-0 items-center justify-center rounded-full text-caption-1-semibold',
                        complete ? 'bg-accent-500 text-white' : 'bg-background-secondary-default text-text-secondary',
                      )}
                    >
                      {complete ? <RiCheckLine className="size-4" aria-hidden /> : stage.id}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-body-semibold text-text-primary">{stage.title}</p>
                        <span className="shrink-0 text-caption-1-medium text-text-tertiary">
                          {done}/{count} 章
                        </span>
                      </div>
                      <p className="mt-0.5 text-body-2-regular text-text-secondary">{stage.desc}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {items.map((s) => (
                          <Link
                            key={s.id}
                            to={'/stack/' + s.id}
                            className="rounded-full bg-background-secondary-default px-2.5 py-1 text-caption-1-medium text-text-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary"
                          >
                            {s.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <section className="rounded-3xl bg-background-secondary-default p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-title-3-semibold text-text-primary">今日计划</h2>
              <span className="text-caption-1-medium text-text-tertiary">
                目标 {goal} 章 · 已读 {readToday.length} 章
              </span>
            </div>
            {plan.length ? (
              <ul className="mt-3 space-y-2">
                {plan.map(({ stack, chapter }) => (
                  <li key={stack.id + '/' + chapter.id}>
                    <Link
                      to={'/stack/' + stack.id + '/' + chapter.id}
                      className="group flex items-center gap-3 rounded-2xl bg-background-primary-default p-3 shadow-card transition-colors outline-none hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                    >
                      <StackMark stack={stack} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body-medium text-text-primary">{chapter.title}</span>
                        <span className="block truncate text-caption-1-regular text-text-tertiary">
                          {stack.title} · 约 {chapter.minutes} 分钟
                        </span>
                      </span>
                      <RiArrowRightSLine
                        className="size-5 shrink-0 text-foreground-icon-tertiary transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-background-primary-default p-4 shadow-card">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-notification-success-background text-notification-success-foreground">
                  <RiCheckLine className="size-4" aria-hidden />
                </span>
                <p className="text-body-regular text-text-secondary">
                  {overall.done === overall.total ? '所有章节都读完了，去「复习」把卡片过一遍。' : '今天的章节目标已经完成。'}
                </p>
              </div>
            )}
          </section>

          <section className="rounded-3xl bg-background-secondary-default p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-title-3-semibold text-text-primary">打卡记录</h2>
              <Link to="/checkin" className="text-body-2-medium text-text-secondary transition-colors hover:text-text-primary">
                查看日历
              </Link>
            </div>
            <div className="mt-4">
              <Heatmap checkins={state.checkins} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-caption-1-regular text-text-tertiary">近 12 周 · 共 {total} 天</span>
              <span className="contributions-grid flex items-center gap-1 text-caption-2-regular text-text-tertiary" data-accent="blue" aria-hidden="true">
                少
                {[1, 2, 3, 4, 5].map((tier) => (
                  <span key={tier} className="contribution-cell size-3 rounded-[3px]" data-tier={tier} data-accent="blue" />
                ))}
                多
              </span>
            </div>
          </section>
        </div>
      </div>

      <CheckInModal isOpen={checkInOpen} onOpenChange={setCheckInOpen} />
    </div>
  )
}
