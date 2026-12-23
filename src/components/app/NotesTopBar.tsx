import { useEffect, useState } from 'react'
import { RiCalendarCheckLine, RiMenuLine, RiSearchLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { Drawer } from '@/components/base/drawer/drawer'
import { downloadStudyBackup, useStorageIssue, useStudy, useToday } from '@/lib/study'
import { cx } from '@/utils/cx'
import { NotesSidebar, SearchShortcut, type NavGroup } from './NotesSidebar'

interface NotesTopBarProps {
  title: string
  sub?: string
  base: string
  groups: NavGroup[]
  activeCategory?: string
  activeSlug?: string
  activePage?: 'home' | 'checkin' | 'guide' | 'settings' | 'search'
}

/** 顶栏：菜单按钮（窄屏）、标题/副标题、今日打卡胶囊、搜索胶囊。 */
export function NotesTopBar({ title, sub, base, groups, activeCategory, activeSlug, activePage }: NotesTopBarProps) {
  const [open, setOpen] = useState(false)
  const state = useStudy()
  const storageIssue = useStorageIssue()
  const today = useToday()
  const checked = today ? Boolean(state.checkins[today]) : false

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (activePage === 'search') {
          const input = document.querySelector<HTMLInputElement>('#search input[type="search"]')
          input?.focus()
          input?.select()
          return
        }
        window.location.href = `${base}/search/`
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [base, activePage])

  const pill = cx(
    'flex h-8 items-center gap-2 rounded-full border border-separator-border bg-background-secondary-default px-3 text-body-2-regular text-text-tertiary',
    'hover:bg-background-secondary-hover',
    'outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring',
  )

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8" data-pagefind-ignore>
        <div className="flex min-w-0 items-center gap-2">
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiMenuLine}
            aria-label="打开导航"
            className="lg:hidden"
            onClick={() => setOpen(true)}
          />
          <div className="min-w-0">
            <p className="truncate text-body-medium text-text-primary">{title}</p>
            {sub && <p className="truncate text-caption-1-regular text-text-tertiary">{sub}</p>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a href={`${base}/checkin/`} className={cx(pill, 'hidden sm:flex', checked && 'text-text-secondary')}>
            <RiCalendarCheckLine className={cx('size-4', checked && 'text-accent-500')} aria-hidden />
            {checked ? '今日已打卡' : '今日未打卡'}
          </a>
          <a href={`${base}/search/`} className={cx(pill, 'hidden sm:flex')}>
            <RiSearchLine className="size-4" aria-hidden />
            搜索
            <SearchShortcut />
          </a>
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiCalendarCheckLine}
            aria-label="每日打卡"
            className="sm:hidden"
            onClick={() => {
              window.location.href = `${base}/checkin/`
            }}
          />
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiSearchLine}
            aria-label="搜索"
            className="sm:hidden"
            onClick={() => {
              window.location.href = `${base}/search/`
            }}
          />
        </div>
      </header>

      {storageIssue && (
        <div role="alert" data-pagefind-ignore className="flex shrink-0 items-center justify-between gap-3 bg-background-secondary-default px-4 py-2 text-body-2-medium text-text-primary sm:px-6 lg:px-8">
          <p>
            {storageIssue === 'unreadable' && '无法读取原有学习记录。'}
            {storageIssue === 'unsaved' && '浏览器未能保存学习记录。'}
            {storageIssue === 'conflict' && '其他页面已更新学习记录，本页已暂停保存。'}
            新改动仅在当前页有效，离开前请导出备份。
          </p>
          <Button size="small" variant="secondary" onClick={downloadStudyBackup}>导出备份</Button>
        </div>
      )}

      <Drawer
        isOpen={open}
        onOpenChange={setOpen}
        placement="start"
        size="sm"
        aria-label="导航菜单"
        className="gap-0 overflow-visible border-0 bg-transparent p-0 shadow-none"
      >
        {({ close }) => (
          <NotesSidebar
            base={base}
            groups={groups}
            activeCategory={activeCategory}
            activeSlug={activeSlug}
            activePage={activePage}
            onNavigate={close}
          />
        )}
      </Drawer>
    </>
  )
}
