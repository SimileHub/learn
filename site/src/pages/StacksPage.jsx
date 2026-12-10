import { useMemo, useState } from 'react'
import { Chip } from '@/components/base/badges/chip'
import { ProgressTrack } from '@/components/base/progress/progress'
import { SearchField } from '@/components/base/search-field/search-field'
import { PillTab, PillTabList } from '@/components/base/tabs/pill-tab'
import { cx } from '@/utils/cx'
import { AccentScope } from '@/components/app/AccentScope'
import { StackMark } from '@/components/app/Widgets'
import { stacks } from '@/lib/content'
import { stackProgress } from '@/lib/progress'
import { Link } from '@/lib/router'
import { useStore } from '@/lib/store'

const GROUPS = [
  { id: 'all', label: '全部', match: () => true },
  { id: 'frontend', label: '前端', match: (s) => ['react-vite', 'vue-vite', 'nextjs'].includes(s.id) },
  { id: 'backend', label: '后端', match: (s) => ['node-express', 'python-fastapi', 'go-gin', 'spring-boot'].includes(s.id) },
  { id: 'mobile', label: '移动端', match: (s) => s.id === 'flutter' },
  { id: 'ai', label: 'AI', match: (s) => ['pytorch', 'langchain-rag'].includes(s.id) },
]

export function StacksPage() {
  const state = useStore()
  const [group, setGroup] = useState('all')
  const [query, setQuery] = useState('')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const match = GROUPS.find((g) => g.id === group).match
    return stacks.filter((s) => match(s) && (!q || [s.title, s.subtitle, s.role, s.tags.join(' ')].join(' ').toLowerCase().includes(q)))
  }, [group, query])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PillTabList>
          {GROUPS.map((g) => (
            <PillTab key={g.id} isSelected={group === g.id} onSelect={() => setGroup(g.id)}>
              {g.label}
            </PillTab>
          ))}
        </PillTabList>
        <SearchField
          aria-label="筛选技术栈"
          placeholder="筛选技术栈…"
          size="small"
          value={query}
          onChange={setQuery}
          className="w-full sm:w-64"
        />
      </div>

      {visible.length === 0 ? (
        <div className="rounded-3xl bg-background-secondary-default p-8 text-center">
          <p className="text-body-medium text-text-primary">没有匹配的技术栈</p>
          <p className="mt-1 text-body-regular text-text-tertiary">换个关键词，或者切回「全部」。</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((stack) => {
            const progress = stackProgress(state, stack)
            const finished = progress.done === progress.total
            return (
              <Link
                key={stack.id}
                to={'/stack/' + stack.id}
                className="group flex flex-col rounded-3xl bg-background-secondary-default p-5 transition-all duration-200 outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <div className="flex items-start gap-3">
                  <StackMark stack={stack} size="lg" />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-title-3-semibold text-text-primary">{stack.title}</h2>
                    <p className="truncate text-body-2-regular text-text-secondary">{stack.subtitle}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Chip variant="caption" color="blue">
                    {stack.role}
                  </Chip>
                  {stack.tags.map((tag) => (
                    <Chip key={tag} variant="caption" color="soft">
                      {tag}
                    </Chip>
                  ))}
                </div>
                <p className="mt-3 line-clamp-2 text-body-regular text-text-secondary">{stack.oneLiner || stack.lead}</p>
                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between gap-2 text-caption-1-medium text-text-tertiary">
                    <span>
                      {stack.chapters.length} 章 · 约 {stack.minutes} 分钟
                    </span>
                    <span className={cx(finished && 'text-status-lime-text')}>
                      {finished ? '已读完' : progress.done ? '进行中 ' + progress.done + '/' + progress.total : '未开始'}
                    </span>
                  </div>
                  <AccentScope accent={stack.accent} className="mt-2">
                    <ProgressTrack percentage={progress.pct} size="sm" />
                  </AccentScope>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
