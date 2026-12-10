import { stacks } from '@/lib/content'

// Glossary terms live in each booklet's 术语表 appendix and reach the site
// through src/data/content.json (see scripts/build-content.mjs). This module
// turns them into a matcher, so the reader can underline a term in prose and
// explain it on hover.

const cache = new Map()

const escapeRe = (s) => s.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')
const isWordChar = (ch) => /[A-Za-z0-9_]/.test(ch)

export function glossaryOf(stackId) {
  const stack = stacks.find((s) => s.id === stackId)
  return (stack && stack.glossary) || []
}

function build(stackId) {
  const byTerm = new Map()
  for (const t of glossaryOf(stackId)) {
    if (t.highlight && t.term && !byTerm.has(t.term)) byTerm.set(t.term, t)
  }
  // Longest first: at any position the first alternative that matches wins, so
  // 「状态快照」 has to come before 「快照」.
  const names = [...byTerm.keys()].sort((a, b) => b.length - a.length)
  const parts = names.map((name) => {
    // A Latin term must not match inside a longer identifier (useState vs state).
    const head = isWordChar(name[0]) ? '(?<![A-Za-z0-9_])' : ''
    const tail = isWordChar(name[name.length - 1]) ? '(?![A-Za-z0-9_])' : ''
    return head + escapeRe(name) + tail
  })
  return { byTerm, regex: parts.length ? new RegExp(parts.join('|'), 'g') : null }
}

export function matcherFor(stackId) {
  let m = cache.get(stackId)
  if (!m) {
    m = build(stackId)
    cache.set(stackId, m)
  }
  return m
}

// Token arrays come straight from content.json and never change, so annotate
// each one once per matcher and keep the result.
const annotated = new WeakMap()

// Returns the token stream with glossary hits marked as { t: termId, text }.
// A code token that is exactly a term keeps its code rendering ({ c, t }).
export function annotate(tokens, matcher) {
  if (!Array.isArray(tokens)) return tokens
  if (!matcher || !matcher.regex) return tokens
  let hit = annotated.get(tokens)
  if (!hit || hit.matcher !== matcher) {
    hit = { matcher, out: tokens.map((token) => annotateOne(token, matcher)).flat() }
    annotated.set(tokens, hit)
  }
  return hit.out
}

function annotateOne(token, matcher) {
  if (typeof token === 'string') return splitText(token, matcher)
  if (Array.isArray(token)) return annotate(token, matcher)
  if (token && typeof token === 'object') {
    if (token.c !== undefined) {
      const term = matcher.byTerm.get(String(token.c).trim())
      return term ? { ...token, t: term.id } : token
    }
    if (token.b !== undefined) return { ...token, b: annotate(token.b, matcher) }
    if (token.i !== undefined) return { ...token, i: annotate(token.i, matcher) }
  }
  return token
}

function splitText(text, matcher) {
  const out = []
  let last = 0
  matcher.regex.lastIndex = 0
  let m
  while ((m = matcher.regex.exec(text)) !== null) {
    if (m[0].length === 0) {
      matcher.regex.lastIndex++
      continue
    }
    if (m.index > last) out.push(text.slice(last, m.index))
    const term = matcher.byTerm.get(m[0])
    out.push(term ? { t: term.id, text: m[0] } : m[0])
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}
