import { cx } from '@/utils/cx'
import { annotate } from '@/lib/glossary'
import { useTerms } from './TermContext'

function InlineCode({ children }) {
  return <code className="prose-code rounded-sm bg-background-tertiary-default px-1 py-0.5 text-text-primary">{children}</code>
}

// A glossary term in the prose. Hovering, focusing or tapping it asks the
// panel on the right to explain it.
function TermMark({ id, children, className }) {
  const ctx = useTerms()
  if (!ctx) return children
  const active = ctx.activeId === id
  return (
    <button
      type="button"
      data-term={id}
      data-active={active ? 'true' : undefined}
      onMouseEnter={() => ctx.setActiveId(id)}
      onFocus={() => ctx.setActiveId(id)}
      onClick={() => ctx.setActiveId(id)}
      className={cx(
        'inline cursor-help rounded-xs p-0 text-start underline decoration-dotted underline-offset-4 transition-colors outline-none',
        'decoration-foreground-icon-quaternary hover:bg-accent-50 hover:text-accent-700 hover:decoration-accent-500',
        'dark:hover:bg-accent-500/15 dark:hover:text-accent-300',
        'focus-visible:ring-2 focus-visible:ring-border-focus-ring',
        active && 'bg-accent-50 text-accent-700 decoration-accent-500 dark:bg-accent-500/15 dark:text-accent-300',
        className,
      )}
    >
      {children}
    </button>
  )
}

// Renders the inline token stream produced by scripts/build-content.mjs.
export function RichText({ tokens }) {
  const ctx = useTerms()
  const list = annotate(tokens, ctx ? ctx.matcher : null)
  if (!Array.isArray(list)) return null
  return list.map((t, i) => {
    if (typeof t === 'string') return t
    if (t.br) return <br key={i} />
    if (t.c !== undefined) {
      return t.t !== undefined ? (
        <TermMark key={i} id={t.t}>
          <InlineCode>{t.c}</InlineCode>
        </TermMark>
      ) : (
        <InlineCode key={i}>{t.c}</InlineCode>
      )
    }
    if (t.t !== undefined) {
      return (
        <TermMark key={i} id={t.t}>
          {t.text}
        </TermMark>
      )
    }
    if (t.b !== undefined) {
      return (
        <strong key={i} className="font-semibold text-text-primary">
          <RichText tokens={t.b} />
        </strong>
      )
    }
    if (t.i !== undefined) {
      return (
        <em key={i}>
          <RichText tokens={t.i} />
        </em>
      )
    }
    return null
  })
}
