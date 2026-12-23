import katex from 'katex'

/**
 * 数学公式渲染：
 * 1. 行内代码里「看起来像公式」的片段（如 `dp[i][j] = ...`）自动用 KaTeX 排版；
 *    纯代码标识符（如 `scanf`、`next_permutation`）仍保留等宽代码样式。
 * 2. 整行只有公式（可带末尾标点）的段落会升级为居中的展示公式（display math）。
 * 3. 同时支持手写 `$...$`（行内）与 `$$...$$`（展示）两种标准写法。
 */

const CODE_LIKE_WORDS =
  /\b(?:scanf|printf|sprintf|memset|memcpy|qsort|malloc|calloc|realloc|free|sizeof|return|while|for|if|else|switch|case|break|continue|struct|typedef|static|const|unsigned|signed|int|long|short|double|float|char|void|main|include|define|stdin|stdout|EOF|NULL|next_permutation|lower_bound|upper_bound|student_identifier|edge_cnt|last_end|used_cnt|mode_0|maxMatching|boardNo|dfs|bfs)\b/

const FILE_LIKE = /\*\.\w+|\b[\w-]+\.(?:md|txt|c|h|exe|json|mjs|js|ts|tsx|astro|css|py|sh)\b/

const MATH_SIGNAL =
  /[=<>≤≥×÷±∞∑∏→←↔≠≈≡∈∉∪∩⊆⊂⊇⊃∅⌊⌋⌈⌉·²³−…—⇔△ℓᵀ⁰¹²³⁴⁵⁶⁷⁸⁹^_%\\]|[\u0370-\u03ff]|\bxor\b|\bmod\b|^O\(/

/** 判断一段行内代码是否应该按数学公式渲染。 */
export function looksLikeMath(raw: string): boolean {
  const s = raw.trim()
  if (s.length < 3 || s.length > 300) return false
  // C 预处理指令不是公式（# 在公式里会转义成 \#，例如集合基数 #{...}）
  if (/^\s*#\s*(?:include|define|undef|if|ifdef|ifndef|else|elif|endif|pragma|error|line)\b/.test(s))
    return false
  if (/[&$~"`]/.test(s)) return false
  // 单引号在数学里是导数/撇号（x'、f'(x)），只排除 C 里的字符字面量，如 == 'x'、-'a'
  if (/(?:==|!=|<=|>=|=|-|\?|:)\s*'[^']*'/.test(s)) return false
  if (/\\[nrt0'"\\]/.test(s)) return false // C 转义序列
  if (/;|\+\+|--|::|\/\/|\/\*|\*\*/.test(s)) return false
  if (CODE_LIKE_WORDS.test(s)) return false
  if (FILE_LIKE.test(s)) return false
  return MATH_SIGNAL.test(s)
}

const CHAR_MAP: Record<string, string> = {
  '≤': '\\le ',
  '≥': '\\ge ',
  '×': '\\times ',
  '÷': '\\div ',
  '±': '\\pm ',
  '·': '\\cdot ',
  '→': '\\to ',
  '←': '\\leftarrow ',
  '↔': '\\leftrightarrow ',
  '⇒': '\\Rightarrow ',
  '⇔': '\\Leftrightarrow ',
  '≠': '\\ne ',
  '≡': '\\equiv ',
  '≈': '\\approx ',
  '∈': '\\in ',
  '∉': '\\notin ',
  '∪': '\\cup ',
  '∩': '\\cap ',
  '⊆': '\\subseteq ',
  '⊂': '\\subset ',
  '∅': '\\varnothing ',
  '△': '\\triangle ',
  'ℓ': '\\ell ',
  'Σ': '\\sum ',
  '∑': '\\sum ',
  '∏': '\\prod ',
  '∞': '\\infty ',
  '⌊': '\\lfloor ',
  '⌋': '\\rfloor ',
  '⌈': '\\lceil ',
  '⌉': '\\rceil ',
  '…': '\\ldots ',
  '−': '-',
  '–': '-',
  '—': '-',
  'α': '\\alpha ',
  'β': '\\beta ',
  'γ': '\\gamma ',
  'δ': '\\delta ',
  'ε': '\\varepsilon ',
  'ζ': '\\zeta ',
  'η': '\\eta ',
  'θ': '\\theta ',
  'ι': '\\iota ',
  'κ': '\\kappa ',
  'λ': '\\lambda ',
  'μ': '\\mu ',
  'ν': '\\nu ',
  'ξ': '\\xi ',
  'π': '\\pi ',
  'ρ': '\\rho ',
  'σ': '\\sigma ',
  'τ': '\\tau ',
  'υ': '\\upsilon ',
  'φ': '\\phi ',
  'χ': '\\chi ',
  'ψ': '\\psi ',
  'ω': '\\omega ',
  'Γ': '\\Gamma ',
  'Δ': '\\Delta ',
  'Θ': '\\Theta ',
  'Λ': '\\Lambda ',
  'Ξ': '\\Xi ',
  'Π': '\\Pi ',
  'Φ': '\\Phi ',
  'Ψ': '\\Psi ',
  'Ω': '\\Omega ',
}

const SUPERSCRIPTS: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  'ᵀ': 'T',
}

/** 把笔记里已有的 Unicode 数学写法转换为 KaTeX 能正确排版的 LaTeX。 */
export function normalizeLatex(raw: string): string {
  let t = raw.trim().replace(/\u00a0/g, ' ')

  // 上下标字符（如 ²、⁸、ᵀ）；连续的上标要合并成一个分组（10¹⁸ -> 10^{18}）
  t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ᵀ]+/g, (run) => {
    const digits = [...run].map((ch) => SUPERSCRIPTS[ch] ?? '').join('')
    return digits ? `^{${digits}}` : ''
  })

  // 集合差：V\S、L \ Z_L
  t = t.replace(/\\/g, '\\setminus ')

  // 公式里的 #（集合基数等）在 LaTeX 里要转义
  t = t.replace(/#/g, '\\#')

  // 常见函数名与关键字
  t = t.replace(/\bxor\b/g, ' \\oplus ')
  t = t.replace(/\bmod\b/g, ' \\bmod ')
  t = t.replace(/\bmax\b/g, '\\max ')
  t = t.replace(/\bmin\b/g, '\\min ')
  t = t.replace(/\bgcd\b/g, '\\gcd ')

  // Unicode 运算符与希腊字母
  t = t.replace(
    /[≤≥×÷±·→←↔⇒⇔≠≡≈∈∉∪∩⊆⊂∅△ℓΣ∑∏∞⌊⌋⌈⌉…−–—α-ωΑ-Ω]/g,
    (ch) => CHAR_MAP[ch] ?? ch,
  )

  // 多字符上下标补花括号：2^15 -> 2^{15}，dp_old -> dp_{old}
  t = t.replace(/\^(?!\{)(\([^()]*\)|[0-9]+|[A-Za-z])/g, '^{$1}')
  t = t.replace(/_(?!\{)([A-Za-z0-9]+)/g, '_{$1}')
  // 中文角标：ℓ_深 -> ℓ_{深}（随后中文会包进 \text{}）
  t = t.replace(
    /_(?!\{)([\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]+)/g,
    '_{$1}',
  )

  // 花括号：上下标后的分组保留，其余视为集合花括号转义
  let out = ''
  const stack: boolean[] = []
  for (let i = 0; i < t.length; i++) {
    const ch = t[i]
    if (ch === '{') {
      let j = i - 1
      while (j >= 0 && /\s/.test(t[j])) j--
      const prev = t[j]
      const isGroup = prev === '_' || prev === '^' || (stack.length > 0 && stack[stack.length - 1])
      stack.push(isGroup)
      out += isGroup ? '{' : '\\{'
    } else if (ch === '}') {
      const isGroup = stack.pop()
      out += isGroup ? '}' : '\\}'
    } else {
      out += ch
    }
  }
  t = out

  // 先处理笔记里的集合花括号，再生成带参数的 LaTeX 命令，避免把参数误排成集合。
  t = t.replace(/\b(lcm|mex|sg)\b/g, '\\operatorname{$1}')
  t = t.replace(/\bINF\b/g, '\\mathrm{INF}')

  // 剩余的运算符
  t = t.replace(/!=/g, '\\ne ')
  t = t.replace(/<=/g, '\\le ')
  t = t.replace(/>=/g, '\\ge ')
  t = t.replace(/==/g, '=')
  t = t.replace(/->/g, '\\to ')
  t = t.replace(/%/g, ' \\bmod ')
  t = t.replace(/\*/g, ' \\cdot ')
  t = t.replace(/\.{2,3}/g, ' \\ldots ')
  // 公式里混排的中文说明包进 \text{}，让 KaTeX 用正文模式排版（如 \text{已处理的低位}）
  t = t.replace(
    /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]+/g,
    (run) => `\\text{${run}}`,
  )
  t = t.replace(/\s+/g, ' ').trim()
  return t
}

function canRender(latex: string, displayMode: boolean): boolean {
  try {
    katex.renderToString(latex, { displayMode, throwOnError: true, strict: 'ignore' })
    return true
  } catch {
    return false
  }
}

function renderMath(latex: string, displayMode: boolean): string {
  const html = katex.renderToString(latex, {
    displayMode,
    throwOnError: false,
    strict: 'ignore',
  })
  // 保留读屏用的 MathML 和原始 LaTeX。搜索摘要只收录可见公式，避免同一公式重复三次。
  return html.replace('<span class="katex-mathml">', '<span class="katex-mathml" data-pagefind-ignore>')
}

/** 一整行只有反引号公式（允许末尾有标点）时，返回展示公式的 LaTeX。 */
function formulaOnlyLine(line: string): string | null {
  if (!line || /^\s/.test(line) || !line.includes('`')) return null
  const spans = [...line.matchAll(/`([^`\n]+)`/g)]
  if (spans.length === 0) return null
  const rest = line.replace(/`[^`\n]+`/g, '').trim()
  if (!/^[，,；;。.、：:\s]*$/.test(rest)) return null

  const parts: string[] = []
  for (const m of spans) {
    const code = m[1]
    if (!looksLikeMath(code)) return null
    const latex = normalizeLatex(code)
    if (!canRender(latex, true)) return null
    parts.push(latex)
  }
  return parts.join(' \\qquad ')
}

/** 把整行公式升级为 `$$...$$` 展示公式（跳过围栏代码块与缩进行）。 */
export function expandDisplayMath(body: string): string {
  const lines = body.replace(/\r\n?/g, '\n').split('\n')
  const out: string[] = []
  let inFence = false
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence
      out.push(line)
      continue
    }
    if (!inFence) {
      const latex = formulaOnlyLine(line)
      if (latex) {
        out.push('', '$$', latex, '$$', '')
        continue
      }
    }
    out.push(line)
  }
  return out.join('\n')
}

type MathToken = {
  type: string
  raw: string
  latex: string
}

/** 行内代码里「像公式」的片段 -> KaTeX 行内公式（否则保留代码样式）。 */
const inlineCodeMath = {
  name: 'inlineCodeMath',
  level: 'inline' as const,
  start(src: string) {
    const i = src.indexOf('`')
    return i < 0 ? undefined : i
  },
  tokenizer(src: string) {
    const m = /^`([^`\n]+)`/.exec(src)
    if (!m) return undefined
    if (!looksLikeMath(m[1])) return undefined
    const latex = normalizeLatex(m[1])
    if (!canRender(latex, false)) return undefined
    return { type: 'inlineCodeMath', raw: m[0], latex }
  },
  renderer(token: MathToken) {
    return renderMath(token.latex, false)
  },
}

/** 手写 `$...$` 行内公式。 */
const inlineDollarMath = {
  name: 'inlineDollarMath',
  level: 'inline' as const,
  start(src: string) {
    const i = src.indexOf('$')
    return i < 0 ? undefined : i
  },
  tokenizer(src: string) {
    const m = /^\$(?!\$)((?:\\.|[^$\n\\])+?)\$(?!\$)/.exec(src)
    if (!m) return undefined
    const latex = m[1]
    if (!canRender(latex, false)) return undefined
    return { type: 'inlineDollarMath', raw: m[0], latex }
  },
  renderer(token: MathToken) {
    return renderMath(token.latex, false)
  },
}

/** 手写 `$$...$$` 展示公式。 */
const blockDollarMath = {
  name: 'blockDollarMath',
  level: 'block' as const,
  start(src: string) {
    const i = src.search(/^\$\$/m)
    return i < 0 ? undefined : i
  },
  tokenizer(src: string) {
    const m = /^\$\$([\s\S]+?)\$\$[ \t]*(?:\n+|$)/.exec(src)
    if (!m) return undefined
    const latex = m[1].trim()
    if (!canRender(latex, true)) return undefined
    return { type: 'blockDollarMath', raw: m[0], latex }
  },
  renderer(token: MathToken) {
    return `<div class="math-block">${renderMath(token.latex, true)}</div>\n`
  },
}

export const mathExtensions = [inlineCodeMath, inlineDollarMath, blockDollarMath]
