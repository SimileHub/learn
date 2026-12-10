import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { stackById } from '@/lib/content'
import { matcherFor } from '@/lib/glossary'

const TermContext = createContext(null)

// One hover target per chapter view: the reader marks terms in the prose and
// the panel on the right explains whichever one is active. The last term stays
// up until another one is hovered or the reader closes it, so a long
// explanation can be read without holding the mouse still.
export function TermProvider({ stackId, children, ...rest }) {
  const [activeId, setActiveId] = useState(null)

  const value = useMemo(() => {
    const stack = stackById[stackId]
    const terms = (stack && stack.glossary) || []
    const byId = new Map(terms.map((t) => [t.id, t]))
    const glossary = stack ? stack.chapters.find((c) => c.kind === 'glossary') : null
    return {
      stackId,
      terms,
      byId,
      matcher: matcherFor(stackId),
      activeId,
      setActiveId,
      active: activeId ? byId.get(activeId) || null : null,
      glossaryId: glossary ? glossary.id : null,
    }
  }, [stackId, activeId])

  useEffect(() => {
    setActiveId(null)
  }, [stackId])

  useEffect(() => {
    if (!activeId) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeId])

  return (
    <TermContext.Provider value={value}>
      <div {...rest}>{children}</div>
    </TermContext.Provider>
  )
}

export function useTerms() {
  return useContext(TermContext)
}
