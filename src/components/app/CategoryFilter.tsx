import { useEffect, useRef, useState } from 'react'
import { RiSearchLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control'
import { useStudy } from '@/lib/study'

type ReadFilter = 'all' | 'unread' | 'read'

// 标题和摘要已在静态页面里，直接从列表读取，避免把同一份笔记再传给 React。
function collectRows() {
  const links = document.querySelectorAll<HTMLAnchorElement>('#category-notes [data-note-key]')
  return Array.from(links, (link) => ({
    link,
    key: link.dataset.noteKey!,
    text: [link.querySelector('.note-title'), link.querySelector('[data-note-summary]')]
      .map((node) => node?.textContent?.trim() ?? '')
      .join(' ')
      .toLowerCase(),
  }))
}

export function CategoryFilter({ total }: { total: number }) {
  const { read } = useStudy()
  const input = useRef<HTMLInputElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)
  const rows = useRef<ReturnType<typeof collectRows> | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ReadFilter>('all')
  const [count, setCount] = useState(total)

  useEffect(() => {
    function applyFilter() {
      rows.current ??= collectRows()
      const term = query.trim().toLowerCase()
      let matches = 0
      for (const { link, key, text } of rows.current) {
        const inGroup = filter === 'all' || Boolean(read[key]) === (filter === 'read')
        const hidden = !inGroup || !text.includes(term)
        if (link.hidden !== hidden) link.hidden = hidden
        if (!hidden) matches++
      }
      setCount(matches)
    }
    // 控件在列表之前，慢速连接下水合时静态列表可能还没接收完。
    if (document.readyState !== 'loading') return applyFilter()
    document.addEventListener('DOMContentLoaded', applyFilter)
    return () => document.removeEventListener('DOMContentLoaded', applyFilter)
  }, [query, filter, read])

  function revealFirstMatch() {
    const bar = toolbar.current
    const list = document.getElementById('category-notes')
    if (bar && list && list.getBoundingClientRect().top < bar.getBoundingClientRect().bottom) {
      list.parentElement?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  function reset() {
    setQuery('')
    setFilter('all')
    input.current?.focus()
  }

  return (
    <>
      <div
        ref={toolbar}
        className="flex flex-col gap-3 rounded-t-3xl border-b border-separator-border bg-background-secondary-default px-4 py-4 sm:sticky sm:top-0 sm:z-10 sm:flex-row sm:items-center sm:justify-between sm:px-6"
        data-pagefind-ignore
      >
        <Input
          ref={input}
          type="search"
          aria-label="筛选标题或摘要"
          placeholder="筛选标题或摘要"
          leadingIcon={RiSearchLine}
          value={query}
          onChange={(value) => {
            revealFirstMatch()
            setQuery(value)
          }}
          className="min-w-0 sm:max-w-sm sm:flex-1"
        />
        <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-row-reverse sm:gap-4">
          <SegmentedControl
            aria-label="阅读状态"
            selectedKeys={[filter]}
            onSelectionChange={(keys) => {
              const next = [...(keys as Set<string>)][0]
              if (next === 'all' || next === 'unread' || next === 'read') {
                revealFirstMatch()
                setFilter(next)
              }
            }}
          >
            <SegmentedControlItem id="all">全部</SegmentedControlItem>
            <SegmentedControlItem id="unread">未读</SegmentedControlItem>
            <SegmentedControlItem id="read">已读</SegmentedControlItem>
          </SegmentedControl>
          <span role="status" className="text-caption-1-regular text-text-secondary tabular-nums">
            {count} 篇
          </span>
        </div>
      </div>
      {count === 0 && (
        <div className="flex flex-col items-center gap-3 px-4 py-10" data-pagefind-ignore>
          <p className="text-body-regular text-text-secondary">
            {query.trim() ? '没有符合条件的笔记' : filter === 'read' ? '这个分类还没有已读笔记' : '这个分类的笔记都读完了'}
          </p>
          <Button variant="secondary" size="small" onClick={reset}>清除筛选</Button>
        </div>
      )}
    </>
  )
}
