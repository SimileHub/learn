import { useMemo } from 'react'

// A small, dependency-free highlighter. It only needs to make the short
// snippets in the booklets readable, not to be a compiler.
const BT = String.fromCharCode(96)

const JS = 'await async break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while with yield'
const TS = 'interface type enum implements readonly public private protected abstract declare namespace satisfies as infer keyof'
const PY = 'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case True False None self cls'
const GO = 'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var nil true false'
const JAVA = 'abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record true false null'
const DART = 'abstract as assert async await break case catch class const continue covariant default deferred do dynamic else enum export extends extension external factory false final finally for get hide if implements import in interface is late library mixin new null on operator part required rethrow return sealed set show static super switch sync this throw true try typedef var void while with yield'
const SH = 'if then else elif fi for while do done case esac function return exit export local set cd echo curl'

const LANGS = {
  js: { kw: JS, line: '//' },
  jsx: { kw: JS, line: '//' },
  ts: { kw: JS + ' ' + TS, line: '//' },
  tsx: { kw: JS + ' ' + TS, line: '//' },
  vue: { kw: JS + ' ' + TS, line: '//' },
  python: { kw: PY, line: '#' },
  py: { kw: PY, line: '#' },
  go: { kw: GO, line: '//' },
  java: { kw: JAVA, line: '//' },
  dart: { kw: DART, line: '//' },
  bash: { kw: SH, line: '#' },
  sh: { kw: SH, line: '#' },
}

const escapeRe = (s) => s.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')

const cache = new Map()

function rules(lang) {
  if (cache.has(lang)) return cache.get(lang)
  const spec = LANGS[lang]
  let re = null
  if (spec) {
    const parts = [
      '(?<comment>' + escapeRe(spec.line) + '.*$)',
      '(?<string>"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|' + BT + '(?:\\\\.|[^' + BT + '])*' + BT + ')',
      '(?<anno>@[A-Za-z_]\\w*)',
      '(?<number>\\b\\d+(?:\\.\\d+)?\\b)',
      '(?<kw>\\b(?:' + spec.kw.split(' ').join('|') + ')\\b)',
      '(?<type>\\b[A-Z][A-Za-z0-9_]*\\b)',
      '(?<fn>\\b[A-Za-z_]\\w*(?=\\())',
      '(?<punct>[{}()\\[\\].,:;])',
    ]
    re = new RegExp(parts.join('|'), 'gm')
  }
  cache.set(lang, re)
  return re
}

export function tokenize(code, lang) {
  const re = rules(lang)
  if (!re) return [{ type: 'plain', text: code }]
  const out = []
  let last = 0
  let m
  re.lastIndex = 0
  while ((m = re.exec(code))) {
    if (m.index > last) out.push({ type: 'plain', text: code.slice(last, m.index) })
    const type = Object.keys(m.groups).find((k) => m.groups[k] !== undefined)
    out.push({ type, text: m[0] })
    last = m.index + m[0].length
    if (m[0].length === 0) re.lastIndex++
  }
  if (last < code.length) out.push({ type: 'plain', text: code.slice(last) })
  return out
}

const CLS = {
  comment: 'tok-comment',
  string: 'tok-string',
  number: 'tok-number',
  kw: 'tok-keyword',
  type: 'tok-type',
  fn: 'tok-fn',
  anno: 'tok-anno',
  punct: 'tok-punct',
}

export function Highlight({ code, lang }) {
  const tokens = useMemo(() => tokenize(code, lang), [code, lang])
  return tokens.map((t, i) => (
    <span key={i} className={CLS[t.type]}>
      {t.text}
    </span>
  ))
}
