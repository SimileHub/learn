import assert from 'node:assert/strict'
import test from 'node:test'
import { Marked } from 'marked'
import { expandDisplayMath, mathExtensions, normalizeLatex } from '../src/lib/math.ts'

const markdown = new Marked({ breaks: true, extensions: mathExtensions })
const render = (body) => markdown.parse(expandDisplayMath(body))

test('集合花括号与 LaTeX 命令的参数分开处理', () => {
  for (const name of ['lcm', 'mex', 'sg']) {
    const latex = normalizeLatex(name + '({a,b}) = x_i')
    assert.equal(latex, '\\operatorname{' + name + '}(\\{a,b\\}) = x_{i}')
  }
  assert.equal(normalizeLatex('dp_i = INF'), 'dp_{i} = \\mathrm{INF}')
  assert.equal(normalizeLatex('10¹⁸'), '10^{18}')
})

test('显式公式和旧笔记的整行、行内公式可共存', () => {
  const html = render('行内 $x^2$ 和 `a ≤ b`。\n\n`dp_old = INF`。\n\n$$\\sum_{i=1}^n i$$')
  assert.equal(html.match(/class="math-block"/g)?.length, 2)
  assert.equal(html.match(/class="katex"/g)?.length, 4)
  assert.equal(html.match(/class="katex-mathml" data-pagefind-ignore/g)?.length, 4)
  assert.equal(html.match(/<annotation /g)?.length, 4)
  assert.equal(html.match(/class="katex-html"/g)?.length, 4)
  assert.doesNotMatch(html, /katex-error/)
})

test('代码标识符、围栏示例和解析失败的公式保持原文', () => {
  const code = '```text\n`x = 3`\n$y$\n```'
  assert.equal(expandDisplayMath(code), code)
  const html = render('使用 `lower_bound`，无效公式 $\\notACommand{x}$。\n\n' + code)
  assert.match(html, /<code>lower_bound<\/code>/)
  assert.match(html, /notACommand/)
  assert.doesNotMatch(html, /katex/)
})
