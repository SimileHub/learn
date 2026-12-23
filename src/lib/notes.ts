import matter from 'gray-matter'
import { Marked, Renderer } from 'marked'
import { codeToHtml } from 'shiki'
import { categoryMeta } from '@/data/categories'
import { expandDisplayMath, mathExtensions } from './math'

export interface Note {
  category: string
  slug: string
  title: string
  summary: string
  date: string
  order: number
  tags: string[]
  body: string
}

export interface NoteHeading {
  id: string
  text: string
  /** 2 = h2，3 = h3 */
  depth: number
}

// 构建时把 content/ 下所有 Markdown 读进来；新增文件夹不用改代码。
const files = import.meta.glob('../../content/**/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

function parseNote(path: string, raw: string): Note {
  const relative = path.replace('../../content/', '')
  const parts = relative.split('/')
  const file = parts.pop()!.replace(/\.md$/, '')
  const category = parts.join('/') || 'uncategorized'
  const { data, content } = matter(raw)
  const rawDate = data.date
  const date =
    rawDate == null
      ? ''
      : rawDate instanceof Date
        ? rawDate.toISOString().slice(0, 10)
        : String(rawDate).slice(0, 10)

  return {
    category,
    slug: String(data.slug ?? file),
    title: String(data.title ?? file),
    summary: String(data.summary ?? ''),
    date,
    order: Number(data.order ?? 0),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    body: content,
  }
}

export const notes: Note[] = Object.entries(files).map(([path, raw]) => parseNote(path, raw))

export const categoryIds: string[] = [...new Set(notes.map((note) => note.category))].sort(
  (a, b) => categoryMeta(a).order - categoryMeta(b).order || a.localeCompare(b),
)

export function notesOf(category: string): Note[] {
  return notes
    .filter((note) => note.category === category)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
}

export function noteCount(category: string): number {
  return notes.filter((note) => note.category === category).length
}

export function findNote(category: string, slug: string): Note | undefined {
  return notes.find((note) => note.category === category && note.slug === slug)
}

/** 全部笔记按日期从新到旧，用于首页的「最近更新」。 */
export function recentNotes(limit = 5): Note[] {
  return [...notes]
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
    .slice(0, limit)
}

/** 估算阅读时间（分钟）：按中文阅读速度粗略估算，只用于展示。 */
export function readingMinutes(note: Note): number {
  const chars = note.body.replace(/\s+/g, '').length
  return Math.max(1, Math.round(chars / 400))
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
}

/** 代码块语言标签的显示名；没登记的按原样大写。 */
const CODE_LANG_LABEL: Record<string, string> = {
  c: 'C',
  cpp: 'C++',
  'c++': 'C++',
  java: 'Java',
  python: 'Python',
  py: 'Python',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  tsx: 'TSX',
  jsx: 'JSX',
  html: 'HTML',
  css: 'CSS',
  json: 'JSON',
  bash: 'Bash',
  sh: 'Shell',
  shell: 'Shell',
  text: '文本',
  plaintext: '文本',
  txt: '文本',
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * 围栏代码块：Shiki 在构建期做语法高亮。
 * 浅色 / 深色两套主题同时写进 HTML（深色值放在 --shiki-dark 变量里），
 * 由 note.css 在 `.dark` 下切换，这样切主题不需要重新构建。
 */
async function highlightCode(code: string, lang: string): Promise<string> {
  const language = (lang || 'text').trim().toLowerCase()
  let inner: string
  try {
    inner = await codeToHtml(code, {
      lang: language,
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: 'light',
    })
  } catch {
    // 不认识的语言（或高亮失败）退回纯文本代码块，页面不会因此构建失败
    inner = `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`
  }
  const label = CODE_LANG_LABEL[language] ?? language.toUpperCase()
  return (
    `<div class="code-block" data-lang="${language}">` +
    `<div class="code-block-head" data-pagefind-ignore>` +
    `<span class="code-block-lang">${label}</span>` +
    `<button type="button" class="code-block-copy" data-copy aria-label="复制代码">复制</button>` +
    `</div>${inner}</div>`
  )
}

// 公式渲染：行内代码会自动识别数学片段并交给 KaTeX；也支持 $...$ / $$...$$。
// breaks：题目原文常按行给图例 / 对话 / 输入格式，源码换行即渲染成换行。
const markdown = new Marked({
  breaks: true,
  extensions: mathExtensions,
  renderer: {
    table(token) {
      // 仅外层容器滚动，保留原生表格语义和列对齐。
      return `<div class="note-table-scroll" tabindex="0" role="region" aria-label="表格">${Renderer.prototype.table.call(this, token)}</div>\n`
    },
  },
})

const CODE_BLOCK_RE = /<pre><code(?: class="language-([^"\s]+)")?>([\s\S]*?)<\/code><\/pre>/g

function decodeHtml(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
}

/**
 * 把 marked 产出的 <pre><code> 逐个换成 Shiki 高亮后的代码块。
 * marked 的同步渲染器不会等待 Promise，所以高亮放在渲染之后做。
 */
async function highlightBlocks(html: string): Promise<string> {
  const matches = [...html.matchAll(CODE_BLOCK_RE)]
  if (matches.length === 0) return html

  const parts: string[] = []
  let last = 0
  for (const match of matches) {
    parts.push(html.slice(last, match.index))
    parts.push(await highlightCode(decodeHtml(match[2]).replace(/\n$/, ''), match[1] ?? 'text'))
    last = match.index + match[0].length
  }
  parts.push(html.slice(last))
  return parts.join('')
}

/**
 * Markdown → HTML，并给正文里的 h2 / h3 加上锚点 id。
 * 返回的 headings 直接用来渲染文章页的目录。
 */
export async function renderNote(note: Note): Promise<{ html: string; headings: NoteHeading[] }> {
  const raw = markdown.parse(expandDisplayMath(note.body)) as string
  const highlighted = await highlightBlocks(raw)
  const headings: NoteHeading[] = []
  const used = new Map<string, number>()

  const html = highlighted.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_match, depth: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, '').trim()
    const base = slugify(text) || 'section'
    const seen = used.get(base) ?? 0
    used.set(base, seen + 1)
    const id = seen ? `${base}-${seen + 1}` : base
    headings.push({ id, text, depth: Number(depth) })
    return `<h${depth} id="${id}">${inner}</h${depth}>`
  })

  return { html, headings }
}
