// ============================================================
//  技术栈学习册 · 统一视觉主题
//  基于 Typst 0.15.1，A4，中文技术书版式
//  版式：10.5pt / 1.75 倍行距 / 段距 1.4em / 页边距 2.2cm
// ============================================================

#let ink      = rgb("#1B1B1F")
#let muted    = rgb("#5B6472")
#let hair     = rgb("#E3E6EA")
#let codebg   = rgb("#F6F7F9")
#let result   = rgb("#F3F8FE")
#let warm     = rgb("#B45309")
#let teal     = rgb("#0F766E")
#let default-accent = rgb("#234E7D")

#let sans = ((name: "Segoe UI", covers: "latin-in-cjk"), "Microsoft YaHei")
#let mono = ("Cascadia Mono", "Consolas", "Microsoft YaHei")

// 表格：3 列及以上时把首行当作表头，跨页时自动重复表头行
#let table(..args) = {
  let named = args.named()
  let cells = args.pos()
  let cols = named.at("columns", default: none)
  let n = if type(cols) == array { cols.len() } else { 0 }
  if n >= 3 and cells.len() > n {
    std.table(..(std.table.header(..cells.slice(0, n)),) + cells.slice(n), ..named)
  } else {
    std.table(..cells, ..named)
  }
}

// ---------- 可复用块 ----------

#let callout(title, body, color: default-accent, icon: "◆") = block(
  width: 100%,
  breakable: false,
  above: 0.75em,
  below: 1.05em,
  fill: color.lighten(94%),
  stroke: (left: 3pt + color),
  radius: 2pt,
  inset: (left: 11pt, right: 11pt, top: 8pt, bottom: 8pt),
  [
    #set par(first-line-indent: 0pt, justify: false, leading: 1.2em, spacing: 0.75em)
    #text(font: sans, size: 9.2pt, weight: "bold", fill: color.darken(12%))[#icon #title]
    #v(2pt)
    #body
  ],
)

#let tip(body) = callout("提示", body, color: teal, icon: "✦")
#let warn(body) = callout("易错点", body, color: warm, icon: "▲")
#let practice(body) = callout("动手练习", body, color: default-accent, icon: "→")
#let why(body, title: "为什么") = callout(title, body, color: default-accent, icon: "◇")

#let codefile(name, code) = block(
  width: 100%,
  above: 0.35em,
  below: 1.05em,
  breakable: false,
  [
    #set par(first-line-indent: 0pt, justify: false)
    #text(font: mono, size: 8.1pt, fill: muted)[#name]
    #v(2pt)
    #code
  ],
)

// 从 demo 源文件读取代码片段，保证文档与代码同步
#let src(path, lang, from: 1, to: none) = {
  let lines = read(path).split("\n")
  let end = if to == none { lines.len() } else { to }
  raw(lines.slice(from - 1, end).join("\n"), lang: lang, block: true)
}

// 封面 / 目录用的小卡片
#let feature-card(no, title, body, accent: default-accent) = block(
  width: 100%,
  height: 2.2cm,
  fill: accent.lighten(96%),
  stroke: (top: 2pt + accent.lighten(35%)),
  inset: (x: 8pt, top: 7pt, bottom: 4pt),
  [
    #set par(first-line-indent: 0pt, justify: false, leading: 1.05em, spacing: 0.4em)
    #text(font: mono, size: 7.4pt, fill: accent.darken(8%))[#no]
    #v(1pt)
    #text(font: sans, size: 9pt, weight: "bold", fill: ink)[#title]
    #v(1pt)
    #text(size: 8pt, fill: muted)[#body]
  ],
)

// 三步流程图（横向）
#let pipeline(a, b, c, accent: default-accent) = block(
  width: 100%,
  breakable: false,
  above: 0.8em,
  below: 1.0em,
  grid(
    columns: (1fr, auto, 1fr, auto, 1fr),
    gutter: 5pt,
    align: horizon,
    block(
      width: 100%, fill: accent.lighten(94%), stroke: 0.4pt + accent.lighten(72%),
      radius: 3pt, inset: (x: 7pt, y: 7pt),
      align(center, text(font: sans, size: 8.6pt, fill: ink)[#a]),
    ),
    text(size: 12pt, fill: accent)[→],
    block(
      width: 100%, fill: accent.lighten(94%), stroke: 0.4pt + accent.lighten(72%),
      radius: 3pt, inset: (x: 7pt, y: 7pt),
      align(center, text(font: sans, size: 8.6pt, fill: ink)[#b]),
    ),
    text(size: 12pt, fill: accent)[→],
    block(
      width: 100%, fill: accent.lighten(94%), stroke: 0.4pt + accent.lighten(72%),
      radius: 3pt, inset: (x: 7pt, y: 7pt),
      align(center, text(font: sans, size: 8.6pt, fill: ink)[#c]),
    ),
  ),
)

// 章节引言：比正文略大，左侧竖线
#let lead(body, accent: default-accent) = block(
  width: 100%,
  above: 0.2em,
  below: 1.0em,
  stroke: (left: 2.5pt + accent.lighten(45%)),
  inset: (left: 10pt, right: 4pt),
  [
    #set par(first-line-indent: 0pt, justify: false, leading: 1.25em)
    #text(size: 10.8pt, fill: muted)[#body]
  ],
)

// ---------- 封面 ----------

#let cover(
  title: "",
  subtitle: "",
  kicker: "TECH STACK · 2026",
  accent: default-accent,
  lead: [],
  tags: (),
  features: (
    ("01", "建立模型", "先理解它解决什么问题"),
    ("02", "拆解 Demo", "对照源码看数据流"),
    ("03", "动手练习", "每章末尾都有任务"),
  ),
  meta: ("可运行 Demo", "Typst 排版"),
) = page(
  margin: 0pt,
  header: none,
  footer: none,
  numbering: none,
  fill: white,
)[
  #set par(first-line-indent: 0pt, justify: false)

  #block(
    width: 100%,
    height: 14.2cm,
    fill: accent,
    inset: (left: 2.3cm, right: 2.3cm, top: 2.3cm, bottom: 1.9cm),
  )[
    #text(fill: white.transparentize(30%), font: sans, size: 8.2pt, tracking: 0.22em)[#kicker]
    #v(1fr)
    #block[
      #set par(leading: 0.82em)
      #text(fill: white, font: sans, weight: "bold", size: 37pt)[#title]
    ]
    #v(0.35em)
    #text(fill: white.transparentize(10%), font: sans, size: 14pt)[#subtitle]
  ]

  #v(0.95cm)
  #pad(left: 2.3cm, right: 2.3cm)[
    #set par(first-line-indent: 0pt, justify: false, leading: 1.35em, spacing: 0.8em)
    #text(size: 10.8pt, fill: ink)[#lead]
    #v(0.55em)
    #text(font: sans, size: 8.6pt, fill: accent.darken(6%))[#tags.join("   ·   ")]
    #v(0.95em)
    #if features.len() > 0 {
      grid(
        columns: (1fr, 1fr, 1fr),
        gutter: 7pt,
        ..features.map(f => feature-card(f.at(0), f.at(1), f.at(2), accent: accent)),
      )
    }
  ]

  #v(1fr)
  #pad(left: 2.3cm, right: 2.3cm, bottom: 1.0cm)[
    #set par(first-line-indent: 0pt, justify: false)
    #line(length: 100%, stroke: 0.6pt + hair)
    #v(0.45em)
    #grid(
      columns: (1fr, auto),
      text(font: sans, size: 8pt, fill: muted)[#meta.join("   /   ")],
      text(font: sans, size: 8pt, fill: muted)[TYPST 0.15],
    )
  ]
]

// ---------- 目录页 ----------

#let toc-page(accent: default-accent, title: "目录", note: none) = page(
  header: none,
  footer: none,
  numbering: none,
)[
  #set par(first-line-indent: 0pt, justify: false)
  #block(above: 0pt, below: 0.2em, width: 100%)[
    #text(font: sans, size: 22pt, weight: "bold", fill: accent)[#title]
  ]
  #line(length: 100%, stroke: 0.8pt + accent.lighten(62%))
  #v(1.0em)
  #show outline.entry: set text(size: 9.8pt)
  #outline(title: none, depth: 2, indent: auto)
  #v(1.0em)
  #line(length: 100%, stroke: 0.6pt + hair)
  #v(0.7em)
  #text(font: sans, size: 11pt, weight: "bold", fill: ink)[怎么读这一册]
  #v(0.5em)
  #grid(
    columns: (1fr, 1fr, 1fr),
    gutter: 7pt,
    feature-card("①", "建立模型", "先读全景与心智模型", accent: accent),
    feature-card("②", "拆解 Demo", "对照源码看请求与数据流", accent: accent),
    feature-card("③", "动手练习", "改一处代码，再跑一次", accent: accent),
  )
  #v(0.85em)
  #text(font: sans, size: 8.4pt, fill: muted)[图例　◆ 提示　▲ 易错点　→ 动手练习　◇ 原理补充]
  #v(0.7em)
  #if note != none { note }
]

// ---------- 主文档 ----------

#let doc(
  title: "",
  subtitle: "",
  kicker: "TECH STACK · 2026",
  accent: default-accent,
  tags: (),
  lead: [],
  features: (
    ("01", "建立模型", "先理解它解决什么问题"),
    ("02", "拆解 Demo", "对照源码看数据流"),
    ("03", "动手练习", "每章末尾都有任务"),
  ),
  meta: ("可运行 Demo", "Typst 排版"),
  toc-note: none,
  body,
) = {
  set document(title: title + " 学习手册", author: "Learn · 技术栈学习册")
  set text(
    font: sans,
    size: 10.5pt,
    lang: "zh",
    region: "cn",
    fill: ink,
    hyphenate: false,
  )
  set par(
    justify: true,
    leading: 1.05em,
    spacing: 1.4em,
    first-line-indent: (amount: 2em, all: true),
  )

  set page(
    paper: "a4",
    margin: (x: 2.2cm, top: 2.55cm, bottom: 2.35cm),
    numbering: "1",
    header: context {
      set par(first-line-indent: 0pt, justify: false)
      set text(size: 7.6pt, fill: luma(150), font: sans, tracking: 0.05em)
      grid(columns: (1fr, auto), [技术栈学习册 · LEARN], [#title])
      v(3pt)
      line(length: 100%, stroke: 0.4pt + hair)
    },
    footer: context {
      set par(first-line-indent: 0pt, justify: false)
      grid(
        columns: (1fr, auto),
        text(size: 7.6pt, fill: luma(150), font: sans)[#kicker],
        text(size: 8.4pt, fill: luma(135), font: sans)[#counter(page).display()],
      )
    },
  )

  set heading(numbering: "1.1")
  show heading: it => context {
    let nums = counter(heading).at(it.location())
    let num = if it.numbering != none { numbering(it.numbering, ..nums) } else { none }
    let title-body = [
      #set par(first-line-indent: 0pt, justify: false)
      #if num != none [
        #text(fill: accent.lighten(35%), size: 1em)[#num]
        #h(0.55em)
      ]
      #it.body
    ]
    if it.level == 1 [
      #block(above: 2.0em, below: 0.2em, width: 100%, breakable: false)[
        #set text(font: sans, size: 16.5pt, weight: "bold", fill: accent)
        #title-body
      ]
      #line(length: 100%, stroke: 0.8pt + accent.lighten(62%))
      #v(0.55em)
    ] else if it.level == 2 [
      #block(above: 1.7em, below: 0.55em, width: 100%, breakable: false)[
        #set text(font: sans, size: 12.6pt, weight: "bold", fill: ink)
        #title-body
      ]
    ] else [
      #block(above: 1.25em, below: 0.35em, width: 100%, breakable: false)[
        #set text(font: sans, size: 11pt, weight: "bold", fill: ink)
        #title-body
      ]
    ]
  }

  show raw: set text(font: mono, size: 9pt)
  show raw.where(block: true): it => block(
    width: 100%,
    fill: codebg,
    stroke: 0.5pt + rgb("#E6E9ED"),
    radius: 3pt,
    inset: (x: 10pt, y: 8pt),
    above: 0.25em,
    below: 1.05em,
    breakable: false,
    it,
  )
  show raw.where(block: false): it => box(
    fill: rgb("#EFF2F5"),
    inset: (x: 3pt, y: 0pt),
    radius: 2pt,
    it,
  )

  set std.table(
    stroke: none,
    inset: (x: 8pt, y: 5.5pt),
    fill: (x, y) => if y == 0 {
      accent.lighten(90%)
    } else if calc.odd(y) {
      rgb("#FAFBFC")
    } else {
      white
    },
  )
  show std.table: set text(size: 9.3pt)
  show std.table.cell: set par(justify: false, leading: 1.25em)

  set list(spacing: 0.55em, indent: 1.5em)
  set enum(spacing: 0.55em, indent: 1.5em)

  set figure(gap: 0.65em)
  show figure.caption: set text(size: 9pt, fill: muted, font: sans)

  cover(
    title: title,
    subtitle: subtitle,
    kicker: kicker,
    accent: accent,
    lead: lead,
    tags: tags,
    features: features,
    meta: meta,
  )
  pagebreak()
  toc-page(accent: accent, note: toc-note)
  pagebreak()
  counter(page).update(1)
  body
}
