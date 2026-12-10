# Learn · 十本技术栈学习册

用 AI 写代码时最容易卡住的地方，往往不是语法，而是「不知道它在干什么」。这个项目按这一点组织：选了 10 个主流技术栈，每个配一份能跑的最小 demo 和一本中文手册，再用一个网页把 10 本手册串成一条学习路线。

目标是建立基本认知——知道这个技术栈解决什么问题、代码长什么样、新手会卡在哪——不追求把人培养成专家。

## 内容

| 部分 | 位置 | 说明 |
| --- | --- | --- |
| 10 个技术栈 | `01-react-vite/` … `10-langchain-rag/` | 每册含 `demo/`（源码）、`docs/<名字>.typ`（手册源文件）、`docs/<名字>.pdf`（编译成品）、`README.md`（运行、验证、练习） |
| 学习站 | `site/` | Vite + React 单页应用，把 10 本手册转成可读、可打卡、可复习的网页 |
| 排版主题 | `_shared/theme.typ` | 10 本手册共用；各册 `docs/theme.typ` 是同一份文件的副本 |

规模（由 `site` 的生成脚本统计于 2026-12-10）：

| 指标 | 数量 |
| --- | --- |
| 技术栈 / 章节 | 10 册 / 87 章 |
| 正文字数 | 约 8.7 万字 |
| 预计阅读时长 | 约 275 分钟 |
| 代码块 / 表格 / 提示框 / 流程图 | 76 / 75 / 166 / 15 |
| 动手练习 / 复习卡片 / 术语表名词 / 自测题 | 43 / 113 / 211 / 30 |

每册的章节顺序基本一致：零基础预备 → 技术栈全景 → 核心心智模型 → Demo 解剖（可跳过）→ 运行与调试 → 常见坑 → 学习路线 → 附录速查 → 术语表。

## 快速开始

### 只想读：构建一次，之后离线打开

仓库不含构建产物（`site/dist/` 被忽略）。第一次先构建：

```bash
cd site
npm install
npm run build
```

之后双击 `site/dist/index.html` 即可，它是一个自包含的单文件（约 1.9 MB），不依赖服务器。路由是 hash 路由，从磁盘打开也能直接跳到某一章：

```text
site/dist/index.html#/stack/react-vite/model
```

### 在本地开发学习站

```bash
cd site
npm install
npm run dev      # http://localhost:5173
```

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 生产构建，输出单文件 `dist/index.html` |
| `npm run preview` | 预览构建结果 |
| `npm run content` | 从 `../NN-*/docs/*.typ` 重新生成 `src/data/content.json` |

> Windows PowerShell 如果执行策略拦截 `npm.ps1`，改用 `npm.cmd`，或
> `node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run dev`。

### 只跑某一份 demo

先 `cd` 进对应册的 `demo/`，再执行启动或测试命令：

| 册 | 技术栈 | demo | 启动 | 测试 |
| --- | --- | --- | --- | --- |
| 01 | React + Vite | 习惯打卡 | `npm run dev` | `npm run build` 含类型检查 |
| 02 | Vue + Vite | 轻记账 | `npm run dev` | `npm run build` 含类型检查 |
| 03 | Next.js | 留言墙 | `npm run dev` | `npm run typecheck` |
| 04 | Node + Express | 书籍 API | `npm run dev` | `npm test` |
| 05 | Python + FastAPI | 任务 API | `uvicorn app.main:app --reload` | `pytest -q` |
| 06 | Go + Gin | 书籍 API | `go run .` | `go test ./...` |
| 07 | Spring Boot | 书籍 API | `mvn spring-boot:run` | `mvn test` |
| 08 | Flutter | 今日习惯 | `flutter run` | `flutter test` |
| 09 | PyTorch | 双月分类 | `python train.py` | 无 |
| 10 | LangChain RAG | 离线知识库问答 | `python rag.py` | 无 |

Python 三册建议先建虚拟环境（`python -m venv .venv` 并激活，再 `pip install -r requirements.txt`）。每个 demo 的完整步骤、端口和练习都写在各册的 `README.md` 里。

## 目录结构

```text
Learn/
├─ 01-react-vite/                # 每个技术栈一册
│  ├─ demo/                      # 可运行的最小项目
│  ├─ docs/
│  │  ├─ react-vite.typ          # 手册源文件（Typst）
│  │  ├─ react-vite.pdf          # 编译好的手册
│  │  └─ theme.typ               # 排版主题，_shared/theme.typ 的副本
│  └─ README.md                  # 这一册怎么跑、验证到哪一步、练习
├─ 02-vue-vite/ … 10-langchain-rag/   # 同上，共 10 册
├─ _shared/
│  └─ theme.typ                  # Typst 主题的主副本
├─ site/                         # 学习站（Vite 8 + React 19 + Tailwind v4）
│  ├─ scripts/build-content.mjs  # Typst 手册 → content.json
│  ├─ src/data/content.json      # 由脚本生成，勿手改
│  ├─ src/data/ai-kit.js         # 手写：AI 协作提示词、自测题、指南
│  └─ dist/index.html            # 构建产物（不进仓库，本地 build）
├─ README.md
└─ .gitignore
```

## 十个技术栈

| 册 | 技术栈 | 角色 | demo | 关键版本 |
| --- | --- | --- | --- | --- |
| 01 | React + Vite | 前端 SPA | 习惯打卡 | React 19.3 / Vite 8 / TypeScript 5.9 |
| 02 | Vue + Vite | 前端 SPA | 轻记账 | Vue 3.5 / Pinia 4 / Vite 8 |
| 03 | Next.js | 全栈 React | 留言墙 | Next.js 16.5 / React 19 |
| 04 | Node + Express | 后端 REST | 书籍 API | Node 24 / Express 5.3 |
| 05 | Python + FastAPI | 后端 API | 任务 API | FastAPI 0.166 / Pydantic 2.14 / SQLite |
| 06 | Go + Gin | 编译型后端 | 书籍 API | Go 1.25 / Gin 1.11 |
| 07 | Spring Boot | 企业级 Java | 书籍 API | Java 21 / Spring Boot 3.5.16 |
| 08 | Flutter | 跨平台 UI | 今日习惯 | Flutter 3.x / Dart 3.9 / Material 3 |
| 09 | PyTorch | 深度学习 | 双月分类 | PyTorch 2.15 / NumPy 2.5 |
| 10 | LangChain | LLM 应用 | 离线知识库问答 | langchain-core 1.9 |

学习站按 5 个阶段排阅读顺序：组件化与状态（01–02）→ 服务端 / 客户端边界（03）→ 两种后端风格（04–05）→ 编译型与企业级，按兴趣选（06–07）→ 移动端、AI 与 LLM 应用（08–10）。

## 学习站

打开后是「今日」页，其余页面用侧边栏切换：

- `#/stacks` 技术栈列表与筛选，`#/stack/<id>` 单册总览，`#/stack/<id>/<chapter>` 章节阅读；
- `#/checkin` 打卡（月历、连续天数、补卡），`#/review` 间隔重复复习；
- `#/guide` 三步用法与 AI 协作原则，`#/settings` 主题、字号、每日目标、数据导出与导入。

几个用得上的细节：

- 按 ⌘K / Ctrl+K 打开命令面板，搜技术栈、章节、术语和命令。
- 正文里带虚线下划线的名词，悬停（或聚焦后回车）即显示解释、详细说明和常见误区；名词来自每册的「术语表」。
- 学习状态（打卡、进度、笔记、卡片）只存在浏览器 `localStorage` 的 `learn-site:state:v1` 里，不上传，换设备要在设置页导出再导入。

站点的实现细节、页面与数据字段说明见 [`site/README.md`](site/README.md)，界面规则见 [`site/AGENTS.md`](site/AGENTS.md)。

## 修改内容

手册是唯一的事实来源，站点内容由它生成。

改某一册的手册并重新编译 PDF（在该册目录下执行，`--root .` 让相对路径能读到 `theme.typ`）：

```bash
cd 01-react-vite
typst compile docs/react-vite.typ docs/react-vite.pdf --root .
```

改完手册后，同步到站点（必须在 `site/` 内执行，脚本要读上级目录）：

```bash
cd site
npm run content    # 重新生成 src/data/content.json
npm run build      # 重新构建单文件站点
```

`node scripts/build-content.mjs --report` 会打印每册的章节、字数与告警；加 `--dry` 只解析不写文件，加 `--only=react-vite` 只处理一册。

- **不要手改 `site/src/data/content.json`**，下次生成会覆盖。
- 「和 AI 协作时」的提示词、自测题与学习指南是手写内容，改 `site/src/data/ai-kit.js`。
- 新增一册：按 `NN-<名字>/docs/<名字>.typ` 的结构放手册，脚本会自动发现 `NN-` 开头的目录；再在 `site/scripts/build-content.mjs` 的 `STACK_META` 里补上角色、demo 名、验证状态与配色族，并把册号加进 `STAGES` 的对应阶段，否则只有默认值并打印告警。

## 环境要求

| 用途 | 需要 |
| --- | --- |
| 学习站 | Node.js `^20.19.0 \|\| >=22.12.0`（Vite 8 的要求），npm |
| 重新编译 PDF | Typst（本机用 0.15.1 编译通过） |
| 05 / 09 / 10 | Python 3.11+，`pip install -r requirements.txt` |
| 06 | Go 1.25+ |
| 07 | JDK 21 + Maven 3.9+ |
| 08 | Flutter SDK（Dart 3.9+） |
| 01–04 | Node.js 20.19+，各自 `npm install` |

## 本机验证状态

只有前 5 册的验证是真正跑过的；后 5 册因为本机没有对应工具链，只保证源码按目标版本 API 编写。各册 `README.md` 的「本机验证」一节是同一份记录的出处。

| 册 | 执行过 | 结果 |
| --- | --- | --- |
| 01 React + Vite | `npm install`、`npm run build` | 通过（TypeScript 检查 + Vite 构建） |
| 02 Vue + Vite | `npm install`、`npm run build` | 通过（`vue-tsc` + Vite 构建） |
| 03 Next.js | `npm run typecheck`、`next build`、`next start` 冒烟 | 通过（`/` 与 `/api/notes` 正常） |
| 04 Node + Express | `npm test` | 7 个测试通过 |
| 05 Python + FastAPI | `pytest -q` | 5 个测试通过 |
| 06 Go + Gin | — | 本机没有 Go，未运行 |
| 07 Spring Boot | — | 本机没有 JDK / Maven，未运行 |
| 08 Flutter | — | 本机没有 Flutter SDK，未运行 |
| 09 PyTorch | — | 本机没有 PyTorch，未运行 |
| 10 LangChain RAG | — | 本机没有 LangChain，未运行 |

装好工具链后，按各册 `README.md` 的命令即可补上验证。

## 约定

- 每册 `README.md` 保持同样的骨架：运行、目录、本机验证、练习；有接口或接入说明的册再各自加一节。
- 手册正文与注释用中文；代码标识符用英文。
- Typst 手册以 `theme.typ` 统一样式，改版式改 `_shared/theme.typ`，再同步到各册 `docs/theme.typ`。
- 学习站的组件、颜色与排版遵循 `site/AGENTS.md` 里的 BoardUI 规则（语义色 token、成品组件优先）。
- 生成文件（`content.json`）与构建产物（`site/dist/`）不进版本库；`site/dist/` 需要发布时用 `git add -f site/dist/index.html`。

## 已知限制

- 06–10 的 demo 没有在本机运行过，命令按官方 API 编写但未经实测。
- 学习站没有自动化测试，验证方式是 `npm run build` 加浏览器走查。
- 学习数据只存在当前浏览器，没有账号与云同步；`file://` 打开与 `http://localhost:5173` 属于不同来源，两者数据不互通。
- 内容定位是入门认知，不追求技术深度；想深入某个栈，请接着看各册「学习路线」里列的下一步。
