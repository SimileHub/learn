# Learn · 技术栈学习站

一个可以离线打开的中文学习站：10 个主流技术栈、87 章内容，读、打卡、复习、搜索都在同一个网页里完成。网站是这个仓库的主体，`01-*` 到 `10-*` 下的 Typst 手册与 demo 是它的内容来源。

站点是纯前端单文件，不连后端、不上传数据；学习记录只写浏览器 localStorage。

## 打开

构建产物已在仓库里，双击就能用，不需要安装任何东西：

```text
site/dist/index.html     # 约 1.9 MB，脚本、样式、字体都内联在里面
site/dist/favicon.svg
```

- 从 `file://` 直接打开也能正常工作，因为数据在 localStorage、路由用 hash。
- 深链接可以直接分享：`site/dist/index.html#/stack/react-vite/model`。
- 部署同样简单：把 `site/dist/` 里的两个文件传到任意静态托管（GitHub Pages、对象存储、Netlify…），不需要服务端 rewrite；Vite 的 `base: './'` 让它能放在任意子路径下。

## 页面

7 个页面组件、8 条路由：

| 路由 | 页面 | 里面有什么 |
| --- | --- | --- |
| `#/` | 今日 | 问候语与今天的状态、环形进度（今日已读 / 每日目标）、四张统计卡（连续打卡、累计打卡、已读章节、读完技术栈）、继续学习、五阶段学习路线、今日计划、近 12 周打卡热力图 |
| `#/stacks` | 技术栈 | 全部 / 前端 / 后端 / 移动端 / AI 五个分组，关键词筛选，卡片带阅读进度条 |
| `#/stack/<id>` | 单册总览 | 定位、示例项目、示例验证、章节列表、继续阅读按钮、和 AI 协作时（怎么说 / 该查什么）、3 道自测题、动手练习 |
| `#/stack/<id>/<chapter>` | 章节阅读 | 正文、提示框、表格、流程图、代码高亮与复制、章内目录、章节笔记、标记已读并继续、上下章导航 |
| `#/checkin` | 打卡 | 月历（可翻月）、连续 / 最长 / 累计 / 本月四项统计、里程碑、点日期补卡、编辑、删除 |
| `#/review` | 复习 | 范围（全部或单册）、翻卡片、间隔重复、键盘操作、本次记住 / 重来计数 |
| `#/guide` | 指南 | 三步用法、六条 AI 协作原则、常见卡壳场景表、每个技术栈一句话 |
| `#/settings` | 设置 | 深浅色、阅读字号、每日目标、导出 / 导入 / 清空 |

## 阅读体验

- 正文按中文长文排版：1rem、1.85 行高，段落之间留白，不用密集的界面字号读文章。
- 字号三档（小 / 标准 / 大）只影响正文，界面文字不变。
- 代码块按语言高亮，支持 `js` `jsx` `ts` `tsx` `vue` `py` `go` `java` `dart` `bash`；没登记的语言按纯文本显示。右上角一键复制，成功后按钮变成对勾；`navigator.clipboard` 在 `file://` 下不可用时会自动退回 `execCommand`。
- 每章底部是「标记已读并继续」：写完进度直接跳下一章，并弹出提示告诉你下一章是什么；最后一章改成「标记已读」。
- 章节内可以写笔记，输入框失去焦点时自动保存，按章节维度保留。
- 提示框区分 note / tip / warn / why / practice，表格分带表头的普通表和两列对照表，流程图是横向三步加箭头、窄屏竖排。

## 悬停看名词解释

正文里带虚线下划线的词，鼠标移上去（或键盘聚焦后回车）就展开解释：

- 名词来自每册末尾的「术语表」，生成脚本把它转成 `stack.glossary`。
- 匹配时长词优先（「Widget 树」先于「Widget」、「向量库」先于「向量」），拉丁词按词边界匹配，所以 `FastAPI`、`OpenAPI` 里不会再单独标出 `API`。
- 桌面端（≥1280px）显示在右侧 sticky 栏，不打断阅读；更窄的屏幕改成底部卡片，最高占 45vh。
- 点关闭按钮或按 Esc 收起。
- 「术语表」那一章本身是卡片列表，带筛选框和 `n / N` 计数，用来集中复习。

## 搜索

- ⌘K / Ctrl+K 打开命令面板。
- 没输入时是「快速前往」：六个页面，外加一条「继续读：某章」。
- 输入后按 **技术栈 / 章节 / 术语与命令 / 练习** 四组展示，多个关键词需要全部命中，标题命中的排前面，技术栈整体加权。
- 上下键选择、回车跳转；Escape 先清空输入，再按一次关闭。

## 打卡、统计与复习

- 打卡弹窗有三个字段：用时、笔记、当天读了哪些章节（自动填上）。用时默认取当天已读章节的合计时长，没有已读章节时给 25 分钟，限制在 1–600。
- 连续天数按「今天打卡了就从今天往前数，今天还没打卡就从昨天往前数」计算，所以下午打开网站不会看到连续天数被清零。
- 补卡：点月历上任意一天即可；已打卡的日期可以编辑或删除，删除会二次确认并重算连续天数。
- 里程碑按连续天数点亮：3 / 7 / 14 / 21 / 30 / 60 / 100 天。
- 复习卡片共 113 张（来自各册的「术语与命令速查」和「一句话理解」），间隔按 1、3、7、14、30 天递增：记住升一级，下次间隔换下一档；没记住等级归零，当天会再次出现。等级到 3 记为「掌握」。
- 键盘：空格或回车翻面，`1` 记「重来」，`2` 记「记住了」。

## 数据都在本地

所有学习状态存在 localStorage 的单个键 `learn-site:state:v1`，一个 JSON blob，所以导出、导入、清空都很直接：

| 字段 | 内容 |
| --- | --- |
| `checkins` | `YYYY-MM-DD` → 用时、笔记、当天读的章节 |
| `read` | `stackId/chapterId` → 标记已读的日期 |
| `tasks` | 练习 id → 是否完成 |
| `quiz` | stackId → 上次得分、题数、时间 |
| `cards` | cardId → 等级、下次复习日期、见过次数 |
| `notes` | `stackId/chapterId` → 章节笔记 |
| `last` | 最近读到哪一章，「继续学习」用它 |
| `settings` | 阅读字号、每日目标（1–4 章） |

- 主题偏好单独存在 `boardui:theme`，不随导出的学习数据走。
- 设置页导出 `learn-progress-YYYY-MM-DD.json`；导入会校验是不是学习数据（缺 `checkins` 会拒绝），成功后覆盖当前状态。
- 清空数据有确认对话框，提示先导出备份。
- 隐私模式或存储写满时页面仍能工作，只是刷新后不保留。

## 实现

| 部分 | 做法 |
| --- | --- |
| 框架 | React 19 + Vite 8 |
| 样式 | Tailwind CSS v4 + BoardUI 源码组件（`src/components/`，只用语义色 token，深色模式靠 `<html>` 上的 `.dark`） |
| 图标 / 字体 | `@remixicon/react`；Inter 与 JetBrains Mono 自托管，构建时内联，不请求 Google Fonts |
| 路由 | 自写 hash 路由（`src/lib/router.jsx`，约 50 行），不需要服务端 rewrite |
| 构建 | `vite-plugin-singlefile` 把 JS / CSS / 字体压进一个 `index.html`，`base: './'` 保证子路径可用 |
| 状态 | `useSyncExternalStore` + localStorage，单键 JSON |
| 主题 | 切换时用 View Transition 做圆形展开，尊重 `prefers-reduced-motion` |
| 内容 | `src/data/content.json`（脚本生成）+ `src/data/ai-kit.js`（手写） |
| 布局 | ≥1024px 固定 272px 侧栏，更窄用抽屉；≥1280px 名词解释走右栏 |

## 本地开发

```bash
cd site
npm install
npm run dev      # http://localhost:5173
```

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 生产构建，输出 `dist/index.html`（约 1.9 MB，gzip 约 770 KB）与 `dist/favicon.svg` |
| `npm run preview` | 预览构建结果 |
| `npm run content` | 从上级目录的 `NN-*/docs/*.typ` 重新生成 `src/data/content.json` |

- **`dist/` 已入库**：改完 `site/src/` 后要重新 `npm run build`，把 `site/dist/` 的改动一起提交，网页才是最新的。
- `node scripts/build-content.mjs --report` 会打印每册的章节、字数与告警；`--dry` 只解析不写文件，`--only=react-vite` 只处理一册。
- Windows PowerShell 如果执行策略拦截 `npm.ps1`，改用 `npm.cmd`，或
  `node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run dev`。

## 目录

```text
Learn/
├─ site/
│  ├─ dist/                      # 构建产物，随仓库提交
│  │  ├─ index.html              # 单文件站点
│  │  └─ favicon.svg
│  ├─ index.html                 # 开发入口
│  ├─ vite.config.js             # base './'、单文件构建、@ 别名
│  ├─ scripts/build-content.mjs  # Typst 手册 → content.json
│  └─ src/
│     ├─ pages/                  # 7 个页面
│     ├─ components/app/         # 侧栏、顶栏、命令面板、名词解释、打卡弹窗、复习卡片
│     ├─ components/reader/      # 富文本、代码块、表格、提示框、流程图、术语表
│     ├─ components/base|application|foundations/   # BoardUI 源码组件
│     ├─ lib/                    # router / store / content / progress / glossary / date / highlight / clipboard
│     ├─ data/                   # content.json（生成）、ai-kit.js（手写）
│     └─ styles/                 # theme / typography / globals / app
├─ 01-react-vite/ … 10-langchain-rag/   # 内容来源：每册 demo/ + docs/（Typst 手册与 PDF）
├─ _shared/theme.typ             # 手册共用的 Typst 主题
├─ README.md
└─ .gitignore
```

## 内容从哪来

网页内容不是手写的，而是从 10 本 Typst 手册转换出来的：

- `src/data/content.json` 由 `scripts/build-content.mjs` 解析 `../NN-*/docs/*.typ` 生成，**不要手改**；
- 「和 AI 协作时」的提示词、自测题、指南是网站补充的手写内容，在 `src/data/ai-kit.js`；
- 当前规模：10 册 / 87 章 / 约 8.7 万字 / 275 分钟 / 76 个代码块 / 75 张表 / 166 个提示框 / 15 张流程图 / 43 条练习 / 113 张复习卡片 / 211 个术语 / 30 道自测题。

| 册 | 技术栈 | demo | 本机验证 |
| --- | --- | --- | --- |
| 01 | React + Vite | 习惯打卡 | 构建通过 |
| 02 | Vue + Vite | 轻记账 | 构建通过 |
| 03 | Next.js | 留言墙 | 构建 + API 冒烟 |
| 04 | Node + Express | 书籍 API | 7 个测试通过 |
| 05 | Python + FastAPI | 任务 API | 5 个测试通过 |
| 06 | Go + Gin | 书籍 API | 代码与测试，未运行 |
| 07 | Spring Boot | 书籍 API | 代码与测试，未运行 |
| 08 | Flutter | 今日习惯 | 代码与测试，未运行 |
| 09 | PyTorch | 双月分类 | 代码，未运行 |
| 10 | LangChain RAG | 离线知识库问答 | 代码，未运行 |

改内容的完整流程（改手册 → 重编 PDF → 同步 JSON → 重新构建并提交 dist）：

```bash
# 1. 改手册并重新编译 PDF（在该册目录下）
cd 01-react-vite
typst compile docs/react-vite.typ docs/react-vite.pdf --root .

# 2. 同步到网站（必须在 site/ 内，脚本要读上级目录）
cd ../site
npm run content
npm run build          # 然后提交 site/dist/ 的改动
```

新增一册时，按 `NN-<名字>/docs/<名字>.typ` 的结构放手册，脚本会自动发现 `NN-` 开头的目录；再在 `site/scripts/build-content.mjs` 的 `STACK_META` 里补上角色、demo 名、验证状态与配色族，并把册号加进 `STAGES` 的对应阶段，否则只有默认值并打印告警。

## 环境要求

| 用途 | 需要 |
| --- | --- |
| 打开网站 | 任意现代浏览器，不需要 Node |
| 本地开发 / 构建 | Node.js `^20.19.0 \|\| >=22.12.0`（Vite 8 的要求），npm |
| 重新生成内容或 PDF | Typst（本机用 0.15.1 编译通过） |

## 已知限制

- 只对当前浏览器有效：没有账号、没有云同步，换设备靠导出 / 导入 JSON。
- `file://` 打开与 `http://localhost:5173` 属于不同来源，两边的 localStorage 互不相通。
- 没有自动化测试，验证方式是 `npm run build` 加浏览器走查（桌面、移动抽屉、主题切换、搜索、打卡、复习、名词解释）。
- 构建产物约 1.9 MB，gzip 后约 770 KB；第一次打开要把整站载下来，之后离线可用。
- 06–10 的 demo 没有在本机运行过，手册里的命令按目标版本 API 编写。
- 内容定位是入门认知，不追求技术深度；深入某个栈请看各册「学习路线」。

## 约定

- 界面与组件遵循 [`site/AGENTS.md`](site/AGENTS.md)：BoardUI 组件优先、只用语义色 token 与组合式字号工具类。
- 生成文件（`site/src/data/content.json`）与构建产物（`site/dist/`）的分工：前者由脚本写、不要手改；后者由 `npm run build` 写、要提交。
- 文案用中文，代码标识符用英文。
- 更细的实现说明、数据字段与发布细节见 [`site/README.md`](site/README.md)。
