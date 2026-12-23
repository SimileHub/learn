# Learn 笔记站 · 开发规范（AGENTS.md）

本文件写给后续接手这个项目的 AI 助手和开发者。动手前先读完本文件，再读 `README.md`。
文中「必须」「不要」是硬性约定；要改变这些约定，先和用户确认，并同步更新本文件。

| 要做的事 | 先看哪里 |
| --- | --- |
| 加笔记、改公式或代码块 | 第 5 节，写完按第 10 节验证 |
| 改打卡、计划或备份 | 第 6 节，数据入口为 `src/lib/study.ts` |
| 改页面、样式或搜索 | 第 7–9 节，先确认子路径、静态正文与水合边界 |
| 验收与发布 | 第 10–12 节，`npm run check` 后用 `npm run preview` 检查界面。推送限制见第 12 节 |

## 1. 项目是什么

- 名称：Learn 笔记站（`package.json` 里叫 `techlearn-notes`）。
- 定位：按文件夹组织的 Markdown 笔记站，静态生成、免费托管、全文搜索，外加一个纯前端的「每日打卡」学习记录。
- 线上地址：<https://similehub.github.io/learn/>，GitHub 仓库 `SimileHub/learn`，`base = /learn`。
- 技术路线：Astro 生成静态 HTML；React 只用于需要交互的外壳组件（islands）；Tailwind v4 + 从旧站复制的 BoardUI 源码组件；Pagefind 做构建后的全文搜索；KaTeX 做数学公式排版。
- 与旧站的关系：旧站 `SimileHub/techlearn`（React + Vite 的学习站）是样式和组件的来源。两站是独立仓库、独立部署，**不要跨仓库修改**，只在本仓库里维护。

## 2. 技术栈与版本

以 `package.json` 为准，下面是写本文件时的基线：

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| astro | 7.5.x | 静态站点框架、文件路由、`getStaticPaths` |
| @astrojs/react | 7.1.x | 在 Astro 里渲染 React 组件 |
| react / react-dom | 19.3.x | 交互组件（侧栏、顶栏、主题切换、打卡） |
| tailwindcss / @tailwindcss/vite | 4.3.x | 原子样式（**没有** `tailwind.config.js`，配置在 CSS 里） |
| react-aria-components | 1.23.x | BoardUI 组件底层 |
| @remixicon/react | 4.9.x | 图标 |
| gray-matter | 4.0.x | 解析 Markdown frontmatter |
| marked | 18.x | 构建时把 Markdown 转 HTML |
| katex | 0.19.x | 构建时渲染数学公式（KaTeX） |
| @types/katex | 0.16.x | KaTeX 类型 |
| shiki | 4.6.x | 构建时给围栏代码块做语法高亮（浅色 / 深色双主题） |
| pagefind | 1.6.x（dev） | 构建后生成搜索索引与前端搜索 |
| typescript | 7.x（dev） | 类型 |

- Node 基线：**24**（CI 用 24，本机验证也是 24）。npm 11。
- 不要随意升级大版本；升级后必须重新跑构建并检查本文档里的约定是否仍然成立。
- 浏览器要求：现代浏览器。`View Transition` 主题切换动画在不支持时自动降级。
- 打卡功能没有引入任何新依赖：数据存在浏览器 `localStorage`，见第 6 节。

## 3. 目录结构与职责

```text
Learns/
├─ content/                     # 唯一的笔记内容源（文件夹 = 分类）
│  ├─ ai/deepseek.md
│  └─ HUSTOJ/                   # 63 篇 BUPT_ICPC 题解（C 语言）
├─ public/                      # 原样复制到构建产物的文件（favicon）
├─ src/
│  ├─ pages/                    # 文件即路由
│  │  ├─ index.astro            # /               首页（学习看板）
│  │  ├─ checkin.astro          # /checkin/       每日打卡
│  │  ├─ guide.astro            # /guide/         指南
│  │  ├─ settings.astro         # /settings/      设置
│  │  ├─ notes/[category]/index.astro
│  │  ├─ notes/[category]/[slug].astro
│  │  ├─ search.astro           # 搜索页（Pagefind Component UI）
│  │  └─ 404.astro
│  ├─ layouts/BaseLayout.astro  # 外壳：字体、样式、侧栏、顶栏、滚动区
│  ├─ lib/notes.ts              # 读 content/、解析 frontmatter、渲染正文与目录
│  ├─ lib/math.ts               # 数学公式识别与 KaTeX 渲染（反引号自动升级、$...$、$$...$$）
│  ├─ lib/study.ts              # 学习记录数据层（localStorage + 跨组件同步）
│  ├─ data/categories.ts        # 分类的显示名 / 排序 / 说明 / 强调色
│  ├─ data/guide.ts             # 「指南」页的文案（步骤 / 原则 / 卡壳场景）
│  ├─ hooks/use-count-up.ts     # StatCards 依赖的计数动画 hook（来自 BoardUI demo）
│  ├─ components/
│  │  ├─ app/                   # 本站自己的组件（见第 3.1 节）
│  │  ├─ base/                  # BoardUI 基础组件（源码复制）
│  │  ├─ application/           # 主题切换、统计卡等应用级组件
│  │  └─ foundations/           # 方向、滚动渐隐、模板文案等
│  ├─ styles/                   # theme.css / typography.css / globals.css / note.css / widgets.css / refine.css
│  └─ utils/                    # cx.ts、directional-icon.ts、use-dismiss-on-outside-press.ts
├─ scripts/audit-notes.mjs      # 核对笔记源文件、文章页、搜索索引与正文渲染
├─ tests/                       # Node 原生测试，覆盖学习记录与数学渲染
├─ .github/workflows/pages.yml  # CI 检查、构建并部署 GitHub Pages
├─ astro.config.mjs             # site、base、React 集成、Tailwind 插件、@ 别名
├─ tsconfig.json                # 继承 astro/tsconfigs/strict + @ 别名
├─ package.json / package-lock.json
└─ README.md / AGENTS.md
```

| 目录/文件 | 是否可以手改 | 说明 |
| --- | --- | --- |
| `content/` | 是 | 内容的唯一来源 |
| `src/**` | 是 | 页面、组件、样式、逻辑 |
| `public/` | 是 | 静态资源，原样复制 |
| `dist/` | **否** | 构建产物，被 `.gitignore` 忽略，由 `npm run build` 生成 |
| `.astro/` | **否** | Astro 生成的类型与缓存，被忽略 |
| `node_modules/` | **否** | 依赖目录，不提交 |
| `.github/workflows/pages.yml` | 谨慎 | 部署流程；非必要不改 |

### 3.1 `src/components/app/` 里有什么

这些是**本站自己的组件**，可以按需修改和新增（与 `base/`、`application/`、`foundations/` 的 BoardUI 源码不同）：

| 组件 | 作用 |
| --- | --- |
| `NotesSidebar.tsx` / `NotesTopBar.tsx` | 导航外壳：分类编号徽章、已读/总数与总进度条、展开分类时把当前文章滚到可视区、连续天数、今日打卡胶囊、窄屏抽屉 |
| `HomeBoard.tsx` | 首页问候与今日计划圆环、打卡与阅读入口、指标行、「今日学习」卡片、52 周打卡热力图。当前笔记和「接下来读」队列里的笔记都能加入今日计划。卡片内只用一块内嵌面板，列表行用发丝线分隔，不要再层层套灰色小块 |
| `StudyLandscape.tsx` | 首页问候区的山景和纸飞机。装饰性 SVG 使用主题变量，窄屏只保留山景 |
| `CheckInBoard.tsx` | 月历、选中日详情、统计与里程碑、最近记录和今日任务。点最近记录会回到当天详情 |
| `MonthCalendar.tsx` | 周一开始的月历，支持翻月、选日，禁选未来日期 |
| `CheckInModal.tsx` | 打卡、补卡、编辑记录，校验时长并保护未提交的草稿 |
| `SettingsBoard.tsx` | 主题、阅读字号、每周目标、导出备份、预览后确认导入、确认清空 |
| `FontSizeSync.tsx` | 把设置里的阅读字号写到 `<html data-font-size>` |
| `Heatmap.tsx` | 首页打卡热力图与图例。每列一周，从周一开始，显示含本周在内的 52 周 |
| `CategoryBadge.tsx` | 分类编号徽章（01、02…），颜色取 `categories.ts` 的 `accent` |
| `CategoryProgress.tsx` | 分类页顶部的已读进度条 |
| `CategoryFilter.tsx` | 从静态列表读取标题和摘要，结合已读状态筛选并显示匹配篇数 |
| `ReadToggle.tsx` / `ReadStateSync.tsx` | 文章页「标记已读 / 读完打卡」；把已读状态同步到列表里的「已读」标记 |
| `ReadingProgress.tsx` | 监听正文滚动区，容器或文章尺寸变化时重新计算进度 |

## 4. 架构与数据流

**构建时（`npm run build`）**

```text
content/**/*.md
  → src/lib/notes.ts 的 import.meta.glob（eager）+ gray-matter
  → notes 数组（category/slug/title/summary/date/order/tags/body）
  → 各页面 getStaticPaths 生成路由
   → renderNote（async，页面里要 await）：expandDisplayMath 把整行反引号公式升级为 $$ 展示公式
   → marked（breaks: true）+ KaTeX 扩展把正文转 HTML（反引号公式自动识别、$...$、$$...$$；同时产出 h2/h3 锚点与目录）
   → highlightBlocks 用 Shiki 把 <pre><code> 换成高亮代码块（语言标签 + 复制按钮）
  → Astro 输出 dist/**/*.html
  → pagefind --site dist --force-language zh 生成 dist/pagefind/
```

**运行时**

- 没有后端、没有数据库、没有用户系统。
- 搜索由 Pagefind Component UI 在浏览器里查询静态索引。用 `file://` 打开时搜索不可用，预览完整站点请用 `npm run preview`。
- 主题偏好：`localStorage` 的 `boardui:theme`（`ThemeToggle` 组件读写）；在 `BaseLayout` 的 `<head>` 里有一段内联脚本提前加 `.dark`，避免首屏闪烁，**不要删**。
- 学习记录（打卡 / 已读 / 任务 / 每周目标）：存在 `localStorage` 的 `learn:study`，由 `src/lib/study.ts` 读写，详见第 6 节。
- 交互控件用 React 水合，文章正文、目录和分类列表都是构建时生成的静态 HTML。

## 5. 内容规范（最重要）

### 5.1 位置与路由

- 笔记放在 `content/<分类>/<文件名>.md`。
- 一级文件夹就是分类；**当前只支持一级**（路由 `[category]` 是单段，不要把笔记放进二级目录；直接放在 `content/` 根目录的笔记归入 `uncategorized`）。
- 文章 URL：`/notes/<category>/<slug>/`。
- `slug` 默认取文件名（去掉 `.md`），可以在 frontmatter 里用 `slug` 覆盖。

### 5.2 frontmatter

```markdown
---
title: useEffect 的依赖数组
date: '2026-12-14'
summary: 一句话简介
tags: [react, hooks]
order: 1
---

正文……
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 建议必填 | 解析器在缺省时回退到文件名。提交前的审计会拦截缺失或空白标题 |
| `date` | 建议 | 用带引号的 `'YYYY-MM-DD'`；不写也可以（不显示日期） |
| `summary` | 建议 | 列表和文章头部显示的一句话简介 |
| `tags` | 否 | 字符串数组；目前只展示，不参与筛选 |
| `order` | 否 | 同分类内排序，数字越小越靠前（默认 0） |
| `slug` | 否 | 覆盖 URL 里的最后一段 |

### 5.3 硬性规则

1. **只改 `content/` 里的文件，不手改 `dist/`、`.astro/`、`src/lib/notes.ts` 里解析出来的常量**。
2. 文件名即默认 `slug`。一般笔记建议英文小写 + 连字符；HUSTOJ 题解用「字母-中文标题.md」（如 `A-数塔.md`）。空格和中文在 URL 中会被编码，能用但不简洁。**文件名不要含 `\ / : * ? " < > |`，不要以点或空格结尾**（Windows 下会出问题；必要时用 frontmatter 的 `slug` 覆盖）。不要用两个反引号写样例围栏（见下）。
3. 同一分类内 `slug` 必须唯一（不同分类可以同名）。
4. `date` 必须带引号写成字符串，避免 YAML 把日期解析成 Date（解析代码兼容了两种，但带引号是规范）。
5. 正文标题从 `##` 开始：页面模板已经渲染了 `h1`（`title`），正文里再写 `#` 会出现两个一级标题。
6. 不要在 Markdown 里写 `<script>`；不要把内容做成需要客户端渲染的格式（Pagefind 只索引构建后的 HTML）。
7. **不要改已有分类文件夹名或已有 `slug`**，那会改变 URL、也会让已有的「已读」记录失效；除非用户明确要求，并同步更新 `src/data/categories.ts`、README、本文档。
8. 新增内容后用 `npm run dev` 或 `npm run build` 验证；不要只写文件就宣告完成。
9. 样例输入/输出、代码等必须用**三个反引号**的围栏代码块；围栏独占一行，前后留空行。不要用两个反引号（会变成行内代码），也不要把样例塞进一行行内代码——HUSTOJ 题解曾因此有 21 篇样例显示成行内代码。
10. 数学公式统一由 KaTeX 渲染：反引号里的公式会自动识别；新内容推荐显式 `$...$` / `$$...$$`，不要把中文直接写进公式；详见 5.5。
11. 围栏代码块要写语言标记（` ```c `、` ```text `）：没有标记就没有语法高亮，语言标签会显示成「文本」。样例输入/输出用 `text`。
12. **源码里的换行会渲染成换行**（marked 开了 `breaks`）。题目原文按行给的图例、对话、输入格式会保留分行；反过来，不要把一个自然段手动折成多行。
13. 引用块（`>`）里按行写的内容会保留换行（`note.css` 的 `white-space: pre-line`），题目信息一行一条即可。
14. **标题（`##` / `###`）里不要放公式**：右侧目录取的是纯文本，公式会显示成 LaTeX 源码。

### 5.4 新增分类

1. 新建文件夹：`content/rust/`，放第一篇 `.md`；
2. 可选：在 `src/data/categories.ts` 里登记 `title`（显示名）、`order`（排序）、`description`、`accent`；
3. 不登记也能工作：标题会退回文件夹名，`order` 默认 50；
4. 分类显示名用中文时，`title` 写中文，文件夹名保持英文。

> HUSTOJ 的文件夹名固定为 `HUSTOJ`（大写；URL 区分大小写）；题解文件用 `字母-标题.md`（如 `A-数塔.md`），`order` 按 1308（1–25）→ 1309（26–43）→ 1310（44–63）排，不写 HDU/POJ 题号。

### 5.5 数学公式（KaTeX）

- 依赖 `katex`；文章页 `src/pages/notes/[category]/[slug].astro` 在 frontmatter 中 `import 'katex/dist/katex.min.css'`；逻辑在 `src/lib/math.ts`，由 `src/lib/notes.ts` 用 `new Marked({ extensions: mathExtensions })` 接入，并在 `renderNote` 中先调用 `expandDisplayMath(note.body)`。
- **新内容推荐显式 LaTeX**：行内 `$...$`，独占一段的展示公式 `$$...$$`（前后空行）。不要在 `$...$` 里直接写未处理的 Unicode 符号或中文；需要文字用 `\text{...}` 并实际检查渲染。`%`、`#`、`&` 等 LaTeX 特殊字符需要转义（`\%`、`\#`、`\&`）。
- **老笔记兼容**：反引号里「像公式」的片段自动交给 KaTeX。`^`、`_` 的多字符上下标自动补花括号；Unicode 符号（`≤ ≥ × · → ≡ ≠ ∈ ∪ ∩ Σ ∏ ∞ …`、希腊字母）自动映射；`mod`、`xor`、`max`、`min`、`gcd`、`lcm`、`INF` 等自动转为合适的算子；导数/撇号 `x'`、`f'(x)` 可用。**公式里混排的中文会自动包进 `\text{...}`**（例如 `result ≡ d^{N 已处理的低位}`、`T_i 对 K_min`、`c = N - 成功合并次数`、`f_大`）；`#` 转义为 `\#`（如集合基数 `#{...}`）。纯代码标识符（`scanf`、`next_permutation`、`lower_bound`、`last_end`、`edge_cnt` 等）保留等宽代码样式；围栏代码块不转换。
- **整行展示公式**：无缩进、整行只有（一个或多个）反引号公式、末尾只带 `。；，` 等标点的行，会被 `expandDisplayMath` 升级为 `$$...$$` 的居中展示公式；列表里缩进的公式仍按行内公式处理。多个公式用 `\qquad` 连接。
- 自动转换只有在 KaTeX 能成功解析时才启用（`canRender` 校验）；不能解析时自动退回代码样式，不会产生红色报错。如果自动效果不理想，直接在 Markdown 里改成显式 `$...$`，不要把具体题目特例硬塞进 `looksLikeMath` 的黑名单/白名单里；除非确属通用规则，并在此补说明。
- `normalizeLatex()` 先转义集合的花括号，再生成 `\operatorname{lcm}`、`\operatorname{mex}`、`\operatorname{sg}`、`\mathrm{INF}`。顺序反过来会把命令参数误排成集合，KaTeX 仍可能解析成功。改动后用 `npm test` 检查排版规则。
- 样式在 `src/styles/note.css` 的 `.note-prose .katex`、`.katex-display`、`.math-block`（独占一行的展示公式带浅色底与圆角）；改动后至少检查公式多的页面（A-数塔、C-搬寝室等）在浅色/深色、窄屏下的显示（长公式应能横向滚动，不应撑破布局）。
- 验收：`npm run build` 后文章 HTML 中不应出现 `katex-error`；新 `$...$` 示例与旧反引号公式都要能正常显示；Pagefind 仍能索引全部文章（当前 AI 1 + HUSTOJ 63 = 64 篇）。

### 5.6 代码块（Shiki 语法高亮）

- 依赖 `shiki`；逻辑在 `src/lib/notes.ts` 的 `highlightCode` / `highlightBlocks`，样式在 `src/styles/note.css` 的 `.code-block`。
- **高亮在 marked 渲染之后做**：marked 的同步渲染器不会等待 Promise，用异步 renderer 会把代码块渲染成 `[object Promise]`（踩过）。所以流程是 `markdown.parse` → `highlightBlocks` 逐个替换 `<pre><code>` → 再给 h2/h3 加锚点。`renderNote` 因此是 **async**，页面里必须 `await renderNote(note)`。
- 输出结构：

  ```html
  <div class="code-block" data-lang="c">
    <div class="code-block-head" data-pagefind-ignore>
      <span class="code-block-lang">C</span>
      <button type="button" class="code-block-copy" data-copy aria-label="复制代码">复制</button>
    </div>
    <pre class="shiki shiki-themes github-light github-dark" style="…">…</pre>
  </div>
  ```

- 主题固定 `github-light` / `github-dark`：Shiki 把深色值写进 `--shiki-dark` / `--shiki-dark-bg`，`note.css` 在 `.dark` 下切换，**切主题不需要重新构建**。换主题只改 `highlightCode` 里的 `themes`，改完重新 build 并在浅色/深色各看一遍。
- 语言标签的显示名在 `CODE_LANG_LABEL`（`c → C`、`text → 文本`…），没登记的按原样大写；Shiki 不认识的语言会自动退回纯文本代码块，**不会让构建失败**。
- `[slug].astro` 通过事件委托处理 `[data-copy]`，新增代码块不用重新绑定。`navigator.clipboard.writeText()` 失败时检查 `execCommand('copy')` 的返回值，只有复制成功才显示「已复制」。两种方法都失败时提示手动复制。
- 代码块里的内容不参与公式识别；行内代码是否升级为公式由 `math.ts` 决定（见 5.5）。

## 6. 学习记录（打卡 / 已读 / 任务）

### 6.1 存储

- 全部在浏览器 `localStorage`，键名 `learn:study`，结构见 `src/lib/study.ts` 的 `StudyState`：
  `checkins`（日期 → 备注/时长/时间）、`read`（`分类/slug` → 标记日期）、`tasks`（日期 → 任务数组）、
  `plan`（首页「今日计划」：条目长期保留，勾选按天重置）、`goal`（每周目标天数）、`settings`（阅读字号）。
- `tasks` 按日保存。`planItems()` 在换日后返回未勾选的计划条目，下一次写计划时才更新 `plan.day`。两类清单独立。
- **换浏览器、清站点数据、无痕模式都会丢**。这是纯静态站的固有限制，不要假装它是「账号数据」。
- 写入统一走 `study.ts` 的打卡、已读、任务和计划接口（如 `checkIn`、`undoCheckIn`、`toggleRead`、`addTask`、`toggleTask`、`removeTask`、`addPlanItem`），偏好用 `setGoal`、`setFontSize`。
  不要在组件里直接 `localStorage.setItem`。

### 6.2 跨组件同步

- `useStudy()` 和 `useStorageIssue()` 通过 `useSyncExternalStore` 订阅变化。同页用 `learn:study-change` 通知，跨标签页监听 `storage`，共享同一份状态快照。通过浏览器前进、后退恢复页面缓存时，`pageshow` 会重新读取存储。当前页尚未保存的修改会保留。
- 因此侧栏的「已读/总数」、顶栏的「今日未打卡」、首页指标、打卡页可以在同一页面内保持一致，不需要刷新。

### 6.3 水合（重要）

- **日期相关的界面必须等挂载后再渲染**：用 `useToday()`（挂载前返回 `null`）。
  构建时的「今天」和读者打开时的「今天」可能不是同一天，直接用 `new Date()` 会造成水合不一致。
- `useToday()` 按本地午夜更新，在 `visibilitychange` 和 `pageshow` 时重新校准。日期键用本地 `YYYY-MM-DD`，每周从周一开始。
- 侧栏、顶栏、首页、打卡页的统计数字都依赖本地数据，服务端渲染时是空状态，水合后才有值；不要为此把整块改成客户端渲染。

### 6.4 已读的 key

- 已读用 `分类/slug` 作 key（`ReadToggle`、`ReadStateSync`、侧栏 `groups[].keys` 都用它）。
- 改分类名或 slug 会让旧记录失效——这也是第 5.3 节第 7 条要谨慎的原因之一。

### 6.5 打卡与日期

- 首页「今日打卡」会新建当天记录。已打卡时点击按钮进入详情。删除记录需在打卡页确认。
- 月历、详情和月度统计随选中日变化。今日任务、本周进度和当前连续天数始终以今天为准。今天尚未打卡时，连续天数从昨天往前计算。
- 编辑和删除弹窗锁定打开时的日期及记录快照。其他标签页改变了同一条记录时，阻止旧弹窗覆盖或删除新记录。编辑时长可留空，或填 0–600 的整数分钟。

### 6.6 备份与存储异常

- `exportStudy()` 生成 JSON，`downloadStudyBackup()` 下载当前快照。主题偏好单独存放，学习备份包含阅读字号。
- 设置页先用 `parseStudyBackup()` 解析和预览，确认覆盖后才调用 `importStudy()`。清空走 `resetStudy()`。导入和清空需要成功写入存储才能替换当前状态。
- `normalize()` 要兼容旧备份缺少的新字段。备份以 `checkins` 对象为基础，校验日期、记录、已读键、任务、计划和偏好。无效备份应提示错误并保留现有数据。
- 读不到旧数据时避免用空记录覆盖原值。日常修改写入失败时只保留在当前页，顶部警告提供导出入口，刷新或跳转前应先保存备份。
- `savedSnapshot` 保留上次成功读取或写入的原始字符串。日常写入前发现存储已变化时，暂停保存并提示冲突，避免用本页草稿覆盖其他页面的新记录。导入与清空属于明确确认后的整份替换。

## 7. 页面与路由规范

| 路由 | 文件 | 说明 |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | 首页：学习看板（`HomeBoard`）+ 分类网格 + 最近更新 |
| `/checkin/` | `src/pages/checkin.astro` | 每日打卡（`CheckInBoard`：月历 + 选中日详情 + 统计 + 最近记录 + 今日任务） |
| `/guide/` | `src/pages/guide.astro` | 指南（纯静态，文案在 `src/data/guide.ts`） |
| `/settings/` | `src/pages/settings.astro` | 设置（`SettingsBoard`） |
| `/notes/<category>/` | `src/pages/notes/[category]/index.astro` | `getStaticPaths` 遍历 `categoryIds`，生成静态列表和分类筛选 |
| `/notes/<category>/<slug>/` | `src/pages/notes/[category]/[slug].astro` | 文章、折叠目录、阅读进度、已读、上一篇和下一篇 |
| `/search/` | `src/pages/search.astro` | Pagefind 全文搜索，支持 `?q=关键词` |
| 其它 | `src/pages/404.astro` | 404 |

### 7.1 base 与链接（常见错误来源）

- 站点部署在子路径 `/learn/` 下，**所有内部链接必须带 base**：

```astro
const base = import.meta.env.BASE_URL.replace(/\/$/, '')
<a href={`${base}/notes/${category}/`}>…</a>
```

- **不要硬编码 `/learn`**，也不要用相对当前路径的 `../` 拼链接。
- 链接以 `/` 结尾（与 Astro 的目录式路由一致）。
- 图片等静态资源：放 `public/`，用 `${base}/文件名` 引用。

### 7.2 新增页面

1. 在 `src/pages/` 新建 `.astro` 文件，文件名即路由（小写，目录用 `[param]` 表示动态段）；
2. 用 `BaseLayout` 包裹，传入标题、描述和当前导航状态，参数见第 7.3 节。
3. 动态路由在页面 frontmatter 里 `export function getStaticPaths()`；
4. 数据一律通过 `src/lib/notes.ts` 的导出（`notes`、`notesOf`、`noteCount`、`categoryIds`、`findNote`、`recentNotes`、`readingMinutes`、`renderNote`）获取，**不要在页面里再写 `import.meta.glob`**；
5. 新页面里若有固定界面元素（导航、按钮、说明），记得加 `data-pagefind-ignore`。

### 7.3 BaseLayout 属性

| 属性 | 默认 | 用途 |
| --- | --- | --- |
| `title` | `Learn` | `<title>` |
| `description` | 一句默认描述 | `<meta name="description">` |
| `barTitle` | `笔记` | 顶栏主标题 |
| `barSub` | 自动生成「N 个分类 · 共 M 篇」 | 顶栏副标题 |
| `activeCategory` | 无 | 侧栏当前分类高亮；该分类会在侧栏展开文章列表 |
| `activeSlug` | 无 | 当前文章 slug，用于在展开的列表里高亮当前文章；只有文章页需要传 |
| `activePage` | 无 | 固定页面标识可选 `home`、`checkin`、`guide`、`settings`、`search` |

### 7.4 分类、目录与滚动

- 分类超过一篇时显示筛选栏。保留 `#category-notes` 下的 `[data-note-key]`、`.note-title` 和 `[data-note-summary]`。筛选组件读取静态行并切换 `hidden`，`ReadStateSync` 单独同步 `data-read`。停用脚本时仍可浏览完整列表。
- 文章目录只渲染一份 `<details>`，带 `data-pagefind-ignore`。宽屏默认展开并固定在右侧，窄屏默认收起。改 `xl` 断点时一并核对 `matchMedia`。
- `BaseLayout` 的「跳到正文」定位到 `main#main-content`。滚动区的 `data-content-scroll` 供 `ReadingProgress` 监听。保留内部滚动和定位上下文，详见第 8.6 节。

## 8. 组件与样式规范（BoardUI）

### 8.1 组件来源

- `src/components/base|application|foundations` 是从 BoardUI 以源码形式复制来的组件。**不要为了「看起来更顺眼」去改它们**；缺组件时优先用 `npx boardui@latest add <name>` 或从旧站 `SimileHub/techlearn` 的 `site/src/components/` 复制，并保持同名同路径。
- `src/components/app/` 是**本站自己的业务组件**，可以改、可以加（清单见第 3.1 节）。需要改导航、侧栏、顶栏时改 `NotesSidebar.tsx` / `NotesTopBar.tsx`，不要再造第三套外壳。
- 页面模板（首页、打卡、列表、文章、搜索、404）在 `src/pages/`，用 Astro 语法写；只有交互控件用 React 组件，并在 Astro 标签上写 `client:load`。
- **不要把文章正文、列表塞进 React 组件**；那会破坏静态 HTML 与 Pagefind 索引。
- BoardUI 的 Pro 组件（contributions-card、task-list、calendar、图表卡片等 30 个）需要许可证，**本项目没有**，不要 import；需要类似效果就用免费组件 + 自己的 `app/` 组件实现（热力图就是这么做的）。

### 8.2 颜色与排版

- 只用语义 token：`text-text-primary/secondary/tertiary`、`bg-background-primary-default`、`bg-background-secondary-default`、`bg-background-tertiary-default`、`bg-background-inner-default`、`border-border-button-default`、`border-separator-border`、`bg-accent-500/600`、`text-accent-500/600`、`text-foreground-icon-secondary/tertiary` 等。
- 不写 hex 或 Tailwind 调色板类（`text-gray-500`、`bg-blue-600`）。分类配置里的 `accent` 是数据，不是样式；分类徽章通过 `widgets.css` 的 `.cat-badge` + `--cat-color` 变量着色。唯一可以写 hex 的地方是 `src/styles/refine.css`（token 覆盖层）。
- 文字只用组合工具类：`text-title-3-semibold`、`text-body-medium`、`text-body-regular`、`text-caption-1-regular`、`text-display-4-semibold` 等。不要自己叠 `text-sm font-medium leading-5`。
- **新增 `text-*` 样式必须同步登记到 `src/utils/cx.ts`**：`tailwind-merge` 不认识自定义的文字工具类，会把它当颜色类删掉。
- 类名合并用 `cx()`；组件内条件类名都用它。
- 圆角：卡片/面板 `rounded-3xl`；输入框、菜单行 `rounded-md` 到 `rounded-xl`；胶囊 `rounded-full`。
- 阴影：卡片 hover 用 `hover:shadow-md`，侧栏用 `shadow-sidebar`，内嵌块用 `shadow-card`（`shadow-nav-selected` 已不再使用：侧栏选中态改成灰底 + 强调色图标）。
- **`src/styles/refine.css` 是 token 覆盖层**（在 `BaseLayout` 里于 `globals` / `note` / `widgets` 之后引入）：把表面收敛成「页面浅蓝灰 / 卡片纯白 / 内嵌块回到页面色」三层；给「圆角 + 次级背景」的卡片统一补 1px 发丝边（`.rounded-3xl.bg-background-secondary-default`、`.rounded-2xl.bg-background-secondary-default`，因此 BoardUI 的统计卡不用改源码）；`--radius-3xl` 收到 `1.25rem`；阴影调轻；ghost 按钮改成透明 + 灰阶悬停；另加选区色与细滚动条。**要调整体观感改这里，不要改 `theme.css` 或 BoardUI 组件源码。**
- 覆盖 token 时**浅色 `:root` 与 `.dark` 两个块必须同时写**：`refine.css` 的 `:root` 排在 `theme.css` 的 `.dark` 之后，两者特异性相同，漏写 `.dark` 会让深色模式退回浅色值（表现为深色下卡片变白）。
- 焦点态：`outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring`。
- 间距用 Tailwind 的间距刻度，优先 `flex/gap`；方向性间距用 `ms/me/ps/pe`，不要用 `ml/mr` 混用。

### 8.3 深色模式

- 深色模式靠 `<html class="dark">` 和 `theme.css` 里 `.dark` 下的语义变量反转；**不要写 `dark:` 前缀**，也不要在组件里判断主题去换颜色。
- 切换组件用 `ThemeToggle`（侧栏底部、`collapsed size="small"`）；它负责写 `boardui:theme` 与过渡动画。
- 不要删除 `BaseLayout` `<head>` 里的主题初始化内联脚本。

### 8.4 字体与图标

- 字体在 `BaseLayout.astro` 的 frontmatter 里 import `@fontsource/inter`（界面/正文）与 `@fontsource-variable/cascadia-code`（代码；VS Code 风格的代码专用等宽字体，Windows 下回退到 Consolas）。字体栈在 `theme.css` 的 `--font-sans` / `--font-mono` 里直接写成 `'Inter'` / `'Cascadia Code Variable'`（不要再引用未定义的 `--font-inter` / `--font-mono-source`）；`note.css` 的 `.note-prose code` 用 `--font-mono` 并设 `font-variant-ligatures: none`，避免 `!=`、`<=`、`->` 被连字改形。
- 图标从 `@remixicon/react` 按需 import 成组件；装饰性图标加 `aria-hidden="true"`。

### 8.5 长文正文样式

- Markdown 渲染后的排版都在 `src/styles/note.css` 的 `.note-prose` 下，改动会影响**所有**文章；改完至少在 3 篇示例文章上检查（公式多的 A-数塔、代码多的 C-搬寝室、有表格的页面），浅色/深色各看一遍。
- 改 `.note-prose` 时同时看 `src/styles/typography.css` 的字号/行高基线，保持「1rem / 1.85 行高」的阅读风格；`overflow-wrap: break-word` 负责长标识符不撑破正文，不要删。
- 现状（改动前先看这里）：
  - 标题：`h2` 带底部细线，`h2` / `h3` 有 `scroll-margin-top`，目录跳转不会被顶栏挡住；
  - 引用块：题目信息卡（左侧 accent 竖线 + 浅底 + `white-space: pre-line` 保留源码换行）；
  - 行内代码：浅底圆角 chip，用 `--font-mono` 且关闭连字；
  - 代码块：`.code-block`（头部语言标签 + 复制按钮）包住 `pre.shiki`，深色模式用 `--shiki-dark` / `--shiki-dark-bg`；
  - 代码区底色由 `refine.css` 的 `--color-note-code-background` / `--color-note-code-head-background` 控制：浅色用第三层表面（Shiki 内联写的 `background-color:#fff` 被 `note.css` 的 `!important` 覆盖），深色跟随 Shiki 主题；**不要在 `highlightCode` 里改底色**。
  - 公式：`.note-prose .katex` / `.katex-display` / `.math-block` 控制字号、居中与横向滚动，`.math-block` 带浅色底。窄屏下行内公式允许过宽的 `.katex-base` 片段单独滚动。
  - 表格：`notes.ts` 的 marked 渲染器为表格添加 `.note-table-scroll`，保留原生表格结构。用大字号预览「E-一个新的斐波那契数列」的九列表格和「X-阿牛的EOF牛肉串」的长数列，可检查局部滚动。
- 不要给文章正文加 `overflow: hidden`、`height` 等会截断内容的样式，也不要给 `.note-prose` 加会裁剪公式的 `overflow`。

### 8.6 布局陷阱（踩过的坑）

1. **滚动容器必须是定位上下文**。外壳是 `h-dvh` + 内部 `overflow-y-auto`；react-aria 的隐藏 `<input>` 是 `position: absolute`，
   如果滚动容器没有 `relative`，它们会相对文档定位、撑高 `document`，浏览器就会去滚 `window` 而不是内容区
   （表现为点不到元素、页面滚出空白）。**在滚动容器上加 `relative`，不要在外壳根节点加 `relative` + `overflow-hidden/clip`**：
   `hidden` 仍可被 `scrollIntoView` 滚动，会把内容顶出视口；`clip` 会让 `scrollIntoView` 直接失败。
2. **网格列要 `minmax(0,1fr)`**。`grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]` 在窄屏下默认是 `auto` 列，
   宽内容（热力图）会把整页撑出横向滚动条。基础列写成 `grid-cols-[minmax(0,1fr)]`。
3. **BoardUI `Input` / `Textarea` 的 `onChange` 参数是字符串值**，不是 DOM 事件：写 `onChange={(value) => setX(value)}`。
   传 `event.target.value` 会让受控值被清空。
4. `SegmentedControl`：`selectedKeys={[key]}` + `onSelectionChange={(keys) => [...(keys as Set<string>)][0]}`。
5. `Button` 用 `disabled`（不是 `isDisabled`）；`ButtonLink` 渲染 `<a>`，可以在 Astro 里无 client 指令静态渲染。
6. `ProgressBar`：`value` / `maxValue` / `valueLabel`；`StatCards`（`application/dashboard/stat-cards.tsx`）依赖 `@/hooks/use-count-up`。
7. 面包屑用 `ChevronRightSmall`（`@/components/foundations/icons/chevrons`）；`Breadcrumb` 组件依赖 `next/link`，不可直接用。
8. **BoardUI 的 `Table` 不能在 Astro 里静态渲染**：它是 react-aria 的集合组件，构建时会报 `cannot be rendered outside a collection`。
   需要表格时用语义化 `<table>` + 语义 token（指南页的「卡壳时先看这里」就是这么做的）。

## 9. 搜索（Pagefind）

- 索引的是**构建后的 HTML**，只有带 `data-pagefind-body` 的页面会被收录——目前只有文章页（`[slug].astro` 的 `<article>`）。
- 侧栏、顶栏、返回链接、搜索组件本身都带 `data-pagefind-ignore`；新增的固定界面元素也要加。
- 构建顺序固定：`astro build` 先产出 HTML，再 `pagefind --site dist --force-language zh` 建索引。**不要拆开单独跑**，也不要直接提交 `dist/`。
- `search.astro` 使用 Pagefind Component UI。`pagefind-component-ui.css` 和 `pagefind-component-ui.js` 都从 `${base}/pagefind/` 加载。`<pagefind-config>` 的 `bundle-path` 指向 `${base}/pagefind/`，`base-url` 指向 `${base}/`，分别用于加载索引和生成结果链接。
- `math.ts` 在 KaTeX 的 `.katex-mathml` 节点上加 `data-pagefind-ignore`。保留读屏所需的 MathML，同时避免搜索摘要混入重复的公式和 LaTeX 源码。
- 搜索组件在 `body` 末尾创建读屏提示。`search.astro` 将提示定位在顶部，防止提示撑高文档。改样式后在搜索结果和空结果两种状态下检查滚动区。
- `--force-language zh` 负责中文分词；改语言要同步 README 和本文档。
- `Ctrl+K` 或 `⌘K` 打开搜索，已在搜索页时聚焦输入框。关键词写入 `?q=`，使用 `history.replaceState` 避免每次输入都新增历史记录。刷新或从文章返回可恢复关键词。
- 无匹配、脚本不可用或索引加载失败时保留静态分类入口。改完笔记要**重新 build** 才能搜到，`npm run dev` 不生成索引，全文搜索以构建后运行 `npm run preview` 的结果为准。
- 首页、打卡页的统计数字**不**进索引（它们来自 localStorage，且整页没有 `data-pagefind-body`）。

## 10. 命令与验证

```bash
npm ci             # 按 package-lock.json 安装依赖，和 CI 一致
npm run dev        # 开发服务器，默认 http://localhost:4321/learn/
npm run typecheck  # astro sync + tsc --noEmit，检查 .ts 和 .tsx，未覆盖 .astro 模板
npm test           # Node 24 原生 node --test，覆盖学习数据和数学渲染
npm run build      # astro build + pagefind，产物在 dist/
npm run audit      # 只读 content/ 和 dist/，先 build
npm run check      # 依次运行 typecheck、test、build、audit，任一步失败即停止
npm run preview    # 本地预览构建产物
```

- Node 用 24；CI 同样用 24。Windows 上如果 PowerShell 拦 `npm.ps1`，用 `npm.cmd`。
- 如遇沙箱/权限导致 Astro 遥测写 `%APPDATA%` 失败，可临时设 `ASTRO_TELEMETRY_DISABLED=1`。
- `npm run check` 与 CI 使用相同的检查顺序，已含 `npm run build`。Node 测试覆盖备份、存储失败、多标签同步、跨日计划和数学排版规则。改完必须自己跑一遍第 10.1 节的清单，尤其是 `.astro` 模板和浏览器交互。
- `npm run audit` 执行 `scripts/audit-notes.mjs`。它对照 Markdown 路由、文章 HTML 和 Pagefind 的 `languages.zh.page_count`，分别统计行内公式、展示公式和代码块。
  - **必须修**会使脚本以 1 退出。包括缺标题、重复 slug、超一级目录、文章缺失或多余、缺正文或索引标记、中文索引篇数不符，也包括 KaTeX 报错、未高亮或缺头部的代码块、正文出现 h1、标题含公式、残留 LaTeX 命令和样例未用代码块。
  - **建议人工确认**列出疑似样例的行内代码、超长代码行和同段成对的 `$` 等。逐项结合上下文判断，保留正文中合理的输入结束标记等短例子。

### 10.1 提交前检查清单

1. 跑 `npm run check`。确认类型检查和测试通过，`npm run build` 退出码为 0 并生成 Pagefind 索引，`npm run audit` 没有「必须修」项。
2. `npm run preview` 下检查：
   - `/learn/`、`/learn/checkin/`、`/learn/guide/`、`/learn/settings/`、`/learn/notes/<分类>/`、文章页、`/learn/search/` 都能打开；
   - 设置页能切主题、阅读字号和每周目标（1–7 天），能导出备份。导入前可比较当前数据与备份摘要，取消或选择无效文件后原数据保持不变。
   - 首页问候语、今日计划圆环、指标行、继续阅读、今日计划、52 周热力图渲染正常。已打卡时点击按钮打开详情。
   - 文章页点「标记已读」后侧栏「已读/总数」更新。分类页能组合筛选标题、摘要和阅读状态，空结果可清除筛选。
   - 打卡页能打卡、补卡、编辑和确认删除，任务能增删、勾选，刷新后数据还在。切换月份和点最近记录时，月历与详情日期一致。
   - 窄屏（<1024px）顶栏菜单能打开抽屉，当前文章高亮，抽屉里的主题切换可用。试用键盘「跳到正文」和窄屏折叠目录，确认锚点及阅读进度正常。
   - 深色模式切换正常（侧栏底部按钮）；
   - 页面**没有横向滚动条**，浏览器滚轮只滚内容区（`document.documentElement.scrollHeight === innerHeight`）；
   - `/learn/search/` 能搜到新文章（**先 build 再 preview**），打开结果链接后仍在 `/learn/` 下，返回时能恢复关键词。无结果时可按分类浏览。
   - 公式页正常显示：行内/展示公式都按数学排版、没有 `katex-error`；样例输入/输出是代码块而不是行内代码；
   - 代码块有语言标签与彩色高亮，浅色和深色两套配色都对，复制成功显示「已复制」，失败时能看到手动复制提示。
   - 不存在的路径显示 404 页；
   - 浏览器控制台没有 error；
3. `git status --short` 只包含预期文件；不应出现 `dist/`、`.astro/`、`node_modules/`、截图等；
4. `content/` 里没有重复 `slug`（同一分类）、没有缺 `title` 的文章；
5. 测试优先使用独立预览端口或独立浏览器环境。清理自己写入的打卡、计划、任务和已读数据，保留用户原有记录。

## 11. 部署

- `.github/workflows/pages.yml` 在推送到 `main` 或手动触发时执行 `npm ci` → `npm run check` → 上传 `dist` → `actions/deploy-pages`。检查失败时停止发布。
- GitHub 仓库 Settings → Pages → **Source 必须是 GitHub Actions**（选「Deploy from a branch」会发错目录：仓库根没有 `index.html`）。
- 仓库名与 `astro.config.mjs` 的 `base` 必须对应：仓库叫 `learn`，`base: '/learn'`，`site: 'https://similehub.github.io'`。**改仓库名要同步改 `base`**，否则所有资源 404；同时更新 README 和本文档里的地址。
- 不要提交 `dist/`；`package-lock.json` 必须提交，CI 用 `npm ci` 严格按锁文件安装。
- 如果首次推送时 Pages 还没开启，workflow 的 `configure-pages` 可能失败；在 Settings 里把 Source 设成 GitHub Actions 后重新运行即可（`Re-run all jobs`）。
- 不要改动 workflow 里的权限块（`contents: read`、`pages: write`、`id-token: write`）和 `environment: github-pages` 配置。

## 12. Git 规范

- 分支：`main`。
- 提交信息用中文；一条提交只做一件事；前缀用 `feat:` / `fix:` / `docs:` / `chore:` / `refactor:` / `style:`。
- 不要提交 `node_modules/`、`dist/`、`.astro/`、`.npm-cache/`、本地截图与临时文件。
- `.gitignore` 忽略根目录的 `screenshots/`、`tmp/`、测试产物，以及设置页下载的 `learn-study-YYYY-MM-DD*.json` 个人备份。修改忽略规则时可用 `git check-ignore -v --no-index <路径>` 核对命中规则，并用 `git ls-files -ci --exclude-standard` 检查已跟踪的文件。
- 不要 `git push`、不要改 GitHub 仓库设置、不要创建 PR，除非用户明确要求（推送一般由用户在 VSCode 里完成）。
- 不要 amend / force-push 已有提交。
- 文件用 LF 换行；Windows 的 `core.autocrlf` 可能在 `git add` 时打印 CRLF 警告，可忽略。

## 13. 常见任务做法

### 加一篇笔记

1. 在 `content/<分类>/` 新建 `<文件名>.md`（文件名即默认 slug；命名规则见 5.1–5.3），写 frontmatter 与正文；
2. 标题从 `##` 起；样例/代码用三个反引号的围栏代码块；公式用 `$...$` / `$$...$$`（老笔记的反引号公式自动识别）；
3. 跑 `npm run build`（必要时 `npm run preview`）确认页面、公式、Pagefind 索引都正常；只写文件不 build 不算完成；
4. 提交（内容变更）；按第 10.1 的清单核对。

### 加一个分类

1. 新建 `content/<英文名>/` 并放文章；
2. 可选：`src/data/categories.ts` 补 `title` / `order` / `description` / `accent`；
3. 首页、侧栏、搜索会自动出现，无需改页面代码。

### 改侧栏或顶栏

- 改 `src/components/app/NotesSidebar.tsx`、`NotesTopBar.tsx`；保持与旧站相同的结构和 class 约定。
- `BaseLayout` 为所有分类提供 `groups[].keys`（`分类/slug`）用来统计已读，只给当前分类传 `groups[].notes`（`{ slug, title }[]`）。桌面侧栏和顶栏抽屉都要传 `activeSlug`。改 `NavGroup` 结构时一起核对 `BaseLayout`、`NotesSidebar` 和 `NotesTopBar`。
- 不要改 `BaseLayout.astro` 里的三段式结构（侧栏 + 顶栏 + 滚动区）除非用户要求。

### 加一个页面

- 见第 7.2 节；页面要能通过 `npm run build`，并在第 10.1 的清单里加上它。

### 改学习记录（打卡 / 已读 / 任务）

- 改 `src/lib/study.ts`（数据结构、读写、统计）+ 对应的 `app/` 组件；**不要**在组件里直接碰 `localStorage`。
- 新增字段时记得在 `normalize()` 里做容错，老数据不能崩。修改备份或存储逻辑时同步核对 `tests/study.test.mjs`，确认旧备份能恢复、损坏的备份不会覆盖当前记录。

### 改正文样式

- 只改 `src/styles/note.css` 的 `.note-prose` 规则，并在 3 种示例文章上检查；
- 不要改 `typography.css` 里的全局文字类，除非确认所有页面都接受。
- 改完跑 `npm run build && npm run audit`，再看浅色/深色各一页。

### 升级依赖

1. 按第 2 节核对兼容版本，用 `npm install <pkg>@<version>` 同步更新 `package.json` 和锁文件。
2. 跑 `npm run check`（含 `npm run build`）并按第 10.1 节验证。大版本升级同时更新本文件第 2 节。

## 14. 禁止清单

- [ ] 不要手改或提交 `dist/`、`.astro/`；不要提交 `node_modules/`
- [ ] 不要在页面里硬编码 `/learn`，不要漏掉 base；链接结尾用 `/`
- [ ] 不要在页面里重复 `import.meta.glob` 读内容；统一走 `src/lib/notes.ts`
- [ ] 不要自绘 BoardUI 组件替代现成的 `base/` 组件；不要引入第二套 UI/样式库
- [ ] 不要写 hex/调色板类、`dark:` 前缀、拼装字号工具类
- [ ] 不要改已有分类目录名或 slug（会改 URL、会让已读记录失效）；改前先确认用户要求
- [ ] 不要改 `BaseLayout` 的主题初始化脚本、base 计算方式、字体导入
- [ ] 不要把 `relative` / `overflow-hidden` / `overflow-clip` 加到外壳根节点（见第 8.6 节第 1 条）
- [ ] 不要在组件里直接写 `localStorage`；统一走 `src/lib/study.ts`
- [ ] 不要在 Markdown 里写脚本；不要让正文依赖客户端渲染
- [ ] 不要改 GitHub Pages 设置或 workflow 权限；不要 push（除非用户要求）
- [ ] 不要跨仓库改旧站 `SimileHub/techlearn`
- [ ] 不要跳过 `npm run build` 就提交/宣告完成

## 15. 已知限制与注意

- 已有 Node 原生测试和 TypeScript 检查。浏览器交互仍需手动验收。尚未配置 ESLint 或 Prettier，添加时需同时更新本文件与 README。
- 学习记录只在本地浏览器：换设备、换浏览器、清站点数据都会丢；设置页已有导出 / 导入 / 清空，但不要把本地存储当作账号数据。
- 数学公式的反引号自动识别是启发式的：C 代码、伪代码、代码风格标识符会保持等宽；公式里混排的中文会自动包进 `\text{...}` 再排版；需要严格排版时请改写为显式 `$...$` / `$$...$$`。显式公式里的中文仍需自己写 `\text{...}`。
- `import.meta.glob` 用 `eager: true` 在构建时读取所有正文。浏览器按路由加载各自的静态 HTML。笔记量大时先测构建耗时和内存，再考虑拆分或迁移到 Astro content collections，并重新评估 Pagefind 索引。
- 开发服务器不生成 Pagefind 索引。搜索异常时先按第 9 节核对构建顺序、索引路径和结果链接。
- 日期由 gray-matter 解析；`date: 2026-12-14` 不加引号时会被解析为 Date，代码已兼容，但规范要求带引号。
- 分类的 `accent` 字段目前用于分类徽章（`.cat-badge`）与首页分类卡；别处要用需在组件里显式实现。
- 旧站与本项目共用 BoardUI 组件源码，但各自独立演进；把旧站组件复制过来时，连带检查它依赖的工具与样式是否也一起带过来（例如 `StatCards` 依赖 `@/hooks/use-count-up`）。

## 16. 参考资料

- `README.md`：使用说明、结构、部署。
- 旧站仓库 `SimileHub/techlearn`：`site/AGENTS.md`（BoardUI 规则来源）、`site/src/components/app/`（外壳参考实现）。
