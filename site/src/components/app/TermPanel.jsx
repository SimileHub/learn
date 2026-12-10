import { createPortal } from 'react-dom'
import { CloseButton } from '@/components/base/buttons/close-button'
import { Link } from '@/lib/router'
import { useTerms } from '@/components/reader/TermContext'

function TermCard({ term, stackId, glossaryId, onClose }) {
  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-2">
        <p className="text-title-3-semibold break-words text-text-primary">{term.term}</p>
        <span className="-mt-1 -me-1">
          <CloseButton size="xs" aria-label="关闭名词解释" onClick={onClose} />
        </span>
      </div>
      <p className="text-body-medium text-text-primary">{term.brief}</p>
      <p className="text-body-2-regular text-text-secondary">{term.detail}</p>
      {term.note && (
        <div className="rounded-2xl bg-background-primary-default p-3">
          <p className="text-caption-1-semibold text-text-tertiary">常见误区或例子</p>
          <p className="mt-0.5 text-body-2-regular text-text-secondary">{term.note}</p>
        </div>
      )}
      {glossaryId && (
        <Link
          to={'/stack/' + stackId + '/' + glossaryId}
          className="inline-block text-body-2-medium text-accent-600 underline transition-colors hover:text-accent-700 dark:text-accent-300"
        >
          在术语表里查看全部名词
        </Link>
      )}
    </div>
  )
}

// Desktop: the first card of the sticky right rail.
export function TermPanel() {
  const ctx = useTerms()
  if (!ctx) return null
  const { active, setActiveId, stackId, glossaryId } = ctx
  return (
    <section aria-label="名词解释" aria-live="polite" className="rounded-3xl bg-background-secondary-default p-4">
      {active ? (
        <TermCard term={active} stackId={stackId} glossaryId={glossaryId} onClose={() => setActiveId(null)} />
      ) : (
        <div>
          <p className="text-caption-1-semibold text-text-tertiary">名词解释</p>
          <p className="mt-2 text-body-2-regular text-text-secondary">把鼠标停在正文里带虚线的名词上，这里会显示它的详细解释。</p>
        </div>
      )}
    </section>
  )
}

// Phones and tablets: there is no right rail, so the explanation floats at the
// bottom until it is closed.
export function TermSheet() {
  const ctx = useTerms()
  if (!ctx || !ctx.active) return null
  return createPortal(
    <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3 xl:hidden">
      <div className="mx-auto max-h-[45vh] max-w-2xl overflow-y-auto rounded-3xl border border-border-button-default bg-background-primary-default p-4 shadow-xl">
        <TermCard term={ctx.active} stackId={ctx.stackId} glossaryId={ctx.glossaryId} onClose={() => ctx.setActiveId(null)} />
      </div>
    </div>,
    document.body,
  )
}
