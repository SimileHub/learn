import { useEffect, useRef, useState, type ComponentType, type ReactNode, type SVGProps } from 'react'
import {
  RiCalendarCheckLine,
  RiCheckboxCircleFill,
  RiCompass3Line,
  RiFireLine,
  RiHome5Line,
  RiSearchLine,
  RiSettings3Line,
} from '@remixicon/react'
import { Counter } from '@/components/base/badges/counter'
import { Kbd } from '@/components/base/kbd/kbd'
import { ThemeToggle } from '@/components/application/theme/theme-toggle'
import { streakOf, useStudy, useToday } from '@/lib/study'
import { cx } from '@/utils/cx'
import { CategoryBadge } from './CategoryBadge'

export interface NavGroup {
  id: string
  title: string
  count: number
  /** 该分类下所有笔记的 key（`分类/slug`），用来数已读 */
  keys?: string[]
  /** 该分类下的文章（按展示顺序），侧栏展开时渲染 */
  notes?: { slug: string; title: string }[]
  /** 侧栏里的编号（01、02…） */
  index?: number
  accent?: string
}

interface NotesSidebarProps {
  base: string
  groups: NavGroup[]
  activeCategory?: string
  /** 当前文章 slug，展开的分类里高亮这一篇 */
  activeSlug?: string
  activePage?: 'home' | 'checkin' | 'guide' | 'settings' | 'search'
  onNavigate?: () => void
}

const ROW =
  'rounded-2lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring'

const SELECTED = 'bg-background-tertiary-default text-text-primary'
const IDLE = 'text-text-secondary hover:bg-background-secondary-hover'

export function SearchShortcut() {
  const [label, setLabel] = useState('Ctrl K')
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setLabel('⌘K')
  }, [])
  return <Kbd>{label}</Kbd>
}

type IconComponent = ComponentType<{
  className?: string
  'aria-hidden'?: boolean | 'true' | 'false'
}>

function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4 5.5C4 4.67 4.67 4 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5V5.5Z" fill="currentColor" />
      <path
        d="M20 5.5c0-.83-.67-1.5-1.5-1.5H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5V5.5Z"
        fill="currentColor"
        opacity=".65"
      />
    </svg>
  )
}

function NavRow({
  href,
  icon: Icon,
  label,
  selected,
  trailing,
  onNavigate,
}: {
  href: string
  icon: IconComponent
  label: string
  selected: boolean
  trailing?: ReactNode
  onNavigate?: () => void
}) {
  return (
    <a
      href={href}
      onClick={onNavigate}
      aria-current={selected ? 'page' : undefined}
      className={cx('flex w-full items-center justify-between overflow-hidden p-2', ROW, selected ? SELECTED : IDLE)}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon
          className={cx('size-5 shrink-0', selected ? 'text-accent-500' : 'text-foreground-icon-secondary')}
          aria-hidden
        />
        <span className="truncate text-body-medium">{label}</span>
      </span>
      {trailing}
    </a>
  )
}

/** 分类行：编号徽章 + 名称 + 已读/总数。 */
function CategoryRow({
  group,
  base,
  selected,
  read,
  onNavigate,
}: {
  group: NavGroup
  base: string
  selected: boolean
  read: number
  onNavigate?: () => void
}) {
  return (
    <a
      href={`${base}/notes/${group.id}/`}
      onClick={onNavigate}
      aria-current={selected ? 'true' : undefined}
      className={cx('flex w-full items-center justify-between gap-2 overflow-hidden p-2', ROW, selected ? SELECTED : IDLE)}
    >
      <span className="flex min-w-0 items-center gap-2">
        <CategoryBadge index={group.index ?? 0} accent={group.accent} />
        <span className="truncate text-body-medium">{group.title}</span>
      </span>
      <span
        className="shrink-0 text-caption-1-medium text-text-secondary tabular-nums"
        title={`已读 ${read} / ${group.count}`}
      >
        {read}
        <span className="text-text-tertiary">/{group.count}</span>
      </span>
    </a>
  )
}

/**
 * 主导航：固定页面（首页 / 每日打卡）+ 分类列表。
 * 分类行右侧是「已读 / 总数」，数字来自浏览器本地记录，所以整块需要水合。
 */
export function NotesSidebar({
  base,
  groups,
  activeCategory,
  activeSlug,
  activePage,
  onNavigate,
}: NotesSidebarProps) {
  const total = groups.reduce((sum, group) => sum + group.count, 0)
  const scrollRef = useRef<HTMLDivElement>(null)
  const state = useStudy()
  const today = useToday()
  const streak = today ? streakOf(state, today) : 0
  const checked = today ? Boolean(state.checkins[today]) : false
  const readTotal = groups.reduce(
    (sum, group) => sum + (group.keys ?? []).filter((key) => state.read[key]).length,
    0,
  )
  const readPercent = total > 0 ? Math.round((readTotal / total) * 100) : 0

  // 打开文章时，侧栏把当前这篇滚到可视区中间（分类文章多时不至于停在列表顶部）。
  useEffect(() => {
    const container = scrollRef.current
    if (!container || !activeSlug) return
    const current = container.querySelector<HTMLElement>('li a[aria-current="page"]')
    if (!current) return
    const containerBox = container.getBoundingClientRect()
    const currentBox = current.getBoundingClientRect()
    const top =
      container.scrollTop + (currentBox.top - containerBox.top) - container.clientHeight / 2 + currentBox.height / 2
    container.scrollTop = Math.max(0, top)
  }, [activeSlug, activeCategory])

  return (
    <nav
      aria-label="主导航"
      className="flex h-full min-h-0 flex-col rounded-3xl bg-background-secondary-default p-1.5 shadow-sidebar"
    >
      <div className="flex min-h-0 flex-1 flex-col px-2 pt-2">
        <a href={`${base}/`} onClick={onNavigate} className={cx('flex items-center gap-2.5 p-2', ROW)}>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-b from-accent-500 to-accent-600 text-white shadow-xs">
            <Logo className="size-6" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-title-3-semibold text-text-primary">Learn</span>
            <span className="block truncate text-caption-2-regular text-text-tertiary">学习笔记</span>
          </span>
        </a>

        <a
          href={`${base}/search/`}
          onClick={onNavigate}
          aria-current={activePage === 'search' ? 'page' : undefined}
          className={cx(
            'mt-2 flex h-9 w-full items-center gap-2 rounded-full bg-background-tertiary-default px-3 text-body-regular text-text-tertiary',
            'hover:bg-background-tertiary-hover',
            ROW,
          )}
        >
          <RiSearchLine className="size-4 shrink-0" aria-hidden />
          <span className="flex-1 text-start">搜索</span>
          <SearchShortcut />
        </a>

        <div ref={scrollRef} className="relative mt-2 min-h-0 flex-1 overflow-y-auto px-px pt-1 pb-2">
          <p className="mt-2 px-2 text-caption-1-semibold text-text-tertiary">导航</p>
          <div className="mt-1.5 flex flex-col gap-2">
            <NavRow
              href={`${base}/`}
              icon={RiHome5Line}
              label="首页"
              selected={activePage === 'home' && !activeCategory}
              onNavigate={onNavigate}
            />
            <NavRow
              href={`${base}/checkin/`}
              icon={RiCalendarCheckLine}
              label="每日打卡"
              selected={activePage === 'checkin'}
              onNavigate={onNavigate}
              trailing={
                streak > 0 ? <Counter color={activePage === 'checkin' ? 'primary' : 'neutral'}>{streak}</Counter> : undefined
              }
            />
            <NavRow
              href={`${base}/guide/`}
              icon={RiCompass3Line}
              label="指南"
              selected={activePage === 'guide'}
              onNavigate={onNavigate}
            />
            <NavRow
              href={`${base}/settings/`}
              icon={RiSettings3Line}
              label="设置"
              selected={activePage === 'settings'}
              onNavigate={onNavigate}
            />
          </div>

          <div className="mt-4 flex items-center justify-between px-2">
            <p className="text-caption-1-semibold text-text-tertiary">分类</p>
            <span className="text-caption-2-regular text-text-tertiary tabular-nums">
              已读 {readTotal}/{total}
            </span>
          </div>
          <div
            className="mx-2 mt-2 h-1 overflow-hidden rounded-full bg-background-tertiary-default"
            role="progressbar"
            aria-label="全部笔记已读进度"
            aria-valuenow={readPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-accent-500 transition-[width] duration-300"
              style={{ width: `${readPercent}%` }}
            />
          </div>
          <div className="mt-1 flex flex-col gap-0.5">
            {groups.map((group, index) => {
              const selected = group.id === activeCategory
              const items = selected ? (group.notes ?? []) : []
              return (
                <div key={group.id}>
                  <CategoryRow
                    group={{ ...group, index: group.index ?? index + 1 }}
                    base={base}
                    selected={selected}
                    read={(group.keys ?? []).filter((key) => state.read[key]).length}
                    onNavigate={onNavigate}
                  />
                  {items.length > 0 && (
                    <ul className="mt-0.5 mb-1 flex flex-col gap-0.5" aria-label={`${group.title} 的文章`}>
                      {items.map((note) => {
                        const current = note.slug === activeSlug
                        const read = Boolean(state.read[`${group.id}/${note.slug}`])
                        return (
                          <li key={note.slug}>
                            <a
                              href={`${base}/notes/${group.id}/${note.slug}/`}
                              onClick={onNavigate}
                              aria-current={current ? 'page' : undefined}
                              className={cx(
                                'flex w-full items-center gap-2 py-[5px] pe-2 ps-11 text-body-2-medium',
                                ROW,
                                current
                                  ? 'bg-background-tertiary-default text-text-primary'
                                  : 'text-text-secondary hover:bg-background-secondary-hover',
                              )}
                            >
                              <span className="min-w-0 flex-1 truncate">{note.title}</span>
                              {read ? (
                                <RiCheckboxCircleFill
                                  className="size-4 shrink-0 text-accent-500"
                                  aria-label="已读"
                                />
                              ) : (
                                <span
                                  className="size-4 shrink-0 rounded-full border border-foreground-icon-tertiary"
                                  aria-hidden="true"
                                />
                              )}
                            </a>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 border-t border-separator-border py-2">
          <a
            href={`${base}/checkin/`}
            className={cx(
              'flex items-center gap-2 rounded-2lg px-2 py-1 text-caption-1-medium transition-colors hover:bg-background-secondary-hover',
              streak > 0 ? 'text-text-secondary' : 'text-text-tertiary',
            )}
          >
            <RiFireLine className={cx('size-4', streak > 0 ? 'text-accent-500' : 'text-foreground-icon-secondary')} aria-hidden />
            {streak > 0 ? `连续 ${streak} 天` : checked ? '今日已打卡' : '今日未打卡'}
          </a>
          <ThemeToggle collapsed size="small" />
        </div>
      </div>
    </nav>
  )
}
