# Learn · 技术栈学习册（站点）

面向「用 AI 开发时不卡壳」的中文学习站：10 个主流技术栈，每册 8–9 章（含「零基础预备」与「术语表」），目标是建立基本认知，而不是成为专家。

- 内容来自上级目录 `../NN-*/docs/*.typ` 的 10 本 Typst 学习册，由脚本转换成结构化 JSON；
- 「和 AI 协作时」、提示词模板、自测题与学习指南是网站补充的手写内容；
- 界面使用 BoardUI 源码组件与语义设计变量，支持深色模式与移动端抽屉；
- 学习状态（打卡、进度、笔记、卡片）只保存在浏览器本地，不上传。

## 快速开始

### 直接阅读（不需要安装）

构建产物是一个自包含的单文件，双击即可打开：

```text
site/dist/index.html
```

路由是 hash 路由，从磁盘打开也能深链接，例如 `site/dist/index.html#/stack/react-vite/model`。

### 本地开发

```bash
cd site
npm install
npm run dev      # 开发服务器，默认 http://localhost:5173
```

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 生产构建，输出 `dist/index.html`（单文件）与 `dist/favicon.svg` |
| `npm run preview` | 本地预览构建产物 |
| `npm run content` | 从上级目录的 Typst 手册重新生成 `src/data/content.json` |

环境要求：Node.js `^20.19.0 || >=22.12.0`（Vite 8 的要求）。本机验证环境为 Node 24.19.0、npm 11.17.0。

> Windows PowerShell：如果执行策略拦截 `npm.ps1`，改用 `npm.cmd install`，或
> `node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run build`。

## 功能

| 页面 | 路由 | 内容 |
| --- | --- | --- |
| 今日 | `#/` | 问候语、打卡入口、进度环、统计卡、继续学习、今日计划、五阶段学习路线、打卡热力图 |
| 技术栈 | `#/stacks` | 10 个技术栈的分类筛选、关键词筛选、阅读进度条 |
| 技术栈总览 | `#/stack/<id>` | 定位、示例项目、章节列表、和 AI 协作时、提示词模板、自测题、练习清单 |
| 章节阅读 | `#/stack/<id>/<chapterId>` | 正文、提示框、流程图、代码高亮与复制、表格、目录、悬停名词解释、章节笔记、标记已读、上下章导航 |
| 打卡 | `#/checkin` | 月历、连续天数、最长连续、累计打卡、里程碑、补卡、编辑与删除、最近记录 |
| 复习 | `#/review` | 翻转卡片、间隔重复、卡片范围筛选、全部卡片列表 |
| 指南 | `#/guide` | 三步用法、六条 AI 协作原则、常见卡壳场景、每个技术栈一句话 |
| 设置 | `#/settings` | 主题、阅读字号、每日目标、导出 / 导入 / 清空数据 |

- **搜索**：按 ⌘K / Ctrl+K 打开命令面板，可搜技术栈、章节、术语与命令、练习。
- **复习卡片键盘操作**：空格或 Enter 翻面，`1` 记为「重来」，`2` 记为「记住了」。
- **悬停名词解释**：正文里带虚线下划线的名词，鼠标移上去（或键盘聚焦后按 Enter）就在右侧显示一句话解释、详细解释与常见误区；窄屏改为底部卡片，按 Esc 或关闭按钮收起。名词来自每册的「术语表」附录，「术语表」章节本身是带筛选框的卡片视图。

## 内容

### 自动生成：`src/data/content.json`

由 `scripts/build-content.mjs` 解析上级目录的 `../NN-*/docs/*.typ` 生成，**不要手改 JSON**。改内容请改 Typst 手册，然后在 `site/` 内执行：

```bash
npm run content                           # 重新生成 content.json
node scripts/build-content.mjs --report   # 同时打印每册摘要
node scripts/build-content.mjs --only=react-vite --dry --report   # 只解析一册，且不写文件
```

脚本读取上级目录的手册，所以必须在 `site/` 内执行，并保持上级目录结构不变。

当前规模（生成于 2026-12-10）：

| 项目 | 数量 |
| --- | --- |
| 技术栈 | 10 |
| 章节 | 87 |
| 正文字数 | 约 8.7 万字 |
| 预计阅读时长 | 约 275 分钟 |
| 代码块 | 76 |
| 表格 | 75 |
| 提示框 | 166 |
| 流程图 | 15 |
| 动手练习 | 43 |
| 复习卡片 | 113 |
| 术语表名词 | 211 |

每册 8–9 章，顺序是：零基础预备 → 技术栈全景 → 核心心智模型 → Demo 解剖（可选）→ 运行与调试 → 常见坑 → 学习路线 → 附录速查 → 术语表；个别册目略有增减。

### 手写：`src/data/ai-kit.js`

- `AI_KIT`：每个技术栈的「和 AI 协作时」（该怎么说、该查什么）、提示词模板、3 道自测题（共 30 题）；
- `GUIDE`：三步用法、六条协作原则、六个常见卡壳场景。

## 学习数据

全部状态保存在浏览器 `localStorage` 的单个键 `learn-site:state:v1`：

| 字段 | 含义 |
| --- | --- |
| `checkins` | `YYYY-MM-DD` → 打卡记录（时长、笔记、读了哪些章节） |
| `read` | `stackId/chapterId` → 已读日期 |
| `tasks` | 练习完成情况 |
| `quiz` | 每册自测题得分 |
| `cards` | 卡片间隔重复状态（等级、下次复习日期、见过次数） |
| `notes` | `stackId/chapterId` → 章节笔记 |
| `last` | 最近阅读位置 |
| `settings` | 阅读字号（sm / md / lg）、每日目标（1–4 章） |

- 间隔重复：记住则等级 +1，间隔依次为 1 / 3 / 7 / 14 / 30 天；没记住则等级归零，当天再出现。
- 不上传、不跨设备同步。换设备或清理浏览器数据前，在「设置」页导出备份（`learn-progress-YYYY-MM-DD.json`），再到另一台设备导入。
- 从 `file://` 打开的页面与 `http://localhost:5173` 的页面属于不同来源，`localStorage` 互不相通。

## 目录结构

```text
site/
├─ index.html
├─ vite.config.js              # base: './'，单文件构建
├─ scripts/build-content.mjs   # Typst 手册 → content.json
├─ src/
│  ├─ main.jsx / App.jsx       # 入口与路由分发
│  ├─ data/content.json        # 生成内容（勿手改）
│  ├─ data/ai-kit.js           # 手写：AI 协作、自测题、指南
│  ├─ lib/                     # router / store / progress / content / glossary / date / highlight / clipboard
│  ├─ pages/                   # 7 个页面
│  ├─ components/app/          # 侧边栏、顶栏、命令面板、名词解释面板、打卡弹窗、复习卡片等
│  ├─ components/reader/       # 富文本、术语标注、术语表视图、代码块、表格、提示框、流程图
│  ├─ components/base|application|foundations/   # BoardUI 源码组件
│  └─ styles/                  # theme / typography / globals / app
└─ dist/                       # 构建产物（被 .gitignore 忽略）
```

## 设计与实现说明

- **BoardUI**：组件以源码形式放在 `src/components/`，通过 `@/` 别名引用；颜色只用语义变量（`text-text-primary`、`bg-background-secondary-default`、`accent-*` 等），深色模式靠 `<html>` 上的 `.dark` 切换。规则见 `AGENTS.md`。
- **侧边栏**：BoardUI 官方侧边栏模板依赖 `next/link`、`next/navigation`，在 Vite 项目中无法编译，因此按其公开样式配方自行实现。
- **强调色**：每册使用手册封面的强调色，通过 `buildCustomRamp` 生成 11 级色阶，只影响直接引用 `accent-*` 的局部标记。
- **字体**：自托管 `@fontsource/inter` 与 `@fontsource/jetbrains-mono`，不依赖 Google Fonts。
- **路由**：自写 hash 路由（`src/lib/router.jsx`），从磁盘打开时深链接可用，也不需要服务端 rewrite。
- **构建**：`vite-plugin-singlefile` 把脚本与样式内联进 `index.html`；`base: './'` 让站点可以放在任意子路径。

## 发布

`dist/index.html` 是自包含单文件（约 2.0 MB），放到任意静态托管即可（GitHub Pages、对象存储、Netlify 等），不需要服务端配置。

`dist/` 被 `.gitignore` 忽略，仓库里不含构建产物。发布前先执行 `npm run build`；如果确实要把构建结果提交进仓库，使用 `git add -f site/dist/index.html`。

## 已知限制

- 学习数据只存在当前浏览器，没有账号与云同步。
- 内容定位是入门认知，不追求技术深度；Go / Spring Boot / Flutter / PyTorch / LangChain 的 demo 在本机没有对应工具链，未做运行验证（沿用上级手册的标注）。
- 没有自动化测试；验证方式是构建加浏览器走查（桌面端与移动端抽屉、主题切换、搜索、打卡、复习、悬停名词解释等，控制台 0 error / warning）。
- 名词高亮是「正文里每一处出现都标」，核心名词（如 FastAPI、Widget、向量）在单册里会出现十几到二十几次；到处都出现的泛用词（状态、组件、接口等）已在生成阶段排除。
