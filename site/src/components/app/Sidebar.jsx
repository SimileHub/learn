import {
  RiBookOpenLine,
  RiCalendarCheckLine,
  RiCheckboxCircleFill,
  RiCompass3Line,
  RiFireLine,
  RiFlashlightLine,
  RiHome5Line,
  RiSearchLine,
  RiSettings3Line,
  RiStackLine,
} from '@remixicon/react'
import { Counter } from '@/components/base/badges/counter'
import { Kbd } from '@/components/base/kbd/kbd'
import { ThemeToggle } from '@/components/application/theme/theme-toggle'
import { ScrollFade, useScrollFade } from '@/components/foundations/scroll-fade/scroll-fade'
import { cx } from '@/utils/cx'
import { stacks } from '@/lib/content'
import { currentStreak } from '@/lib/date'
import { dueCards, isRead, stackProgress } from '@/lib/progress'
import { Link } from '@/lib/router'
import { useStore } from '@/lib/store'
import { StackMark } from './Widgets'

const NAV = [
  { name: 'today', to: '/', label: '今日', icon: RiHome5Line },
  { name: 'stacks', to: '/stacks', label: '技术栈', icon: RiStackLine },
  { name: 'checkin', to: '/checkin', label: '打卡', icon: RiCalendarCheckLine },
  { name: 'review', to: '/review', label: '复习', icon: RiFlashlightLine },
  { name: 'guide', to: '/guide', label: '指南', icon: RiCompass3Line },
  { name: 'settings', to: '/settings', label: '设置', icon: RiSettings3Line },
]

const ROW = 'rounded-2lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring'

function Logo(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4 5.5C4 4.67 4.67 4 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5V5.5Z" fill="currentColor" />
      <path d="M20 5.5c0-.83-.67-1.5-1.5-1.5H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5V5.5Z" fill="currentColor" opacity=".65" />
    </svg>
  )
}

function NavRow({ to, icon: Icon, label, selected, badge, onNavigate }) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={selected ? 'page' : undefined}
      className={cx(
        'flex w-full items-center justify-between overflow-hidden p-2',
        ROW,
        selected
          ? 'bg-linear-to-b from-accent-500 to-accent-600 text-white shadow-nav-selected'
          : 'text-text-secondary hover:bg-background-secondary-hover',
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon className={cx('size-5 shrink-0', selected ? 'text-white' : 'text-foreground-icon-secondary')} aria-hidden />
        <span className="truncate text-body-medium">{label}</span>
      </span>
      {badge != null && <Counter color={selected ? 'primary' : 'neutral'}>{badge}</Counter>}
    </Link>
  )
}

function StackRow({ stack, state, route, active, onNavigate }) {
  const progress = stackProgress(state, stack)
  return (
    <div>
      <Link
        to={'/stack/' + stack.id}
        onClick={onNavigate}
        aria-current={active && !route.chapterId ? 'page' : undefined}
        className={cx(
          'flex w-full items-center gap-2 py-[5px] pe-2 ps-2',
          ROW,
          active ? 'bg-background-secondary-hover text-text-primary' : 'text-text-secondary hover:bg-background-secondary-hover',
        )}
      >
        <StackMark stack={stack} size="sm" />
        <span className="min-w-0 flex-1 truncate text-body-medium">{stack.title}</span>
        <span className="shrink-0 text-caption-1-medium text-text-tertiary">
          {progress.done}/{progress.total}
        </span>
      </Link>
      {active && (
        <ul className="mt-0.5 mb-1 flex flex-col gap-0.5">
          {stack.chapters.map((chapter) => {
            const read = isRead(state, stack.id, chapter.id)
            const current = route.chapterId === chapter.id
            return (
              <li key={chapter.id}>
                <Link
                  to={'/stack/' + stack.id + '/' + chapter.id}
                  onClick={onNavigate}
                  aria-current={current ? 'page' : undefined}
                  className={cx(
                    'flex w-full items-center gap-2 py-[5px] pe-2 ps-11 text-body-2-medium',
                    ROW,
                    current ? 'bg-background-secondary-hover text-text-primary' : 'text-text-secondary hover:bg-background-secondary-hover',
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{chapter.title}</span>
                  {read ? (
                    <RiCheckboxCircleFill className="size-4 shrink-0 text-accent-500" aria-label="已读" />
                  ) : (
                    <span className="size-4 shrink-0 rounded-full border border-border-button-default" aria-hidden="true" />
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

// BoardUI's own sidebar is a Next.js template, so this follows its published
// recipe (floating panel, gradient selected row, nested rows) instead.
export function Sidebar({ route, onNavigate, onSearch }) {
  const state = useStore()
  const fade = useScrollFade()
  const streak = currentStreak(state.checkins)
  const due = dueCards(state).length
  const activeId = route.name === 'stack' ? route.stackId : null

  return (
    <nav
      aria-label="主导航"
      className="flex h-full min-h-0 flex-col rounded-3xl border border-border-button-white bg-background-secondary-default p-[5px] shadow-sidebar"
    >
      <div className="flex min-h-0 flex-1 flex-col px-2 pt-2">
        <Link to="/" onClick={onNavigate} className={cx('flex items-center gap-2.5 p-2', ROW)}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-2lg bg-linear-to-b from-accent-500 to-accent-600 text-white shadow-xs">
            <Logo className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-title-3-semibold text-text-primary">Learn</span>
            <span className="block truncate text-caption-2-regular text-text-tertiary">技术栈学习册</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={onSearch}
          className={cx(
            'mt-2 flex h-9 w-full items-center gap-2 rounded-full bg-background-tertiary-default px-3 text-body-regular text-text-tertiary',
            'hover:bg-background-tertiary-hover',
            ROW,
          )}
        >
          <RiSearchLine className="size-4 shrink-0" aria-hidden />
          <span className="flex-1 text-start">搜索</span>
          <Kbd>⌘K</Kbd>
        </button>

        <div className="relative mt-2 min-h-0 flex-1">
          <div onScroll={fade.onScroll} className="no-scrollbar h-full overflow-y-auto px-px pt-1 pb-2">
            <div className="flex flex-col gap-1">
              {NAV.map((item) => (
                <NavRow
                  key={item.name}
                  to={item.to}
                  icon={item.icon}
                  label={item.label}
                  selected={route.name === item.name}
                  badge={item.name === 'review' && due > 0 ? due : undefined}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
            <p className="mt-4 px-2 text-caption-1-semibold text-text-tertiary">技术栈</p>
            <div className="mt-1 flex flex-col gap-0.5">
              {stacks.map((stack) => (
                <StackRow
                  key={stack.id}
                  stack={stack}
                  state={state}
                  route={route}
                  active={stack.id === activeId}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
          <ScrollFade progress={fade.progress} surfaceClassName="from-background-secondary-default" />
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 border-t border-separator-border py-2">
          <span className="flex items-center gap-2 px-2 text-caption-1-medium text-text-secondary">
            <RiFireLine className="size-4 text-status-orange-text" aria-hidden />
            连续 {streak} 天
          </span>
          <ThemeToggle collapsed size="small" />
        </div>
      </div>
    </nav>
  )
}
