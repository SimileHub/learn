#import "theme.typ": *

#show: doc.with(
  title: "Next.js",
  subtitle: "App Router 时代的全栈 React",
  kicker: "FULLSTACK · 03",
  accent: rgb("#111827"),
  tags: ("Next.js 16", "React 19", "RSC"),
  features: (
    ("01", "RSC", "默认在服务端渲染"),
    ("02", "App Router", "文件系统即路由"),
    ("03", "Server Action", "表单直接写数据"),
  ),
  lead: [
    「留言墙」没有数据库，也没有客户端请求层：服务端组件读数据，客户端组件管交互，
    Server Action 负责写入。用最小代码看清 Next.js 的全栈边界。
  ],
  meta: ("Runnable Demo", "2026-12"),
)

= 零基础预备

#lead[
  这一章不讲 Next.js 的 API，只补齐读后面几章要用的前置知识：React 的基本单位、
  服务端与客户端的区别、HTTP、路由、命令行和 TypeScript。没写过前端的读者从这章开始。
]

== 这一册要解决什么问题：先认识「全栈」

「全栈」就是前端加后端都写。前端是浏览器里的界面，后端是替你存数据、跑逻辑的那部分程序。

打个比方：网站像一家餐厅。前端是前厅——菜单、桌子、端盘的服务员；后端是后厨——备菜、掌火、把关食材。
顾客对着菜单点菜就行，不必知道后厨怎么切菜；但后厨没东西可端，餐厅再豪华也白搭。

比喻的边界：前厅和后厨不是同一间屋里的两个人，而是两台不同的机器。代码跑在哪台机器上，
就只能用那台机器的能力——服务端能读数据库密码，浏览器不能。

#table(
  columns: (auto, 1fr, 1fr),
  [维度], [浏览器（客户端）], [服务器（服务端）],
  [谁执行代码], [访客的电脑], [你的服务器或托管平台],
  [源码可见吗], [能，F12 就能看到打包后的 JS], [不能，代码留在服务器上],
  [能读数据库密码吗], [不能], [能],
  [典型职责], [交互、动画、表单状态], [查数据、跑逻辑、拼页面],
)

== React 基础：组件、props、state 与 useEffect

React 是这个技术栈的地基。组件是一个返回界面的普通函数，像乐高积木，每块只画自己那一小块。

props 是父组件传给子组件的参数，只能读。像插槽：你插进「绿色」，插槽就变绿。

state 是组件自己记着的、会变的值，像手里的记事板。React 用 `useState` 声明它，
只能通过 `setCount` 修改，改完组件重画。

useEffect 安排「画完之后」的副作用：订阅、定时器、埋点。像装修完的联动动作，墙刷好了要开灯。
第二个参数是依赖表，依赖变了才重跑。

像 `useState`、`useEffect` 这样以 `use` 开头的叫 Hooks，必须写在组件里，不能写在普通函数里。

#codefile("一个同时用到 props、state 和 useEffect 的组件")[
```tsx
function Counter(props: { title: string }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    console.log('count 变成了', count)
  }, [count])

  return (
    <button onClick={() => setCount(count + 1)}>
      {props.title}：{count}
    </button>
  )
}
```
]

类比的边界：组件是纯函数，不直接改 DOM，只返回「应该长什么样」，React 再更新屏幕。

== 服务端与客户端：同一段代码，两种运行环境

服务端组件像后厨现做的菜：读文件、查数据库都行，顾客看不到配方。
客户端组件像餐桌上的调料：顾客自己拿，它做什么你都藏不住。
要让文件变成客户端组件，就在顶部写 `"use client"`。

RSC 是 React Server Components 的缩写，指这套「服务端渲染 + 客户端交互」的分工。
Next.js 16 默认服务端渲染（SSR）：服务器先生成 HTML 发给浏览器，再下载一小包 JS 接管交互——
这叫「预渲染」，浏览器把已有 HTML 接上交互叫 `hydrate`。好处是首屏快。

#tip[
  先假设所有代码都跑在服务端，只有确实需要浏览器能力（点击、输入、本地状态、定时器）的地方才下沉到客户端。
]

== HTTP 请求与响应：浏览器和服务器怎么对话

HTTP 是约定好的说话格式，不是语言。顾客点菜是一次请求，后厨端菜是一次响应。

请求包含方法（`GET` 取、`POST` 交）、路径、请求头、请求体（POST 常带 JSON 或 `FormData`）；
响应包含状态码（`200` 成功、`404` 找不到、`500` 服务器出错）、响应头、响应体。

HTTP 是无状态的：服务器不会因为上一个请求就记得你是谁，所以登录态靠 Cookie 或 Token 带上。
本册 demo 里这段对话有两处：页面本身（请求 `/` 回 HTML）和 `app/api/notes/route.ts`（回 JSON）。

边界：真实网络还有 CDN、代理、负载均衡，「点菜上菜」只是最简的一层。

== 路由与文件路径：网址怎么对应到代码

路由就是「网址 → 哪段代码回应它」。像地址加科室：网站靠这串路径找到那间办公室。

App Router 里，`app/` 下的文件夹和文件直接映射成网址：`app/page.tsx` 是 `/`，
`app/posts/[id]/page.tsx` 是 `/posts/123`，方括号那段叫动态路由，变成组件拿到的参数。

`app/layout.tsx` 是外框，导航栏页脚放这里，切换页面时它不重画；`app/api/notes/route.ts` 是 Route Handler，
对应一个返回 JSON 的接口地址。边界：「文件即路由」是 Next.js 的约定。

== 命令行、npm 与 TypeScript：把示例跑起来

命令行就是在终端里敲文字指令，本册命令都在 `03-nextjs/demo` 目录执行。

Node.js 是让 JavaScript 跑到浏览器之外的运行时，像厨房里的灶台——服务端没有浏览器，也需要它。

npm 是随 Node.js 装好的包管理器。`package.json` 是采购单，`npm install` 照单采购，
`npm run dev` 按菜谱开火：去读 `scripts` 段里 `dev` 对应的那条命令。

TypeScript 是带类型标注的 JavaScript。类型像箱子上的标签，贴错当场被拦下。
示例用 `.ts`（脚本）和 `.tsx`（带 JSX 的组件）。

#codefile("package.json 里的 scripts 决定 npm run 能跑什么")[
```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "typecheck": "tsc --noEmit"
}
```
]

#callout("读完自检")[
  1. 服务端组件和客户端组件各有什么独有能力？
  2. `useState` 和 `useEffect` 各干什么？后者为什么要写依赖数组？
  3. 一次 HTTP 请求有哪几部分？`200`、`404`、`500` 各指什么？
  4. `app/posts/[id]/page.tsx` 对应哪个网址？
  5. `npm install` 和 `npm run dev` 分别做什么？
]

= 技术栈全景

#lead[
  Next.js 不是「另一个 React」，而是把 React、路由、服务端渲染、构建与部署打包成一套约定。
  理解它的关键，不是记 API，而是理解「这段代码到底跑在哪」。
]

Next.js 16 默认使用 App Router 与 Turbopack。页面由 Server Component 组成，
只有需要浏览器状态、事件、Effect 的局部才标记为 Client Component。
Server Action 则让表单可以直接调用服务端函数，不再手写 `fetch('/api/...')`。

App Router 是「文件夹名等于网址」的路由方案；Turbopack 是打包器，把源码翻译成浏览器能吃的文件；
Server Action 省掉「自己发请求、自己解析响应」这一串仪式。

#pipeline[请求到达][Server Component 取数并流式返回][Client 组件接管交互]

#callout("一句话理解")[
  在 Next.js 里，默认在服务端；需要交互时才下沉到客户端。边界画对了，全栈就顺了。
]

== 这套组合的定位

#table(
  columns: (auto, 1fr),
  [定位], [React 全栈框架，含路由、渲染、构建],
  [核心语言], [TypeScript / TSX],
  [运行时], [Node.js 服务端 + 浏览器],
  [本 demo], [留言墙，内存存储，Server Action 写入],
  [学习难度], [中等偏高：先懂 React，再懂服务端/客户端边界],
)

「定位」说的是它比 React 多了什么：React 只是界面库，路由、构建、部署都得另挑工具。
「运行时」提醒你同一份代码跑两处：Node.js 跑服务端，浏览器跑客户端。

适合内容站、SaaS、后台、需要 SEO 或首屏性能的产品。纯静态站点用 Astro 更轻；
只想写一个内网工具，Vite + React 可能更直接。Next.js 的价值在「约定」，
代价是你要接受它的路由、缓存和渲染规则。

== 版本基线

#table(
  columns: (auto, 1fr, 1fr),
  [包], [本 demo 版本], [作用],
  [`next`], [16.5.1], [框架、路由、构建],
  [`react`], [19.3.1], [组件与 Hooks],
  [`typescript`], [5.9.3], [类型检查],
)

版本号不用背，但要知道各自负责什么：`next` 是框架本体（路由、构建、缓存都在里面），
`react` 提供组件和 Hooks，`typescript` 负责类型检查。

= 核心心智模型

#lead[
  这一章只讲三件事：Server / Client 的边界、App Router 的文件约定、缓存与重新验证。
  这三件事决定了 Next.js 应用的性能与正确性。
]

== 默认是 Server Component

在 App Router 里，`app/` 下的组件默认在服务端运行。它们可以直接读文件、查数据库、
调用内部服务，而不会把相应代码打进浏览器包。

#codefile("demo/app/page.tsx · 服务端读取数据")[
  #src("../demo/app/page.tsx", "tsx", from: 14, to: 36)
]

第 15 行的 `listNotes()` 在服务端执行，函数代码和数据都不会出现在浏览器里，浏览器只拿到渲染好的 HTML。
好处是密码不外泄、首屏更快；代价是用不了 `useState`、`useEffect` 和事件处理函数。

#warn[
  `"use client"` 不是「这个组件只在客户端渲染」，而是「这个模块的边界在客户端」。
  它仍然会先在服务端预渲染 HTML，然后在浏览器 hydrate，别把它当成逃避 SSR 的开关。
  类比：不是挂块「雨天营业」的牌子，而是后厨与前厅之间的一道门。
]

== 客户端边界要尽量小

把 `"use client"` 放在叶子组件上而不是整页，客户端边界越小越好。这样大部分 UI 仍留在服务端，
客户端包更小，数据也不用来回序列化。

本 demo 只有 `NoteForm` 是客户端组件，因为它需要 `useActionState` 和表单重置；
留言列表仍然是服务端渲染的。

#codefile("demo/components/NoteForm.tsx · 客户端边界")[
  #src("../demo/components/NoteForm.tsx", "tsx", from: 1, to: 27)
]

#tip[
  引号不重要：`"use client"` 和 `'use client'` 效果一样；但它必须在文件最上面。
]

== Server Action 是「服务端函数」

在文件顶部写 `"use server"`，导出的异步函数就成为 Server Action。
客户端可以像调用普通函数一样调用它，Next.js 会自动生成网络请求。

#codefile("demo/app/actions.ts · 写入与重新验证")[
  #src("../demo/app/actions.ts", "ts", from: 1, to: 25)
]

以前提交表单要写 `onSubmit`、手动 `fetch`、再更新 state；Server Action 把这串仪式压成一次调用：
把 `createNote` 交给表单的 `action`，框架负责发请求并送回结果。

`revalidatePath('/')` 告诉 Next.js：这个路径的数据变了，下次请求重新渲染。
没有它，页面可能继续展示缓存中的旧列表。

#why[
  Server Action 本质上是公开的 POST 端点。真实项目必须在 action 内部做身份认证与权限校验，
  不能信任前端传来的字段。类比：它更像后厨对外开的取餐窗口。
]

== 文件系统就是路由

#table(
  columns: (auto, 1fr),
  [`app/layout.tsx`], [根布局，包住所有页面],
  [`app/page.tsx`], [首页，路径 `/`],
  [`app/api/notes/route.ts`], [Route Handler，路径 `/api/notes`],
  [`app/actions.ts`], [Server Action，不产生路由],
)

`layout` 在导航时保持状态、不重复渲染；`page` 是可导航的页面。
Route Handler 适合给外部系统提供 REST API，Server Action 适合应用内部的表单写入。

注意最后一行：`app/actions.ts` 不是网址，只有 `page.tsx` 和 `route.ts` 才是入口。

= Demo 解剖

#lead[
  「留言墙」刻意不接数据库：数据放在 `globalThis` 上，重启即重置。
  这样你可以把注意力放在渲染边界与数据流上，而不是 ORM 配置。
]

== 文件职责

#table(
  columns: (auto, 1fr),
  [文件], [职责],
  [`app/page.tsx`], [服务端组件，读取并渲染留言],
  [`components/NoteForm.tsx`], [客户端组件，表单与 pending 状态],
  [`app/actions.ts`], [Server Action，校验并写入],
  [`lib/notes.ts`], [内存存储，`globalThis` 保活],
  [`app/api/notes/route.ts`], [JSON API，GET / POST],
)

五个文件正好是一次完整的数据流：`lib/notes.ts` 是仓库（存取），`app/page.tsx` 是跑堂（读仓库、摆盘），
`components/NoteForm.tsx` 是顾客点的单，`app/actions.ts` 是后厨的加工台，`app/api/notes/route.ts` 是取餐窗口。
记住分工，出 bug 就知道翻哪个文件。

== 一次发布的完整链路

#pipeline[表单提交][Server Action 校验并写入][revalidate 后重新渲染]

`NoteForm` 通过 `useActionState` 拿到 `state` 与 `formAction`，提交后 action 返回新 state。

拆成四步：① 框架把 FormData 打包成 POST 打到服务器的 `createNote`；② 校验字数，不合格直接返回错误；
③ 合格才写内存，并 `revalidatePath('/')` 让首页失效；④ 服务器送回新 `state`，`useEffect` 看到成功就重置表单。

`useFormStatus` 只能用在表单内部的子组件里（它靠表单上下文工作），所以按钮被拆成 `SubmitButton`：
提交期间 `pending` 为真，按钮就显示「发布中…」并禁用。

#callout("为什么不用 useState 管表单")[
  用 Server Action + `useActionState`，表单在 JavaScript 还没加载时也能提交；
  而且服务端校验与写入在同一个函数里，不需要再维护一套 API 客户端。
]

== JSON API 与 Server Action 的分工

`app/api/notes/route.ts` 提供 `GET /api/notes` 和 `POST /api/notes`，方便用 curl 验证，
也方便未来接入移动端。应用内部的表单则直接走 Server Action。

区别：Route Handler 对外，回应「网址 + 方法」，返回 JSON；Server Action 对内，回应「我调用这个函数」，框架帮你发请求。

#practice[
  把内存存储换成 SQLite：只改 `lib/notes.ts` 的读写函数，页面与 action 的代码基本不动。
  这是「数据层隔离」带来的好处。
]

= 运行与调试

#table(
  columns: (auto, 1fr),
  [`npm install`], [安装依赖],
  [`npm run dev`], [开发服务器，默认 http://localhost:3000],
  [`npm run build`], [生产构建],
  [`npm run start`], [启动生产服务器],
  [`npm run typecheck`], [单独跑 TypeScript 检查],
)

这五条命令都在 `03-nextjs/demo` 目录里敲。`npm install` 按 `package.json` 的清单装依赖；
`npm run dev` 启动开发服务器，一边监听 3000 端口一边热更新；`npm run build` 做生产构建，
`npm run start` 跑那份产物，`npm run typecheck` 只查类型。开发服务器占着终端，按 Ctrl+C 结束。

构建后可以用 curl 验证 API：

#codefile("终端")[
```bash
curl http://localhost:3000/api/notes
curl -X POST http://localhost:3000/api/notes \\
  -H "content-type: application/json" \\
  -d '{"author":"你","body":"第一条留言"}'
```
]

#warn[
  开发环境的热更新会重复执行模块。demo 用 `globalThis` 保住同一份内存数据；
  生产环境仍然会在重启后重置。这不是持久化方案，只是教学简化。
]

为什么偏偏用 `globalThis`？热更新会重新执行模块，普通变量被重置、数据就没了；
挂在 `globalThis` 上就能活过这次重置。类比：普通变量是便签上的备忘，`globalThis` 是墙上的白板。

= 常见坑

== 到处写 "use client"

整页变成客户端组件，服务端取数的优势就没了。把边界压到真正需要交互的叶子组件。

== 在客户端组件里读 secret

`"use client"` 模块会被打进浏览器包。数据库密码、内部 token 不能出现在这里，
只能通过 Server Component 或 Server Action 使用。

== 忘了 revalidate

写入成功但页面还是旧数据，通常是缓存没失效。先检查 `revalidatePath` / `revalidateTag`
是否覆盖了受影响的路径。

== 把 Server Action 当内部函数

它是公开端点。参数校验、身份认证、速率限制都要在 action 内部做，不能只靠 UI 隐藏按钮。

== 缓存与动态混用

`export const dynamic = 'force-dynamic'` 会让页面每次请求都重新渲染。它能解决「数据不更新」，
但也会牺牲静态化的收益。先想清楚哪些数据可以缓存，再决定用什么策略。

== 服务端组件里写了 useState

症状是构建直接报错，说 useState 只能在客户端组件里用。改法：把需要状态的那一小块挪进
`"use client"` 文件，或把状态提升到父级，让服务端组件只接收结果。

= 学习路线

#table(
  columns: (auto, 1fr, 1fr),
  [阶段], [重点], [产出],
  [1. React], [组件、状态、事件、Hooks], [能独立写交互页面],
  [2. 路由], [layout、page、动态路由、loading], [多页应用],
  [3. 数据], [RSC、Server Action、缓存], [带写入的全栈应用],
  [4. 生产], [鉴权、数据库、部署、监控], [可上线的小产品],
)

四个阶段是递进的：先在浏览器里把交互做熟，再学文件约定，第三阶段才把「写数据」接过来，
最后处理鉴权、数据库和上线。不要跳阶段：第二阶段没熟就急着接数据库，出错时分不清是路由写错还是数据写错。

用 AI 协助也按这个顺序提问：先问「这段代码跑在哪」，再问「为什么这样写」，最后才问「怎么改」。

#practice[
  1. 加一个「删除」Server Action，删除后 `revalidatePath('/')`。
  2. 把 pending 状态改成骨架屏，观察服务端渲染与客户端切换的差异。
  3. 用 Route Handler 增加 `GET /api/notes/[id]`，对比它和 Server Action 的场景。
]

#callout("读完自检")[
  你能指出这个 demo 里哪一行代码运行在服务端、哪一行运行在浏览器吗？
  如果能把边界画出来，Next.js 的「魔法」就只剩下约定。
]

= 附录：App Router 速查

#lead[
  这一章是速查表：文件放哪、对应什么网址。用的时候当字典翻，不用背。
]

#table(
  columns: (auto, 1fr),
  [`app/layout.tsx`], [布局，包住子路由，导航时保持状态],
  [`app/page.tsx`], [页面，路径 `/`],
  [`app/loading.tsx`], [加载态，配合 Suspense],
  [`app/error.tsx`], [错误边界，必须是客户端组件],
  [`app/api/*/route.ts`], [Route Handler，GET/POST 等],
  [`"use client"`], [模块边界，标记客户端组件],
  [`"use server"`], [模块/函数边界，标记 Server Action],
)

`app/loading.tsx` 在数据还在路上时显示占位内容，配合 Suspense 使用，让慢的那部分单独转圈；
`app/error.tsx` 是错误边界，组件抛异常时由它渲染兜底界面。方括号目录叫动态路由。

#table(
  columns: (auto, 1fr),
  [`revalidatePath(path)`], [让指定路径的缓存失效],
  [`revalidateTag(tag)`], [按缓存标签失效],
  [`redirect(path)`], [服务端重定向，抛控制流异常],
  [`notFound()`], [渲染 404],
)

缓存失效有两个入口：`revalidatePath` 按路径失效，`revalidateTag` 按标签失效，一次动很多页面时用标签更省事。
服务端里 `redirect` 和 `notFound` 被调用时会中断渲染，把浏览器送去别的地址或渲染 404。

#tip[
  先画「服务端 / 客户端」边界，再写组件。边界画错，后面用再多 `use client` 也补不回来。
]

= 术语表

#lead[
  这一章是全书的词典：正文里出现过的关键名词都收在这里，随时可以回来查。
  第一次见到陌生词，先看一句话解释，再看详细解释里那个比喻。
]

#table(
  columns: (auto, 1fr, 1.4fr, 1fr),
  [名词], [一句话解释], [详细解释], [常见误区或例子],
  [Server Action], [服务端函数，表单可直接调用它写数据], [顶部写 "use server" 后导出的函数，客户端可像普通函数一样调用，框架自动发 POST 到服务器。类比：后厨的点菜单。], [它是公开端点，必须自己做校验与鉴权。],
  [服务端组件], [默认在服务器上执行的组件], [app/ 下的组件默认在服务端跑，能读文件、查数据库，这些代码不会打进浏览器包。类比：后厨现做的菜。], [不能用 useState、useEffect 和事件处理函数。],
  [客户端组件], [顶部写 "use client" 的组件], [代码跑在访客浏览器里的组件，需要点击、输入、本地状态这些浏览器能力时才用它。类比：餐桌上的调料，顾客自己拿。], [仍会先在服务端预渲染 HTML。],
  [客户端边界], ["use client" 划出的代码分界], [写着 "use client" 的文件和它导入的组件跑在浏览器，其余留在服务器。类比：前后厅之间的一道门。], [整页都标上等于放弃服务端渲染。],
  [App Router], [用文件夹和文件决定网址的路由方案], [app/ 下的文件夹和文件直接映射成网址，page.tsx 是页面，layout.tsx 是外框。类比：地址加科室。], [是 Next.js 的约定，不是 HTTP 的规定。],
  [Route Handler], [把网址变成 JSON 接口的文件], [app/api 下的 route.ts 定义 GET、POST 等函数，一个文件对应一个接口地址。类比：对外的取餐窗口。], [与 Server Action 的区别：对外回应网址。],
  [RSC], [React Server Components 的缩写], [React 对「服务端渲染加客户端交互」这套分工的称呼，Next.js 默认按它划分组件。类比：前后厅各司其职。], [指一种设计模式，不是一个 npm 包名。],
  [预渲染], [先生成好 HTML 再发给浏览器], [服务器先把页面渲染成 HTML 发出去，用户不用等浏览器再跑一遍，这是 SSR 的核心步骤。类比：菜先做好再上桌。], [之后浏览器仍会执行客户端 JS 接上页面。],
  [`hydrate`], [浏览器把已有 HTML 接上交互], [浏览器先显示下载到的 HTML，再跑客户端 JS，把事件监听挂到已有标签上，中文常译作注水。类比：给菜配餐具。], [不是重新渲染页面，别和预渲染混淆。],
  [`useState`], [声明组件内部会变的值], [组件自己记着的值，写作 const [count, setCount] = useState(0)，只能用 setCount 改。类比：手里的记事板。], [直接赋值不触发重画。],
  [`useEffect`], [组件渲染完要做的副作用], [第二个参数是依赖数组，依赖变了才重跑回调，适合放订阅、定时器、外部请求。类比：装修完之后的联动动作。], [依赖漏写会不同步，写错会死循环。],
  [`useActionState`], [把 Server Action 的返回值变成状态], [它接收一个 Server Action 和初始状态，返回当前 state 和能绑给表单的 action。类比：传菜口的托盘。], [只能在客户端组件里用。],
  [`FormData`], [浏览器里表示表单数据的对象], [提交时浏览器把各输入框的值收成 FormData，它也是 fetch 和 Server Action 传数据的常用格式。类比：填好的三联单。], [只能读不能直接改。],
  [`revalidatePath`], [让某个路径的缓存失效], [写入后调用它，Next.js 会在下次请求重新渲染这个路径，否则可能仍显示旧缓存。类比：按一下刷新铃。], [只刷新页面数据，不转发请求。],
  [`revalidateTag`], [按标签让缓存失效], [一次让多个页面失效时用标签更省事：读取数据时打标签，写入后按标签批量清理。类比：一排菜牌贴同一标签。], [标签用错会导致该刷的没刷或多刷。],
  [`notFound`], [渲染 404 页面], [数据查不到时调用它，Next.js 渲染 not-found 页面并返回 404 状态码。类比：翻完抽屉没找到。], [要主动调它，默认可能渲染成空页面。],
  [`layout`], [套在所有子页面外面的布局], [app/layout.tsx 包住该目录下所有页面，切换页面时它不重渲染，常放导航栏页脚。类比：餐厅的店面招牌。], [它只负责外框，不负责页面内容。],
  [动态路由], [把网址的一段变成参数], [app/posts/[id]/page.tsx 对应 /posts/123，方括号那段会作为参数传给组件。类比：取件码格子。], [名字写错或没校验，参数会是 undefined。],
  [错误边界], [兜住组件渲染时的异常], [app/error.tsx 定义错误边界，子组件出错时由它渲染兜底界面，必须是客户端组件。类比：厨房备用灶台。], [只兜渲染期错误，不处理请求失败。],
  [`globalThis`], [全局对象，热更新后靠它保住数据], [热更新会重新执行模块，普通变量被重置；数组挂到 globalThis 上就能活过这次重置。类比：墙上的白板。], [生产环境重启仍会清空，不是持久化方案。],
)