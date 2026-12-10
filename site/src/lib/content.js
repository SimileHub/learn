import raw from '@/data/content.json'

export const stages = raw.stages
export const stacks = raw.stacks
export const generatedAt = raw.generatedAt
export const stackById = Object.fromEntries(stacks.map((s) => [s.id, s]))
export const totalChapters = stacks.reduce((n, s) => n + s.chapters.length, 0)
export const totalMinutes = stacks.reduce((n, s) => n + s.minutes, 0)
export const allCards = stacks.flatMap((s) => s.cards.map((c) => ({ ...c, stackId: s.id, stackTitle: s.title })))
export const allTasks = stacks.flatMap((s) => s.tasks.map((t) => ({ ...t, stackId: s.id, stackTitle: s.title })))

export function plain(tokens) {
  if (typeof tokens === 'string') return tokens
  if (Array.isArray(tokens)) return tokens.map(plain).join('')
  if (tokens && typeof tokens === 'object') {
    if (tokens.br) return ' '
    if (tokens.c !== undefined) return tokens.c
    if (tokens.b !== undefined) return plain(tokens.b)
    if (tokens.i !== undefined) return plain(tokens.i)
  }
  return ''
}

// Which task ids belong to which exercise list inside a chapter, so the reader
// can render each exercise as a checkbox.
export function taskIdsByBlock(stack, chapter) {
  const tasks = stack.tasks.filter((t) => t.chapter === chapter.id)
  const map = new Map()
  let n = 0
  const visit = (blocks) => {
    for (const block of blocks) {
      if (block.type !== 'callout') continue
      if (block.kind !== 'practice') {
        visit(block.blocks)
        continue
      }
      for (const inner of block.blocks) {
        if (inner.type === 'list') map.set(inner, inner.items.map((item) => (plain(item).trim() ? tasks[n++]?.id : undefined)))
        else if (inner.type === 'p' && plain(inner.text).trim()) map.set(inner, [tasks[n++]?.id])
      }
    }
  }
  visit(chapter.blocks)
  for (const section of chapter.sections) visit(section.blocks)
  return map
}

export function chapterBlocks(chapter) {
  return [...chapter.blocks, ...chapter.sections.flatMap((s) => s.blocks)]
}

function blockText(block) {
  switch (block.type) {
    case 'p':
    case 'lead':
      return plain(block.text)
    case 'list':
      return block.items.map(plain).join(' ')
    case 'flow':
      return block.steps.map(plain).join(' ')
    case 'callout':
      return block.title + ' ' + block.blocks.map(blockText).join(' ')
    case 'table':
      return block.rows.flat().map((cell) => (cell && cell.blocks ? '' : plain(cell))).join(' ')
    case 'code':
      return block.file + ' ' + block.caption
    default:
      return ''
  }
}

const KIND_TITLES = { stack: '技术栈', chapter: '章节', term: '术语与命令', task: '练习' }

let index = null

function buildIndex() {
  const entries = []
  for (const stack of stacks) {
    entries.push({
      id: 'stack:' + stack.id,
      kind: 'stack',
      title: stack.title,
      sub: stack.role + ' · ' + stack.subtitle,
      hay: [stack.title, stack.subtitle, stack.role, stack.demo, stack.lead, stack.oneLiner, stack.tags.join(' ')].join(' ').toLowerCase(),
      to: '/stack/' + stack.id,
    })
    for (const chapter of stack.chapters) {
      entries.push({
        id: 'chapter:' + stack.id + '/' + chapter.id,
        kind: 'chapter',
        title: stack.title + ' · ' + chapter.title,
        sub: chapter.sections.slice(0, 3).map((s) => s.title).join(' · '),
        hay: (stack.title + ' ' + chapter.title + ' ' + chapterBlocks(chapter).map(blockText).join(' ')).toLowerCase(),
        to: '/stack/' + stack.id + '/' + chapter.id,
      })
    }
    for (const card of stack.cards) {
      entries.push({
        id: 'term:' + card.id,
        kind: 'term',
        title: card.q,
        sub: stack.title + ' · ' + card.kind,
        hay: (card.q + ' ' + card.a).toLowerCase(),
        to: '/stack/' + stack.id + '/' + (card.chapter || 'overview'),
      })
    }
    for (const task of stack.tasks) {
      entries.push({
        id: 'task:' + task.id,
        kind: 'task',
        title: task.text,
        sub: stack.title + ' · 动手练习',
        hay: (task.text + ' ' + stack.title).toLowerCase(),
        to: '/stack/' + stack.id + '/' + task.chapter,
      })
    }
  }
  return entries
}

export function searchIndex() {
  if (!index) index = buildIndex()
  return index
}

// Ranked search across stacks, chapters, terms and exercises.
export function search(query, limit = 24) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const terms = q.split(/\s+/).filter(Boolean)
  const hits = []
  for (const entry of searchIndex()) {
    if (!terms.every((t) => entry.hay.includes(t))) continue
    const title = entry.title.toLowerCase()
    let score = 1
    if (title.includes(q)) score += 6
    if (title.startsWith(q)) score += 4
    if (entry.kind === 'stack') score += 2
    hits.push({ entry, score })
  }
  hits.sort((a, b) => b.score - a.score || a.entry.title.length - b.entry.title.length)
  return hits.slice(0, limit).map((h) => ({ ...h.entry, score: h.score }))
}

// Groups in order of their best hit, so an exact term match leads its group.
export function groupResults(entries) {
  const order = ['stack', 'chapter', 'term', 'task']
  return order
    .map((kind, i) => {
      const items = entries.filter((e) => e.kind === kind)
      return { kind, title: KIND_TITLES[kind], items, best: items.reduce((n, e) => Math.max(n, e.score || 0), 0), i }
    })
    .filter((g) => g.items.length > 0)
    .sort((a, b) => b.best - a.best || a.i - b.i)
    .map(({ kind, title, items }) => ({ kind, title, items }))
}
