import { useMemo, useState } from 'react'
import {
  RiBookOpenLine,
  RiCalendarCheckLine,
  RiCodeSSlashLine,
  RiCompass3Line,
  RiFlashlightLine,
  RiHome5Line,
  RiSettings3Line,
  RiStackLine,
  RiTaskLine,
} from '@remixicon/react'
import { CommandPalette, CommandPaletteItem, CommandPaletteSection } from '@/components/base/command-palette/command-palette'
import { groupResults, search, stacks } from '@/lib/content'
import { nextChapter } from '@/lib/progress'
import { navigate } from '@/lib/router'
import { getState } from '@/lib/store'

const ICONS = { stack: RiStackLine, chapter: RiBookOpenLine, term: RiCodeSSlashLine, task: RiTaskLine }

function quickLinks() {
  const upNext = nextChapter(getState())
  const links = [
    { id: 'go:today', title: '今日', sub: '打卡与学习计划', to: '/', icon: RiHome5Line },
    { id: 'go:stacks', title: '技术栈', sub: '全部 ' + stacks.length + ' 个技术栈', to: '/stacks', icon: RiStackLine },
    { id: 'go:checkin', title: '打卡', sub: '日历、连续天数与补卡', to: '/checkin', icon: RiCalendarCheckLine },
    { id: 'go:review', title: '复习', sub: '术语与命令卡片', to: '/review', icon: RiFlashlightLine },
    { id: 'go:guide', title: '指南', sub: '怎么读、和 AI 怎么配合', to: '/guide', icon: RiCompass3Line },
    { id: 'go:settings', title: '设置', sub: '外观、目标与数据', to: '/settings', icon: RiSettings3Line },
  ]
  if (upNext) {
    links.unshift({
      id: 'go:next',
      title: '继续读：' + upNext.chapter.title,
      sub: upNext.stack.title,
      to: '/stack/' + upNext.stack.id + '/' + upNext.chapter.id,
      icon: RiBookOpenLine,
    })
  }
  return links
}

export function CommandSearch({ isOpen, onOpenChange }) {
  const [query, setQuery] = useState('')
  const trimmed = query.trim()
  const groups = useMemo(() => (trimmed ? groupResults(search(trimmed)) : []), [trimmed])
  const quick = useMemo(() => (isOpen && !trimmed ? quickLinks() : []), [isOpen, trimmed])

  function act(key) {
    const entry = quick.concat(groups.flatMap((g) => g.items)).find((e) => e.id === key)
    if (entry) navigate(entry.to)
  }

  return (
    <CommandPalette
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      filter={null}
      inputValue={query}
      onInputChange={setQuery}
      onAction={act}
      aria-label="站内搜索"
      placeholder="搜索技术栈、章节、术语、练习…"
      emptyState={'没有找到与「' + trimmed + '」相关的内容'}
    >
      {!trimmed && (
        <CommandPaletteSection title="快速前往">
          {quick.map((item) => (
            <CommandPaletteItem key={item.id} id={item.id} icon={item.icon} description={item.sub} textValue={item.title}>
              {item.title}
            </CommandPaletteItem>
          ))}
        </CommandPaletteSection>
      )}
      {groups.map((group) => (
        <CommandPaletteSection key={group.kind} title={group.title}>
          {group.items.map((item) => (
            <CommandPaletteItem key={item.id} id={item.id} icon={ICONS[item.kind]} description={item.sub} textValue={item.title}>
              {item.title}
            </CommandPaletteItem>
          ))}
        </CommandPaletteSection>
      ))}
    </CommandPalette>
  )
}
