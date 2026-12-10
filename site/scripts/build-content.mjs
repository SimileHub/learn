#!/usr/bin/env node
// Converts the Typst booklets in ../<NN>-<stack>/docs/*.typ into src/data/content.json.
//
//   node scripts/build-content.mjs                     # write src/data/content.json
//   node scripts/build-content.mjs --report            # also print a per-stack summary
//   node scripts/build-content.mjs --only=react-vite   # parse one booklet only
//   node scripts/build-content.mjs --dry               # parse and report, write nothing
//
// The booklets are the source of truth: edit them, then re-run this script.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const siteRoot = resolve(here, '..')
const learnRoot = resolve(siteRoot, '..')
const outFile = join(siteRoot, 'src', 'data', 'content.json')
const showReport = process.argv.includes('--report')
const dry = process.argv.includes('--dry')
const onlyArg = process.argv.find((a) => a.startsWith('--only='))
const only = onlyArg ? onlyArg.slice('--only='.length).trim() : null

// ---------------------------------------------------------------------------
// Per-stack facts that do not live in the booklets (from the workspace README).
// ---------------------------------------------------------------------------
const STAGES = [
  { id: 1, title: '组件化与状态', desc: '先读 React 与 Vue，建立组件化与状态的心智模型', stacks: ['react-vite', 'vue-vite'] },
  { id: 2, title: '服务端 / 客户端边界', desc: '再读 Next.js，理解服务端与客户端的边界', stacks: ['nextjs'] },
  { id: 3, title: '两种后端风格', desc: '接着读 Express 与 FastAPI，对照两种后端风格', stacks: ['node-express', 'python-fastapi'] },
  { id: 4, title: '编译型与企业级', desc: '按兴趣选 Go 或 Spring，理解编译型与企业级路线', stacks: ['go-gin', 'spring-boot'] },
  { id: 5, title: '移动端、AI 与 LLM 应用', desc: '最后读 Flutter、PyTorch 与 LangChain，把视野扩展到移动端、AI 与 LLM 应用', stacks: ['flutter', 'pytorch', 'langchain-rag'] },
]

const STACK_META = {
  'react-vite': { role: '前端 SPA', demo: '习惯打卡', verified: '构建通过', family: 'sky' },
  'vue-vite': { role: '前端 SPA', demo: '轻记账', verified: '构建通过', family: 'emerald' },
  'nextjs': { role: '全栈 React', demo: '留言墙', verified: '构建 + API 冒烟', family: 'slate' },
  'node-express': { role: '后端 REST', demo: '书籍 API', verified: '7 个测试通过', family: 'amber' },
  'python-fastapi': { role: '后端 API', demo: '任务 API', verified: '5 个测试通过', family: 'teal' },
  'go-gin': { role: '编译型后端', demo: '书籍 API', verified: '代码 + 测试（未运行）', family: 'cyan' },
  'spring-boot': { role: '企业级 Java', demo: '书籍 API', verified: '代码 + 测试（未运行）', family: 'lime' },
  'flutter': { role: '跨平台 UI', demo: '今日习惯', verified: '代码 + 测试（未运行）', family: 'indigo' },
  'pytorch': { role: '深度学习', demo: '双月分类', verified: '代码（未运行）', family: 'orange' },
  'langchain-rag': { role: 'LLM 应用', demo: '离线知识库问答', verified: '代码（未运行）', family: 'violet' },
}

// Chapters that are code-heavy and can be skipped on a first pass.
const OPTIONAL_CHAPTERS = new Set(['demo'])

const CHAPTER_IDS = {
  '技术栈全景': 'overview',
  '核心心智模型': 'model',
  'Demo 解剖': 'demo',
  '工程化与运行': 'run',
  '常见坑': 'pitfalls',
  '学习路线': 'roadmap',
  '运行与调试': 'run',
  '运行与评估': 'run',
  '检索质量与评测': 'quality',
  '零基础预备': 'basics',
  '术语表': 'glossary',
}

const warnings = []
const warn = (where, msg) => warnings.push(where + ': ' + msg)

// ---------------------------------------------------------------------------
// Low-level Typst scanning
// ---------------------------------------------------------------------------
const BT = String.fromCharCode(96) // backtick, kept out of this file's source
const BT3 = BT.repeat(3)
const OPEN = { '[': ']', '(': ')' }

function skipString(text, i) {
  let j = i + 1
  while (j < text.length) {
    if (text[j] === '\\') { j += 2; continue }
    if (text[j] === '"') return j + 1
    j++
  }
  return text.length
}

function skipRaw(text, i) {
  let ticks = 0
  while (text[i + ticks] === BT) ticks++
  const fence = BT.repeat(ticks)
  const isBlock = ticks >= 3 && (i === 0 || text[i - 1] === '\n')
  const end = text.indexOf(isBlock ? '\n' + fence : fence, i + ticks)
  if (end === -1) return text.length
  return isBlock ? end + 1 + ticks : end + ticks
}

// Returns the index just after the group that starts at text[i] ('[' or '(').
// Inside (...) string literals are skipped; inside [...] (content) only
// square brackets, escapes and raw blocks are tracked.
function matchGroup(text, i) {
  const stack = [text[i]]
  let j = i + 1
  while (j < text.length) {
    const c = text[j]
    const top = stack[stack.length - 1]
    if (c === '\\') { j += 2; continue }
    if (c === BT) { j = skipRaw(text, j); continue }
    if (top === '(' && c === '"') { j = skipString(text, j); continue }
    if (c === '[') { stack.push('['); j++; continue }
    if (c === '(') { if (top === '(') stack.push('('); j++; continue }
    if (c === ']') {
      if (top !== '[') throw new Error('mismatched ] at ' + j)
      stack.pop(); j++
      if (stack.length === 0) return j
      continue
    }
    if (c === ')') {
      if (top === '(') {
        stack.pop(); j++
        if (stack.length === 0) return j
        continue
      }
      j++
      continue
    }
    j++
  }
  throw new Error('unbalanced group at ' + i)
}

function splitTopLevel(inner) {
  const parts = []
  const stack = []
  let start = 0
  let j = 0
  while (j < inner.length) {
    const c = inner[j]
    const top = stack[stack.length - 1]
    const inCode = top === undefined || top === '('
    if (c === '\\') { j += 2; continue }
    if (c === BT) { j = skipRaw(inner, j); continue }
    if (inCode && c === '"') { j = skipString(inner, j); continue }
    if (c === '[') { stack.push('['); j++; continue }
    if (c === '(') { if (inCode) stack.push('('); j++; continue }
    if (c === ']') { if (top === '[') stack.pop(); j++; continue }
    if (c === ')') { if (top === '(') stack.pop(); j++; continue }
    if (c === ',' && stack.length === 0) { parts.push(inner.slice(start, j)); start = j + 1 }
    j++
  }
  const tail = inner.slice(start)
  if (tail.trim()) parts.push(tail)
  return parts
}

function unescapeString(s) {
  return s.replace(/\\(.)/g, (_, ch) => {
    if (ch === 'n') return '\n'
    if (ch === 't') return '\t'
    if (ch === 'r') return '\r'
    return ch
  })
}

function parseValue(raw, where) {
  const s = raw.trim()
  if (s === '' || s === 'none') return null
  if (s[0] === '"') {
    const end = skipString(s, 0)
    return unescapeString(s.slice(1, end - 1))
  }
  if (s[0] === '[') {
    const end = matchGroup(s, 0)
    if (end !== s.length) warn(where, 'trailing text after content block: ' + s.slice(end, end + 30))
    return { content: s.slice(1, end - 1) }
  }
  if (s[0] === '(') {
    const end = matchGroup(s, 0)
    return splitTopLevel(s.slice(1, end - 1)).map((x) => parseValue(x, where))
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s)
  const rgb = /^rgb\(\s*"(#[0-9A-Fa-f]{6})"\s*\)$/.exec(s)
  if (rgb) return rgb[1]
  return { raw: s }
}

// Parses #name(args)[content]... starting at text[start] === '#'.
function parseCall(text, start, where) {
  let i = start + 1
  while (i < text.length && /[A-Za-z0-9_-]/.test(text[i])) i++
  const name = text.slice(start + 1, i)
  const args = []
  while (i < text.length && (text[i] === '(' || text[i] === '[')) {
    const isContent = text[i] === '['
    const end = matchGroup(text, i)
    if (isContent) {
      args.push({ content: text.slice(i + 1, end - 1) })
    } else {
      for (const piece of splitTopLevel(text.slice(i + 1, end - 1))) {
        const t = piece.trim()
        if (!t) continue
        const m = /^([A-Za-z_][A-Za-z0-9_-]*)\s*:\s*([\s\S]*)$/.exec(t)
        if (m) args.push({ name: m[1], value: parseValue(m[2], where) })
        else args.push({ value: parseValue(t, where) })
      }
    }
    i = end
    while (i < text.length && /[ \t]/.test(text[i])) i++
  }
  return { name, args, end: i }
}

const named = (call, name) => {
  const a = call.args.find((x) => x.name === name)
  return a ? a.value : undefined
}
const contents = (call) => call.args.filter((a) => a.content !== undefined).map((a) => a.content)
const positional = (call) => call.args.filter((a) => a.name === undefined && a.value !== undefined).map((a) => a.value)

// ---------------------------------------------------------------------------
// Inline markup -> tokens. Plain text is a string; {"c":..} code, {"b":..}
// strong, {"i":..} emphasis, {"br":true} line break. Nested tokens are arrays.
// ---------------------------------------------------------------------------
const isCJK = (c) => /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/.test(c)
const isWord = (c) => /[A-Za-z0-9]/.test(c)
const isSpace = (c) => c === undefined || /\s/.test(c)
const isPunct = (c) => c !== undefined && !isWord(c) && !isSpace(c) && !isCJK(c)

function canOpen(text, i) {
  const prev = text[i - 1]
  if (prev === undefined) return true
  if (isSpace(prev) || isPunct(prev) || isCJK(prev)) return !isSpace(text[i + 1])
  return false
}
function canClose(text, i) {
  const next = text[i + 1]
  if (isSpace(text[i - 1])) return false
  if (next === undefined) return true
  return isSpace(next) || isPunct(next) || isCJK(next)
}

function smartQuotes(s) {
  let open = false
  return s
    .replace(/---/g, '\u2014')
    .replace(/--/g, '\u2013')
    .replace(/\.\.\./g, '\u2026')
    .replace(/"/g, () => { open = !open; return open ? '\u201C' : '\u201D' })
}

function parseInline(text) {
  const out = []
  let buf = ''
  const push = () => { if (buf) { out.push(smartQuotes(buf)); buf = '' } }
  let i = 0
  while (i < text.length) {
    const c = text[i]
    if (c === '\\') {
      const nx = text[i + 1]
      if (nx === '\n') { push(); out.push({ br: true }); i += 2; continue }
      if (nx === undefined) { i++; continue }
      buf += nx
      i += 2
      continue
    }
    if (c === '\n') { push(); out.push({ br: true }); i++; continue }
    if (c === BT) {
      let ticks = 0
      while (text[i + ticks] === BT) ticks++
      const fence = BT.repeat(ticks)
      const end = text.indexOf(fence, i + ticks)
      if (end === -1) { buf += c; i++; continue }
      push()
      out.push({ c: text.slice(i + ticks, end) })
      i = end + ticks
      continue
    }
    if ((c === '*' || c === '_') && canOpen(text, i)) {
      let j = i + 1
      let found = -1
      while (j < text.length) {
        if (text[j] === '\\') { j += 2; continue }
        if (text[j] === c && canClose(text, j)) { found = j; break }
        j++
      }
      if (found !== -1) {
        push()
        const inner = parseInline(text.slice(i + 1, found))
        out.push(c === '*' ? { b: inner } : { i: inner })
        i = found + 1
        continue
      }
    }
    buf += c
    i++
  }
  push()
  return out
}

// Typst joins wrapped lines without a space between CJK characters.
function joinLines(lines) {
  let out = ''
  for (const raw of lines) {
    const l = raw.trim()
    if (!l) continue
    if (out === '') { out = l; continue }
    if (out.endsWith('\\')) { out = out.slice(0, -1) + '\n' + l; continue }
    const a = out[out.length - 1]
    const b = l[0]
    out += isWord(a) && isWord(b) ? ' ' + l : l
  }
  return out
}

function plainText(tokens) {
  if (typeof tokens === 'string') return tokens
  if (Array.isArray(tokens)) return tokens.map(plainText).join('')
  if (tokens && typeof tokens === 'object') {
    if (tokens.br) return ' '
    if (tokens.c !== undefined) return tokens.c
    if (tokens.b !== undefined) return plainText(tokens.b)
    if (tokens.i !== undefined) return plainText(tokens.i)
  }
  return ''
}

// ---------------------------------------------------------------------------
// Block-level parsing
// ---------------------------------------------------------------------------
const FENCE_RE = new RegExp('^' + BT3 + '([A-Za-z0-9_-]*)[ \\t]*\\n([\\s\\S]*?)\\n?' + BT3)

function fenceBlock(raw, where) {
  const m = FENCE_RE.exec(raw)
  if (!m) { warn(where, 'unparsed raw block'); return { type: 'p', text: [raw] } }
  return { type: 'code', file: '', caption: '', lang: m[1] || 'text', code: m[2].replace(/\s+$/, '') }
}

function callout(kind, title, call, where, typDir) {
  const body = contents(call)[0] ?? ''
  return { type: 'callout', kind, title, blocks: parseBlocks(body, where, typDir) }
}

function codeBlock(call, where, typDir) {
  const label = positional(call)[0]
  const [file, ...rest] = typeof label === 'string' ? label.split(' · ') : ['']
  const caption = rest.join(' · ')
  const body = contents(call)[0] ?? ''
  const srcAt = body.indexOf('#src(')
  if (srcAt !== -1) {
    const src = parseCall(body, srcAt, where)
    const [path, lang] = positional(src)
    const from = named(src, 'from') ?? 1
    const to = named(src, 'to')
    const abs = resolve(typDir, path)
    if (!existsSync(abs)) {
      warn(where, 'missing source file ' + path)
      return { type: 'code', file, caption, lang: lang || 'text', code: '' }
    }
    const lines = readFileSync(abs, 'utf8').replace(/\r\n/g, '\n').split('\n')
    const end = to == null ? lines.length : to
    const code = lines.slice(from - 1, end).join('\n').replace(/^\n+|\s+$/g, '')
    return { type: 'code', file, caption, lang: lang || 'text', code, source: path.replace(/^\.\.\//, '') }
  }
  const fenceAt = body.indexOf(BT3)
  if (fenceAt !== -1) {
    const end = skipRaw(body, fenceAt)
    const block = fenceBlock(body.slice(fenceAt, end), where)
    return { ...block, file, caption }
  }
  warn(where, 'codefile without #src or raw block: ' + label)
  return { type: 'code', file, caption, lang: 'text', code: body.trim() }
}

const isCodeOnly = (tokens) =>
  Array.isArray(tokens) && tokens.length === 1 && typeof tokens[0] === 'object' && tokens[0].c !== undefined
// A flashcard term: a code token, or a short label such as "Chunk" / "Top-k".
const termOf = (cell) => {
  if (!Array.isArray(cell)) return null
  if (isCodeOnly(cell)) return cell[0].c
  const text = plainText(cell).trim()
  if (!text || text.length > 20 || /[，。；、：！？,;:]/.test(text)) return null
  const hasCode = cell.some((t) => typeof t === 'object' && t !== null && t.c !== undefined)
  return hasCode || /^[A-Za-z][A-Za-z0-9 ._/@#()-]*$/.test(text) ? text : null
}
const cellText = (cell) => (cell && cell.blocks ? plainText(cell.blocks.map((b) => b.text || '').flat()) : plainText(cell))

function tableBlock(call, where, typDir) {
  const colsArg = named(call, 'columns')
  const cols = Array.isArray(colsArg) ? colsArg.length : 2
  const cells = positional(call).map((v) => {
    if (typeof v === 'string') return parseInline(v)
    if (v && v.content !== undefined) {
      const text = v.content.trim()
      if (/\n\s*\n/.test(text) || /(^|\n)\s*(-|#)/.test(text)) return { blocks: parseBlocks(text, where, typDir) }
      return parseInline(joinLines(text.split('\n')))
    }
    return [String(v ?? '')]
  })
  const rows = []
  for (let i = 0; i < cells.length; i += cols) rows.push(cells.slice(i, i + cols))
  let header = false
  if (cols >= 3) header = true
  else if (rows.length > 1) {
    const first = rows[0]
    header =
      first.every((cell) => !isCodeOnly(cell) && cellText(cell).length <= 8) &&
      rows.slice(1).some((r) => isCodeOnly(r[0]) || cellText(r[0]).length > 8)
  }
  return { type: 'table', cols, header, rows }
}

function callToBlock(call, where, typDir) {
  switch (call.name) {
    case 'lead':
      return { type: 'lead', text: parseInline(joinLines((contents(call)[0] ?? '').split('\n'))) }
    case 'pipeline':
      return { type: 'flow', steps: contents(call).map((c) => parseInline(joinLines(c.split('\n'))) ) }
    case 'tip':
      return callout('tip', '提示', call, where, typDir)
    case 'warn':
      return callout('warn', '易错点', call, where, typDir)
    case 'practice':
      return callout('practice', '动手练习', call, where, typDir)
    case 'why':
      return callout('why', named(call, 'title') ?? '为什么', call, where, typDir)
    case 'callout':
      return callout('note', positional(call)[0] ?? '', call, where, typDir)
    case 'codefile':
      return codeBlock(call, where, typDir)
    case 'table':
      return tableBlock(call, where, typDir)
    default:
      warn(where, 'unknown call #' + call.name)
      return null
  }
}

function parseBlocks(text, where, typDir) {
  const blocks = []
  let para = []
  let list = null
  const flushPara = () => {
    if (para.length) { blocks.push({ type: 'p', text: parseInline(joinLines(para)) }); para = [] }
  }
  const flushList = () => { if (list) { blocks.push(list); list = null } }
  let i = 0
  while (i < text.length) {
    const nl = text.indexOf('\n', i)
    const lineEnd = nl === -1 ? text.length : nl
    const rawLine = text.slice(i, lineEnd)
    const line = rawLine.trim()
    const next = nl === -1 ? text.length : nl + 1
    if (line === '') { flushPara(); flushList(); i = next; continue }
    if (line.startsWith(BT3)) {
      flushPara(); flushList()
      const at = i + rawLine.indexOf(BT3)
      const end = skipRaw(text, at)
      blocks.push(fenceBlock(text.slice(at, end), where))
      i = end
      continue
    }
    let m = /^(=+)\s+(.+)$/.exec(line)
    if (m) { flushPara(); flushList(); blocks.push({ type: 'heading', level: m[1].length, text: m[2].trim() }); i = next; continue }
    m = /^#([A-Za-z][A-Za-z0-9_-]*)\s*([([])/.exec(line)
    if (m) {
      flushPara(); flushList()
      const call = parseCall(text, i + rawLine.indexOf('#'), where)
      const block = callToBlock(call, where, typDir)
      if (block) blocks.push(block)
      i = call.end
      continue
    }
    m = /^(-|\+|\d+[.)])\s+(.+)$/.exec(line)
    if (m) {
      flushPara()
      const ordered = m[1] !== '-'
      if (!list || list.ordered !== ordered) { flushList(); list = { type: 'list', ordered, items: [] } }
      list.items.push(parseInline(m[2].trim()))
      i = next
      continue
    }
    flushList()
    para.push(line)
    i = next
  }
  flushPara(); flushList()
  return blocks
}

// ---------------------------------------------------------------------------
// Document assembly
// ---------------------------------------------------------------------------
function blockText(block) {
  switch (block.type) {
    case 'p':
    case 'lead':
      return plainText(block.text)
    case 'list':
      return block.items.map(plainText).join(' ')
    case 'flow':
      return block.steps.map(plainText).join(' ')
    case 'callout':
      return block.title + ' ' + block.blocks.map(blockText).join(' ')
    case 'table':
      return block.rows.flat().map(cellText).join(' ')
    case 'code':
      return block.file + ' ' + block.caption
    default:
      return ''
  }
}

function codeLines(block) {
  if (block.type === 'code') return block.code.split('\n').length
  if (block.type === 'callout') return block.blocks.reduce((n, b) => n + codeLines(b), 0)
  return 0
}

function countBlocks(blocks, pred) {
  let n = 0
  for (const b of blocks) {
    if (pred(b)) n++
    if (b.type === 'callout') n += countBlocks(b.blocks, pred)
  }
  return n
}

// Words that show up on almost every line. They stay in the glossary but the
// reader does not underline them: a dotted mark on every other word is noise.
const GENERIC_TERMS = new Set([
  '状态', '组件', '接口', '数据', '函数', '对象', '数组', '方法', '参数', '属性', '变量', '类型',
  '模块', '页面', '应用', '项目', '代码', '文件', '命令', '工具', '框架', '库', '服务', '请求',
  '响应', '路由', '事件', '字段', '列表', '字符串', '数字', '注释', '目录', '终端', '浏览器',
  '服务器', '客户端', '数据库', '缓存', '索引', '依赖', '配置', '插件', '包', '版本', '文档',
  '例子', '练习', '模型', '层', '类', '实例', '接口层', '错误', '异常', '日志', '测试', '部署',
])

// The glossary appendix (chapter id 'glossary') is a four-column table:
// term | one-line meaning | detailed explanation | common pitfall or example.
// It doubles as the dictionary behind the reader's hover explanations.
function collectGlossary(stack, chapter, where) {
  const terms = []
  const seen = new Set()
  const blocks = [...chapter.blocks, ...chapter.sections.flatMap((s) => s.blocks)]
  for (const table of blocks.filter((b) => b.type === 'table')) {
    const rows = table.header ? table.rows.slice(1) : table.rows
    for (const row of rows) {
      const term = cellText(row[0]).trim()
      const brief = cellText(row[1]).trim()
      const detail = cellText(row[2]).trim()
      const note = cellText(row[3]).trim()
      if (!term) { warn(where, 'glossary row without a term'); continue }
      if (!brief || !detail) warn(where, 'glossary term "' + term + '" is missing a brief or detail column')
      if (seen.has(term)) { warn(where, 'duplicate glossary term: ' + term); continue }
      seen.add(term)
      terms.push({
        id: stack.id + ':term:' + term,
        term,
        brief,
        detail,
        note,
        highlight: term.length >= 2 && !GENERIC_TERMS.has(term),
      })
    }
  }
  return terms
}

function parseDoc(typPath, folder) {
  const where = folder
  const src = readFileSync(typPath, 'utf8').replace(/\r\n/g, '\n')
  const typDir = dirname(typPath)
  const showAt = src.indexOf('#show:')
  if (showAt === -1) throw new Error(where + ': no #show: doc.with(...) header')
  const withAt = src.indexOf('(', src.indexOf('doc.with', showAt))
  const headEnd = matchGroup(src, withAt)
  const head = { name: 'doc', args: [], end: headEnd }
  for (const piece of splitTopLevel(src.slice(withAt + 1, headEnd - 1))) {
    const t = piece.trim()
    if (!t) continue
    const m = /^([A-Za-z_][A-Za-z0-9_-]*)\s*:\s*([\s\S]*)$/.exec(t)
    if (m) head.args.push({ name: m[1], value: parseValue(m[2], where) })
    else warn(where, 'unexpected header arg: ' + t.slice(0, 40))
  }

  const id = folder.replace(/^\d+-/, '')
  const no = folder.slice(0, 2)
  const stack = {
    id,
    no,
    folder,
    title: named(head, 'title') ?? id,
    subtitle: named(head, 'subtitle') ?? '',
    kicker: named(head, 'kicker') ?? '',
    accent: named(head, 'accent') ?? '#2563EB',
    tags: named(head, 'tags') ?? [],
    features: (named(head, 'features') ?? []).map((f) => ({ no: f[0], title: f[1], body: f[2] })),
    lead: plainText(parseInline(joinLines((contents(head)[0] ?? '').split('\n')))),
    meta: named(head, 'meta') ?? [],
    ...(STACK_META[id] ?? {}),
    chapters: [],
  }
  if (!STACK_META[id]) warn(where, 'no STACK_META entry')

  const blocks = parseBlocks(src.slice(headEnd), where, typDir)
  let chapter = null
  let section = null
  for (const block of blocks) {
    if (block.type === 'heading') {
      if (block.level === 1 || !chapter) {
        const base = block.text.startsWith('附录') ? 'appendix' : CHAPTER_IDS[block.text]
        if (!base) warn(where, 'unmapped chapter title: ' + block.text)
        chapter = {
          id: base ?? 'ch' + (stack.chapters.length + 1),
          title: block.text,
          optional: OPTIONAL_CHAPTERS.has(base),
          blocks: [],
          sections: [],
        }
        stack.chapters.push(chapter)
        section = null
      } else {
        section = { id: chapter.id + '-' + (chapter.sections.length + 1), title: block.text, blocks: [] }
        chapter.sections.push(section)
      }
      continue
    }
    const target = section ?? chapter
    if (!target) { warn(where, 'block before first heading'); continue }
    target.blocks.push(block)
  }

  // The glossary appendix is also the reader's hover dictionary.
  stack.glossary = []
  for (const ch of stack.chapters) {
    if (ch.id !== 'glossary') continue
    ch.kind = 'glossary'
    stack.glossary = collectGlossary(stack, ch, where)
  }

  // Derived data: reading time, practice tasks, self-check, flashcards.
  stack.tasks = []
  stack.cards = []
  let totalChars = 0
  let totalMinutes = 0
  for (const ch of stack.chapters) {
    const all = [...ch.blocks, ...ch.sections.flatMap((s) => s.blocks)]
    const chars = all.map(blockText).join('').length
    const lines = all.reduce((n, b) => n + codeLines(b), 0)
    ch.chars = chars
    ch.codeBlocks = countBlocks(all, (b) => b.type === 'code')
    ch.minutes = Math.max(1, Math.round(chars / 380 + lines / 28))
    totalChars += chars
    totalMinutes += ch.minutes

    let n = 0
    for (const b of all) {
      if (b.type !== 'callout') continue
      if (b.kind === 'practice') {
        const items = b.blocks.flatMap((x) => (x.type === 'list' ? x.items : x.type === 'p' ? [x.text] : []))
        for (const item of items) {
          const text = plainText(item).trim()
          if (text) stack.tasks.push({ id: id + ':' + ch.id + ':p' + ++n, chapter: ch.id, text })
        }
      }
      if (b.title === '读完自检') stack.selfCheck = b.blocks.map(blockText).join(' ').trim()
      if (b.title === '一句话理解') {
        const text = b.blocks.map(blockText).join(' ').trim()
        stack.oneLiner = text
        stack.cards.push({ id: id + ':oneline', kind: '一句话理解', chapter: 'overview', q: stack.title + ' · 一句话理解', a: text })
      }
    }

    // Reference tables (term -> meaning) make natural flashcards.
    for (const b of all) {
      if (b.type !== 'table' || b.cols !== 2 || b.header) continue
      if (b.rows.length < 3) continue
      const pairs = b.rows.map((r) => [termOf(r[0]), cellText(r[1]).trim()])
      if (pairs.some(([term, meaning]) => !term || !meaning || meaning.length > 40)) continue
      for (const [term, meaning] of pairs) {
        const cardId = id + ':' + term
        if (!stack.cards.some((c) => c.id === cardId)) {
          stack.cards.push({ id: cardId, kind: '速查', chapter: ch.id, q: term, a: meaning })
        }
      }
    }
  }
  stack.chars = totalChars
  stack.minutes = totalMinutes
  stack.stage = (STAGES.find((s) => s.stacks.includes(id)) ?? {}).id ?? 0
  return stack
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
const folders = readdirSync(learnRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^\d\d-/.test(d.name))
  .map((d) => d.name)
  .sort()

const selected = only ? folders.filter((f) => f.replace(/^\d+-/, '') === only) : folders
if (only && !selected.length) {
  console.error('no stack with id "' + only + '" (expected one of: ' + folders.map((f) => f.replace(/^\d+-/, '')).join(', ') + ')')
  process.exit(1)
}

const stacks = []
for (const folder of selected) {
  const docsDir = join(learnRoot, folder, 'docs')
  const typ = existsSync(docsDir)
    ? readdirSync(docsDir).find((f) => f.endsWith('.typ') && f !== 'theme.typ')
    : undefined
  if (!typ) { warn(folder, 'no booklet .typ found'); continue }
  stacks.push(parseDoc(join(docsDir, typ), folder))
}

const data = {
  generatedAt: new Date().toISOString(),
  stages: STAGES.map(({ id, title, desc, stacks: ids }) => ({ id, title, desc, stacks: ids })),
  stacks,
}

if (dry) {
  console.log('dry run: ' + outFile + ' not written')
} else {
  mkdirSync(dirname(outFile), { recursive: true })
  writeFileSync(outFile, JSON.stringify(data))
}

if (showReport) {
  for (const s of stacks) {
    const blocks = s.chapters.flatMap((c) => [...c.blocks, ...c.sections.flatMap((x) => x.blocks)])
    const count = (t) => blocks.filter((b) => b.type === t).length
    console.log(
      [
        s.no + ' ' + s.title.padEnd(18),
        'accent ' + s.accent,
        'ch ' + s.chapters.length,
        'sec ' + s.chapters.reduce((n, c) => n + c.sections.length, 0),
        'p ' + count('p'),
        'code ' + count('code'),
        'table ' + count('table') + '(' + blocks.filter((b) => b.type === 'table' && b.header).length + ' hdr)',
        'callout ' + count('callout'),
        'tasks ' + s.tasks.length,
        'cards ' + s.cards.length,
        'terms ' + (s.glossary ? s.glossary.length : 0),
        s.chars + ' 字',
        s.minutes + ' 分钟',
      ].join(' | '),
    )
  }
  console.log('\nchapters:')
  for (const s of stacks) console.log('  ' + s.id + ': ' + s.chapters.map((c) => c.id + '(' + c.minutes + 'm,' + c.sections.length + 's)').join(' '))
  console.log('\ntables without header (2 columns):')
  for (const s of stacks) {
    for (const c of s.chapters) {
      for (const b of [...c.blocks, ...c.sections.flatMap((x) => x.blocks)]) {
        if (b.type === 'table' && !b.header) console.log('  ' + s.id + '/' + c.id + ': ' + b.rows.slice(0, 2).map((r) => r.map(cellText).join(' = ')).join('  ||  ').slice(0, 120))
      }
    }
  }
}
console.log('\n' + stacks.length + ' stacks -> ' + outFile + ' (' + Math.round(JSON.stringify(data).length / 1024) + ' KB)')
if (warnings.length) {
  console.log('\n' + warnings.length + ' warning(s):')
  for (const w of warnings) console.log('  - ' + w)
} else {
  console.log('no warnings')
}
