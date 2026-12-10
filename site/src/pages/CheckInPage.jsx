import { useState } from 'react'
import { RiArrowLeftSLine, RiArrowRightSLine, RiCalendarCheckLine, RiDeleteBinLine, RiEditLine, RiTrophyLine } from '@remixicon/react'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { AlertDialog } from '@/components/base/modal/modal'
import { toast } from '@/components/base/toast/toast'
import { cx } from '@/utils/cx'
import { CheckInModal } from '@/components/app/CheckInModal'
import { MonthCalendar } from '@/components/app/Widgets'
import { stackById } from '@/lib/content'
import { currentStreak, formatFull, formatLong, longestStreak, monthTitle, parseKey, todayKey } from '@/lib/date'
import { actions, useStore } from '@/lib/store'

const MILESTONES = [3, 7, 14, 21, 30, 60, 100]

function chapterLabel(item) {
  const stack = stackById[item.stackId]
  const chapter = stack?.chapters.find((c) => c.id === item.chapterId)
  return stack ? stack.title + (chapter ? ' · ' + chapter.title : '') : ''
}

export function CheckInPage() {
  const state = useStore()
  const today = todayKey()
  const now = parseKey(today)
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() })
  const [selected, setSelected] = useState(today)
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const record = state.checkins[selected]
  const keys = Object.keys(state.checkins)
  const streak = currentStreak(state.checkins)
  const longest = longestStreak(state.checkins)
  const monthCount = keys.filter((k) => {
    const d = parseKey(k)
    return d.getFullYear() === cursor.year && d.getMonth() === cursor.month
  }).length
  const history = keys.sort().reverse().slice(0, 10)
  const atCurrentMonth = cursor.year === now.getFullYear() && cursor.month === now.getMonth()

  function shift(n) {
    const d = new Date(cursor.year, cursor.month + n, 1)
    setCursor({ year: d.getFullYear(), month: d.getMonth() })
  }

  function remove() {
    actions.removeCheckIn(selected)
    toast.success('已删除这一天的打卡记录')
  }

  const tiles = [
    { label: '连续打卡', value: streak },
    { label: '最长连续', value: longest },
    { label: '累计打卡', value: keys.length },
    { label: '本月打卡', value: monthCount },
  ]

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="rounded-3xl bg-background-secondary-default p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-title-2-semibold text-text-primary">{monthTitle(cursor.year, cursor.month)}</h2>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="small" iconOnly leadingIcon={RiArrowLeftSLine} aria-label="上个月" onClick={() => shift(-1)} />
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiArrowRightSLine}
                aria-label="下个月"
                disabled={atCurrentMonth}
                onClick={() => shift(1)}
              />
            </div>
          </div>
          <div className="mt-4">
            <MonthCalendar
              year={cursor.year}
              month={cursor.month}
              checkins={state.checkins}
              selected={selected}
              onSelect={setSelected}
              today={today}
            />
          </div>
          <p className="mt-3 text-caption-1-regular text-text-tertiary">本月打卡 {monthCount} 天 · 点日期查看详情，漏掉的日子可以补卡。</p>
        </section>

        <div className="space-y-4 lg:col-span-5">
          <section className="rounded-3xl bg-background-secondary-default p-5">
            <p className="text-caption-1-medium text-text-tertiary">{formatFull(selected)} · {formatLong(selected).split(' ')[1]}</p>
            {record ? (
              <>
                <p className="mt-1 text-title-2-semibold text-text-primary">已打卡 · {record.minutes} 分钟</p>
                {record.note && <p className="prose-sm mt-2 text-text-secondary">{record.note}</p>}
                {record.items?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {record.items.map((item) => (
                      <Chip key={item.stackId + '/' + item.chapterId} variant="subtle" color="blue">
                        {chapterLabel(item)}
                      </Chip>
                    ))}
                  </div>
                )}
                <div className="mt-4 flex items-center gap-2">
                  <Button variant="secondary" size="small" leadingIcon={RiEditLine} onClick={() => setModalOpen(true)}>
                    编辑
                  </Button>
                  <Button variant="ghost" size="small" leadingIcon={RiDeleteBinLine} onClick={() => setConfirmOpen(true)}>
                    删除
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-1 text-title-2-semibold text-text-primary">{selected === today ? '今天还没打卡' : '这一天没有打卡'}</p>
                <p className="mt-1 text-body-regular text-text-secondary">
                  {selected === today ? '读了一节？记一笔，连续天数会接着算。' : '可以补卡，补上之后连续天数会重新计算。'}
                </p>
                <Button className="mt-4" leadingIcon={RiCalendarCheckLine} onClick={() => setModalOpen(true)}>
                  {selected === today ? '今日打卡' : '补打卡'}
                </Button>
              </>
            )}
          </section>

          <section className="rounded-3xl bg-background-secondary-default p-5">
            <dl className="grid grid-cols-2 gap-2">
              {tiles.map((tile) => (
                <div key={tile.label} className="rounded-2xl bg-background-primary-default p-3 shadow-card">
                  <dt className="text-caption-1-medium text-text-tertiary">{tile.label}</dt>
                  <dd className="mt-1 text-title-1-semibold text-text-primary">
                    {tile.value}
                    <span className="ms-1 text-caption-1-regular text-text-tertiary">天</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-4">
              <p className="flex items-center gap-1.5 text-caption-1-semibold text-text-tertiary">
                <RiTrophyLine className="size-4" aria-hidden />
                连续打卡里程碑
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MILESTONES.map((n) => {
                  const reached = longest >= n
                  return (
                    <span
                      key={n}
                      className={cx(
                        'rounded-full px-2.5 py-1 text-caption-1-medium',
                        reached ? 'bg-status-lime-background text-status-lime-text' : 'bg-background-primary-default text-text-tertiary',
                      )}
                    >
                      {n} 天
                    </span>
                  )
                })}
              </div>
            </div>
          </section>
        </div>
      </div>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">最近记录</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-body-regular text-text-secondary">还没有打卡记录。今天读一节，然后打个卡吧。</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {history.map((key) => {
              const item = state.checkins[key]
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => {
                      const d = parseKey(key)
                      setCursor({ year: d.getFullYear(), month: d.getMonth() })
                      setSelected(key)
                    }}
                    className="flex w-full flex-col gap-1.5 rounded-2xl bg-background-primary-default p-3.5 text-start shadow-card transition-colors outline-none hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <span className="flex w-full items-center justify-between gap-3">
                      <span className="text-body-medium text-text-primary">{formatLong(key)}</span>
                      <span className="text-caption-1-medium text-text-tertiary">{item.minutes} 分钟</span>
                    </span>
                    {item.note && <span className="text-body-regular text-text-secondary">{item.note}</span>}
                    {item.items?.length > 0 && (
                      <span className="flex flex-wrap gap-1.5">
                        {item.items.map((entry) => (
                          <Chip key={entry.stackId + '/' + entry.chapterId} variant="caption" color="soft">
                            {chapterLabel(entry)}
                          </Chip>
                        ))}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <CheckInModal isOpen={modalOpen} onOpenChange={setModalOpen} dateKey={selected} />
      <AlertDialog
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="删除这一天的打卡记录？"
        description="删除后连续天数会重新计算，这个操作无法撤销。"
        confirmLabel="删除"
        cancelLabel="取消"
        onConfirm={remove}
      />
    </div>
  )
}
