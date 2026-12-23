# Learn 笔记站

[在线阅读](https://similehub.github.io/learn/) · [浏览题解](https://similehub.github.io/learn/notes/HUSTOJ/) · [全文搜索](https://similehub.github.io/learn/search/) · [开发规范](AGENTS.md)

用 Markdown 写笔记，用文件夹组织分类。Astro 在构建时生成正文、目录和分类列表，Pagefind 为文章建立中文索引。阅读进度、打卡和学习计划由浏览器在本地管理，无需账号或后端服务。

| 分类 | 篇数 | 内容 |
| --- | ---: | --- |
| [AI](content/ai/) | 1 | 大模型与使用方法 |
| [HUSTOJ](content/HUSTOJ/) | 63 | BUPT_ICPC 入门题目集 1–3，含解题思路、数学原理和 C 语言实现 |

## 本地运行

使用 **Node.js 24 和 npm 11**。在仓库根目录安装锁文件指定的依赖，启动开发服务器。

```bash
npm ci
npm run dev
```

打开 [本地首页](http://localhost:4321/learn/)。如果端口被占用，以终端输出为准，地址要保留 `/learn/`。Windows PowerShell 如果拦截 `npm.ps1`，可改用 `npm.cmd`。

**验证搜索或准备提交时**，停止开发服务器，依次执行以下命令。

```bash
npm run check
npm run preview
```

打开终端给出的预览地址，试着搜索「数塔」，进入文章，再后退检查关键词。开发服务器不会生成 Pagefind 索引。每次修改内容后，重新构建才能在预览中搜到新内容。

## 阅读与学习记录

| 想做什么 | 在哪里操作 |
| --- | --- |
| 安排今天的学习 | 首页可直接阅读推荐笔记，或把当前笔记和「接下来读」中的文章加入今日计划。圆环显示计划完成情况，热力图覆盖含本周在内的 52 周。 |
| 找一篇题解 | 在多篇笔记的分类里组合筛选标题、摘要和已读状态。按 `Ctrl+K` 或 `⌘K` 搜索全文，搜索链接可保留 `?q=关键词`。 |
| 读完一篇 | 在文章页查看目录和阅读进度、复制代码、标记已读或打卡。宽屏目录固定在右边，窄屏点击「目录」展开。 |
| 补记或更正 | 在「每日打卡」选择日期，补卡、编辑或确认删除。时长可留空，或填 0–600 的整数分钟，0 表示未计时。 |
| 调整偏好 | 「设置」可切换主题、调整正文字号、修改每周目标（1–7 天）。每周从周一开始，日期按设备本地时间计算。 |

**今日计划和今日任务分开保存。** 首页计划的条目每天保留，次日重置勾选状态。打卡页的任务按日记录。已读、打卡和完成任务互相独立。

### 换设备前先导出备份

学习数据保存在当前浏览器的 `localStorage` 中，键名为 `learn:study`。不同设备、浏览器、域名或端口之间不会自动同步。清理站点数据或关闭无痕窗口可能丢失进度。

1. 在「设置 → 学习数据」选择「导出备份」，保存 `learn-study-YYYY-MM-DD.json`。备份包含打卡、已读、计划、任务、每周目标和阅读字号。主题偏好 `boardui:theme` 单独保存。
2. 在目标浏览器先备份现有数据，再选择「导入备份」。核对当前记录和文件摘要，确认后会**整份覆盖**。取消或文件校验失败时，已有记录保持不变。
3. 如果页顶提示保存失败或出现冲突，先用提示旁的「导出备份」保存当前页的修改，再刷新查看已存记录。备份含个人备注，请妥善保管。

## 写一篇笔记

在 `content/<分类>/<文件名>.md` 新建文件即可。分类只支持一级目录，区分大小写。新分类可在 [categories.ts](src/data/categories.ts) 登记显示名、顺序、介绍和强调色。未登记时使用目录名，放在 `content/` 根目录的文章归入「未分类」。

下面的示例可用作 `content/algorithms/sum.md` 的起点。

````markdown
---
title: 前 n 个正整数的和
date: '2026-12-15'
summary: 用首尾配对求和，避免逐项累加。
tags: [数学, C]
order: 1
---

## 思路

把 $1$ 到 $n$ 的序列正写和倒写各一次，每列之和都是 $n+1$。

$$
S_n = \frac{n(n+1)}{2}
$$

## 示例

### 样例输入

```text
5
```

### 样例输出

```text
15
```

## C 语言实现

```c
long long sum(int n) {
    return (long long)n * (n + 1LL) / 2;
}
```
````

| 字段 | 写法与作用 |
| --- | --- |
| `title` | 填写非空标题。渲染缺省时会回退到文件名，提交前审计会拦截缺失或空白标题。 |
| `date` | 可选，使用带引号的 `'YYYY-MM-DD'`。省略时不显示日期。 |
| `summary` | 建议用一句话说明内容。列表、分类筛选和文章头部都会使用。 |
| `tags` | 可选的字符串数组，用于展示。 |
| `order` | 分类内按数字升序排列，默认 0。同序时按标题排序。 |
| `slug` | 默认使用去掉 `.md` 的文件名，可在发布前指定。同一分类内须唯一。 |

### 保持链接和排版稳定

- **保留已有分类目录名和 slug**。它们既决定 `/learn/notes/<分类>/<slug>/`，也是已读记录和计划链接的标识。普通笔记建议用英文小写加连字符，HUSTOJ 沿用 `A-数塔.md` 这样的文件名。三个题目集 1308、1309、1310 的 `order` 分别为 1–25、26–43、44–63。
- 正文从 `##` 开始。二、三级标题会生成目录，标题里避免公式。源码换行会保留，自然段无需手动折行。不要在笔记里写脚本。
- 新公式优先用 `$...$` 或独占一段的 `$$...$$`。需要文字时用 `\text{...}`，特殊字符按 LaTeX 规则转义。旧题解保留反引号公式自动识别，若识别不准，改用显式公式。
- 样例和代码用三个反引号围栏，围栏独占一行，前后留空行并标明 `text`、`c` 等语言。代码块由 Shiki 高亮，不参与公式转换。
- 图片放在 [public/](public/) 下，预览时检查资源地址含站点子路径。页面组件从 `import.meta.env.BASE_URL` 取路径。文章正文和列表保持静态 HTML，供 Pagefind 索引。

## 开发与检查

修改前请阅读 [AGENTS.md](AGENTS.md)。这里只维护 [SimileHub/learn](https://github.com/SimileHub/learn)，旧站 `SimileHub/techlearn` 独立维护。

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 本地开发，预览文章和页面改动 |
| `npm run typecheck` | 执行 `astro sync` 和 `tsc --noEmit`，检查 `.ts` 和 `.tsx`，不覆盖 `.astro` 模板类型 |
| `npm test` | 使用 Node 原生测试验证备份、存储失败、跨页同步、跨日计划和公式排版 |
| `npm run build` | 生成静态页面，随后用 Pagefind 的 `--force-language zh` 生成中文索引 |
| `npm run audit` | 只读检查 Markdown、构建后的文章与中文索引，需要先构建 |
| **`npm run check`** | 与 CI 一样依次运行类型检查、测试、构建和内容审计，任一步失败即停止 |
| `npm run preview` | 通过 HTTP 预览现有 `dist/`，包含完整搜索功能 |

审计中的「必须修」会阻止发布。「建议人工确认」需要结合原文判断，例如正文中的输入结束标记可能被识别成样例。提交前在预览中检查桌面和窄屏、浅色和深色、搜索结果链接、公式、代码复制与打卡。完整清单见 [开发规范第 10 节](AGENTS.md#10-命令与验证)。

### 从哪里改起

| 范围 | 入口 |
| --- | --- |
| 内容与排版 | [笔记源文件](content/)、[Markdown 解析与高亮](src/lib/notes.ts)、[KaTeX 公式](src/lib/math.ts)、[正文样式](src/styles/note.css) |
| 路由与布局 | [Astro 页面](src/pages/)、[全站布局](src/layouts/BaseLayout.astro)、[搜索页](src/pages/search.astro) |
| 学习记录 | [数据读写与日期计算](src/lib/study.ts)、[交互组件](src/components/app/) |
| 外观 | [全站主题覆盖](src/styles/refine.css)、[看板与小部件](src/styles/widgets.css)。沿用 Tailwind v4 和 BoardUI，字体自托管。 |
| 验收 | [自动化测试](tests/)、[内容审计脚本](scripts/audit-notes.mjs)、[忽略规则](.gitignore) |

`content/` 是笔记的唯一来源。`dist/`、`.astro/` 和 `node_modules/` 由工具生成。临时截图可放在仓库根目录的 `screenshots/`，其他临时文件放 `tmp/`。提交前用 `git status --short` 核对改动，保留 `package-lock.json`，避免提交个人备份。

## 部署

[GitHub Actions 工作流](.github/workflows/pages.yml) 在推送到 `main` 或手动触发时运行 `npm ci` 和 `npm run check`。通过后上传 `dist/` 并发布到 [GitHub Pages](https://similehub.github.io/learn/)。

仓库 Settings → Pages → Source 选择 **GitHub Actions**。[astro.config.mjs](astro.config.mjs) 中的 `site` 为 `https://similehub.github.io`，`base` 为 `/learn`。若仓库改名，需一并核对站点子路径、资源与搜索结果链接。
