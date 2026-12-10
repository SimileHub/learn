import { useSyncExternalStore } from 'react'

// Tiny hash router: the site is a static bundle, so deep links must survive
// being opened from a file:// URL or any sub-path.
const listeners = new Set()

function onHashChange() {
  listeners.forEach((fn) => fn())
}
window.addEventListener('hashchange', onHashChange)

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function getSnapshot() {
  return window.location.hash.slice(1) || '/'
}

export function useRoute() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function navigate(to) {
  if (getSnapshot() === to) return
  window.location.hash = to
}

export function Link({ to, children, ...rest }) {
  return (
    <a href={'#' + to} {...rest}>
      {children}
    </a>
  )
}

export function matchRoute(path) {
  const [first, second, third] = path.split('?')[0].split('/').filter(Boolean)
  if (!first) return { name: 'today' }
  if (first === 'stacks') return { name: 'stacks' }
  if (first === 'stack') return { name: 'stack', stackId: second, chapterId: third || null }
  if (['checkin', 'review', 'guide', 'settings'].includes(first)) return { name: first }
  return { name: 'today' }
}
