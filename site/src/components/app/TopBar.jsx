import { RiMenuLine, RiSearchLine } from '@remixicon/react'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { Kbd } from '@/components/base/kbd/kbd'
import { cx } from '@/utils/cx'
import { stackById, stacks, totalMinutes } from '@/lib/content'
import { currentStreak, formatLong, todayKey } from '@/lib/date'
import { dueCards } from '@/lib/progress'
import { useStore } from '@/lib/store'

function titleFor(route, state) {
  switch (route.name) {
    case 'today':
      return { title: '今日', sub: formatLong(todayKey()) }
    case 'stacks':
      return { title: '技术栈', sub: stacks.length + ' 个技术栈 · 全部读完约 ' + totalMinutes + ' 分钟' }
    case 'stack': {
      const stack = stackById[route.stackId]
      return stack ? { title: stack.title, sub: stack.kicker + ' · ' + stack.role } : { title: '技术栈' }
    }
    case 'checkin':
      return { title: '打卡', sub: '连续 ' + currentStreak(state.checkins) + ' 天' }
    case 'review':
      return { title: '复习', sub: dueCards(state).length + ' 张卡片待复习' }
    case 'guide':
      return { title: '指南', sub: '怎么读，怎么和 AI 配合' }
    case 'settings':
      return { title: '设置', sub: '外观、目标与数据' }
    default:
      return { title: 'Learn' }
  }
}

export function TopBar({ route, onMenu, onSearch }) {
  const state = useStore()
  const { title, sub } = titleFor(route, state)
  const checked = Boolean(state.checkins[todayKey()])

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={RiMenuLine}
          aria-label="打开导航"
          className="lg:hidden"
          onClick={onMenu}
        />
        <div className="min-w-0">
          <p className="truncate text-body-medium text-text-primary">{title}</p>
          {sub && <p className="truncate text-caption-1-regular text-text-tertiary">{sub}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onSearch}
          className={cx(
            'hidden h-8 items-center gap-2 rounded-full bg-background-secondary-default px-3 text-body-2-regular text-text-tertiary sm:flex',
            'hover:bg-background-secondary-hover',
            'rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring',
          )}
        >
          <RiSearchLine className="size-4" aria-hidden />
          搜索
          <Kbd>⌘K</Kbd>
        </button>
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={RiSearchLine}
          aria-label="搜索"
          className="sm:hidden"
          onClick={onSearch}
        />
        <Chip variant="subtle" color={checked ? 'lime' : 'neutral'} className="hidden sm:inline-flex">
          {checked ? '今日已打卡' : '今日未打卡'}
        </Chip>
      </div>
    </header>
  )
}
