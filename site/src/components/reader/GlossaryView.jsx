import { useMemo, useState } from 'react'
import { SearchField } from '@/components/base/search-field/search-field'
import { Blocks } from './Blocks'

// The 术语表 appendix as cards: a four-column table reads badly on a phone.
export function GlossaryView({ stack, chapter }) {
  const [query, setQuery] = useState('')
  const terms = stack.glossary || []
  const prose = useMemo(
    () => [...chapter.blocks, ...chapter.sections.flatMap((s) => s.blocks)].filter((b) => b.type !== 'table'),
    [chapter],
  )
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return terms
    return terms.filter((t) => (t.term + ' ' + t.brief + ' ' + t.detail + ' ' + t.note).toLowerCase().includes(q))
  }, [terms, query])

  return (
    <div className="space-y-5">
      {prose.length > 0 && <Blocks blocks={prose} />}
      <div className="flex flex-wrap items-center gap-3">
        <SearchField aria-label="筛选术语" placeholder="筛选术语…" value={query} onChange={setQuery} className="w-full sm:max-w-xs" />
        <span className="text-caption-1-medium text-text-tertiary">
          {filtered.length} / {terms.length} 个名词
        </span>
      </div>
      {filtered.length === 0 ? (
        <p className="text-body-regular text-text-secondary">没有匹配的名词，换个关键词试试。</p>
      ) : (
        <dl className="grid gap-3 sm:grid-cols-2">
          {filtered.map((t) => (
            <div key={t.id} className="rounded-3xl bg-background-secondary-default p-4">
              <dt className="text-title-3-semibold break-words text-text-primary">{t.term}</dt>
              <dd className="mt-1.5 space-y-1.5">
                <p className="text-body-medium text-text-primary">{t.brief}</p>
                <p className="text-body-2-regular text-text-secondary">{t.detail}</p>
                {t.note && <p className="text-caption-1-regular text-text-tertiary">常见误区或例子：{t.note}</p>}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
