#import "theme.typ": *

#show: doc.with(
  title: "Node + Express",
  subtitle: "最小可用的 REST 后端",
  kicker: "BACKEND · 04",
  accent: rgb("#B45309"),
  tags: ("Node 24", "Express 5", "REST"),
  features: (
    ("01", "中间件", "请求穿过洋葱模型"),
    ("02", "Router", "按资源拆路由"),
    ("03", "REST", "用状态码表达语义"),
  ),
  lead: [
    一个书籍 API：分页、搜索、校验、统一错误、请求 id、自动化测试。
    代码不多，但把 Express 里最容易写错的几件事都摆出来了。
  ],
  meta: ("Runnable Demo", "2026-12"),
)

= 零基础预备

#lead[
  这一章只讲读懂后面几章要用的公共语言：JavaScript、HTTP 请求、JSON、命令行、API 和 REST。
]

== 先分清三个角色：客户端、服务器、后端

把一次请求想成在餐馆吃饭：客户端是点单的客人，服务器是餐馆本身，后端是后厨里
做菜的人。这套规矩就是 HTTP。

落到代码上：客户端是浏览器或终端里的 curl，服务器是一直开着等请求的程序，
后端是真正写业务的那部分。类比到此为止：一次请求只有一条消息。

#why(title: "为什么这一章排在最前面")[
  后面会反复出现一句「express.json() 必须放在路由前面」。这不是风格偏好，
  而是请求按顺序穿过中间件的直接后果。
]

== JavaScript 速成：读 demo 只需要这些语法

Node.js 跑的是 JavaScript。demo 源码里最扎眼的是箭头函数、解构和三个点，
本节只讲用得上的。

对象是键值对，数组装一串同类数据：

```js
const book = { title: '重构', year: 2018, tags: ['工程', '重构'] }
book.title                  // 读一个字段
const books = [{ title: 'A' }, { title: 'B' }]
books.map((b) => b.title)   // 每个都换成标题，得到新数组
books.find((b) => b.year > 2000) // 找到第一个符合条件的
```

函数把一段动作打包，两种写法意思一样：

```js
function add(a, b) { return a + b }
const add = (a, b) => a + b
```

括号里是参数，return 后面是返回值。箭头函数的函数体用花括号包住时必须自己写 return。

解构用来拆包，展开（三个点）用来拼包：

```js
const { title, year } = book            // 从对象里取出来
const newer = { ...book, year: 2024 }   // 复制一份再改字段
```

demo 的更新接口靠最后那句做到只改传进来的字段。模块用 import 引入、export 导出。

Promise 像一张取餐号牌：牌号先到手，成了或砸了都会通知你。async/await 是在取餐口
排队等号，await 那行会停住等结果：

```js
const res = await fetch('http://localhost:3000/health')
const body = await res.json()
try {
  const res = await fetch(url)
} catch (error) {
  console.error(error)
}
```

出错要 try / catch 接住。

#warn[
  await 只能出现在 async 函数里，忘了写 async 就会报错。
]

== HTTP 是什么：一次请求长什么样

一次 HTTP 请求能拆成四样，像一封信：封面写着方法和路径，备注行是请求头，
装东西的是请求体。

- 方法：GET 读、POST 建、PATCH 改、DELETE 删。
- 路径：/api/books/3。
- 请求头：附加说明，比如要什么格式、请求编号。
- 请求体：带的数据本体，GET 一般不带。

响应是对称的：状态码 + 响应头 + 响应体。状态码像快递面单上的状态，机器只看数字
就知道结果；区别是这些数字是固定约定，不能自创。

#table(
  columns: (auto, 1fr),
  [状态码], [什么时候用],
  [200], [成功，有内容],
  [201], [已创建，创建新资源成功],
  [204], [成功但无内容，删除后返回],
  [400], [请求有问题，字段校验没过],
  [404], [不存在，要找的资源没有],
  [500], [服务器错误，代码抛了没接住的异常],
)

#tip[
  状态码是给机器看的：前端、网关、监控都靠它分流。别一律返回 200 再塞 code。
]

URL 问号后面是查询参数，路径里用冒号标出的是路径参数。像超市找货：路径参数是
货架号，查询参数是筛选条件。它们在 req.params 和 req.query 里。

== JSON：接口之间说话用的格式

JSON 是纯文本数据格式，像搬家用的统一纸箱：不管谁搬，标签种类固定，哪一端的
工具都认得。区别是纸箱能塞任何东西，JSON 的类型写死了。

```json
{ "title": "重构", "year": 2018, "tags": ["工程"], "available": true, "author": null }
```

它只有六种类型：对象、数组、字符串、数字、布尔、null。和 JavaScript 只差一处：
没有单引号。两个必须记住的函数：

```js
const obj = JSON.parse(text)       // 文本变对象
const text = JSON.stringify(obj)   // 对象变文本
```

express.json() 就是帮你把请求体里那段 JSON 文本自动变成 req.body。

== 命令行与 npm：怎么把代码跑起来

终端就是「你打字给电脑执行」的那个黑窗口：启动服务、装依赖、看报错都在里面做。

后端离不开 Node.js：它把 V8 引擎搬到服务器上。可以想成剧院：演员只管演戏，
舞台灯光是环境提供的。

npm 是包管理器，一个包就是别人写好、装来就能用的代码。像按清单取货：
package.json 是清单，node_modules 是货。

```bash
npm install
```

装完后，scripts 字段里那几条命令用 npm run 执行：dev 用 node --watch 启动，
start 正常启动，test 跑测试。

== API 与 REST：为什么大家都在说这两个词

API 是系统对外开放的接口集合，像餐厅菜单：能点什么、点什么付什么、多久能上。
本册的书籍 API 有五个入口：列表、详情、创建、更新、删除。

REST 是围绕资源和 HTTP 方法的接口风格，像图书馆借阅规则：架位标签是 URL，
动作区分借还，回执标记是状态码。

三条常见约定：URL 用名词复数；动作交给 HTTP 方法；状态码表达结果，
不在 body 里再发明一套 code。

#practice[
  打开浏览器开发者工具的网络面板，随便访问一个网站，找出它的状态码、请求头和
  响应体，对照本节说的四样东西看一遍。
]

#callout("读完自检")[
  你能说出一条 HTTP 请求里方法、路径、请求头、请求体分别是什么吗？
能解释 JSON 和 npm 吗？答得上，再读 demo 源码就不卡名词了。
]

= 技术栈全景

#lead[
  Express 是 Node.js 生态里最经典的 Web 框架。它不规定目录结构，只提供路由与
中间件两样东西。代价是架构要自己定。
]

先把三个词摆清楚：Node.js 是运行时，让 JavaScript 能在服务器上跑；
Express 是 Web 框架，给你路由和中间件；npm 装依赖。

Node.js 24 是当前的 LTS 主线，Express 5 已稳定。相比 Express 4，Express 5 原生
支持 async 路由：Promise 被 reject 时自动交给错误中间件。

#pipeline[HTTP 请求][中间件与路由][JSON 响应]

#callout("一句话理解")[
  Express 应用就是一条中间件流水线：每个函数决定继续往下走、改写内容，还是就地结束这次请求。
]

== 这套组合的定位

#table(
  columns: (auto, 1fr),
  [定位], [轻量 HTTP 框架，适合 API 与中小型服务],
  [核心语言], [JavaScript / TypeScript],
  [运行时], [Node.js],
  [本 demo], [书籍 CRUD，内存存储，node:test 测试],
  [学习难度], [低：会 JS 就能起步；工程化要另学],
)

Express 适合快速做 API、Webhook、内部工具。大型项目通常会加一层约定，
比如 NestJS。选型看的是团队维护成本。

== 版本基线

#table(
  columns: (auto, 1fr, 1fr),
  [包], [本 demo 版本], [作用],
  [`node`], [24.19 LTS], [运行时],
  [`express`], [5.3.0], [路由与中间件],
  [`node:test`], [内置], [测试运行器],
)

= 核心心智模型

#lead[
  这一章只讲四件事：中间件顺序、路由匹配、错误处理、HTTP 语义。
吃透这四件事，项目就不会写成「一堆 if」。
]

== 中间件是洋葱

中间件是签名为 (req, res, next) 的普通函数，app.use 把它压进栈，请求从上往下穿、
响应从下往上回，像剥洋葱。这种一层套一层、进去再原路返回的结构，业界常叫洋葱模型。

先把它当成流水线上的工序：请求进来先盖章（编号），再过安检（解析请求体），
最后才到工位（路由）。区别是工序不拍板，中间件能终止请求。

三个参数各管一件事：req 是请求的信息，res 用来回话，next 是放行开关。调用 next()
交给下一个，不调用就自己结束。调用了却不写 return，响应会发两次。

顺序有三条硬规则：express.json() 必须在读 req.body 的路由之前；404 必须在所有
路由之后；错误处理中间件必须放最后。

#codefile("demo/src/app.js · 应用装配")[
  #src("../demo/src/app.js", "js", from: 1, to: 23)
]

对照这段代码看：requestId 编号、express.json() 解析请求体、booksRouter 挂路由，
最后两行是 404 和错误处理。

== 路由是「方法 + 路径」

路由把方法加路径绑到处理函数上。router.get('/:id') 只匹配 GET，:id 是路径参数，
从 req.params.id 取。demo 先用 express 的 `Router` 造出一个小路由器 router，
再整体挂到 app.use('/api/books', booksRouter) 上，路由文件就不用关心前缀。

像医院分诊台：挂号说清挂什么科，就送到对应诊室。区别是分诊台会看情况判断，
Express 只按注册顺序比对，命中就停。更具体的路径写前面。

#codefile("demo/src/routes/books.js · CRUD 路由")[
  #src("../demo/src/routes/books.js", "js", from: 20, to: 57)
]

这五条路由就是 API 的五个入口，每个处理函数都很短：取参数、查数据、返回。
复杂逻辑留在 store.js 和 validation.js。

== 错误处理是四参数函数

Express 靠参数个数区分普通中间件和错误处理中间件：必须是 (err, req, res, next)
四个参数，少一个就等不到错误。

它像最后一道兜底窗口，前面任何工序报错都由它接住，换成一张统一回执。
区别是它得守住四个参数的签名。

路由里 throw new HttpError(404, ...) 会一路冒泡到最后一个中间件。Express 5 里
async 被 reject 时也走这条路。

#codefile("demo/src/middleware/error.js · 统一错误响应")[
  #src("../demo/src/middleware/error.js", "js", from: 1, to: 23)
]

#warn[
  响应已发出后再调用 res.json() 会抛 ERR_HTTP_HEADERS_SENT，
错误中间件里先判断 res.headersSent。
]

== HTTP 语义要准确

#table(
  columns: (auto, auto, 1fr),
  [操作], [成功状态], [说明],
  [GET 列表], [200], [返回 `{ data, total, page, pageSize }`],
  [GET 单条], [200 / 404], [不存在时返回 404，而不是空对象],
  [POST], [201], [返回新资源，并带 Location 头],
  [PATCH], [200 / 404], [只更新传入字段],
  [DELETE], [204 / 404], [成功时没有响应体],
  [参数错误], [400], [返回字段级 details],
)

#tip[
  状态码不是装饰。前端、网关、监控都依赖它判断结果。不要一律返回 200，
  再用 code 字段放在 body 里。
]

= Demo 解剖

#lead[
  demo 分成四层：数据、校验、路由、应用装配。每一层都能单独测试。
]

== 文件职责

#table(
  columns: (auto, 1fr),
  [文件], [职责],
  [`src/app.js`], [创建应用，装配中间件与路由],
  [`src/server.js`], [监听端口，处理优雅退出],
  [`src/routes/books.js`], [书籍 CRUD 路由],
  [`src/validation.js`], [字段校验与规范化],
  [`src/data/store.js`], [内存数据与查询],
  [`src/middleware/error.js`], [404 与统一错误响应],
  [`src/middleware/request-id.js`], [给每个请求编号],
  [`src/http-error.js`], [带状态码的错误类型],
  [`test/books.test.js`], [启动临时服务器，走真实 HTTP],
)

这张表就是一张地图：看报错时先判断问题出在哪一层，再去翻那个文件。像餐馆后厨
一样各管一段，出问题才看得出该找谁。

== 一条请求的生命周期

#pipeline[请求 id 与解析][路由匹配][校验/读写并响应]

以 POST /api/books 为例：requestId 先编号，express.json() 把请求体变成 req.body，
路由匹配到 POST / 后校验字段，不合格抛 400；通过则建新书，最后回 201。

#codefile("demo/src/middleware/request-id.js · 请求编号")[
  #src("../demo/src/middleware/request-id.js", "js", from: 7, to: 12)
]

编号的价值在出错时才体现：日志、错误响应、监控里的同一个编号能把一次请求的
痕迹串起来。

== 数据从哪来：内存存储

#codefile("demo/src/data/store.js · 分页查询")[
  #src("../demo/src/data/store.js", "js", from: 36, to: 53)
]

store.js 用一个数组当数据库，查询三步：按关键词过滤、切出这一页、包成对象返回。
它快，但重启就没了。换真数据库时只换这一层。

== 输入怎么被校验

#codefile("demo/src/validation.js · 字段校验")[
  #src("../demo/src/validation.js", "js", from: 11, to: 26)
]

校验要做两件事：判断合不合法，以及把不合法的部分告诉调用方。demo 把错误收进
errors 数组，最后抛成带 details 的 400，前端能定位到字段。

== 测试怎么跑

#codefile("demo/test/books.test.js · 测试启动方式")[
  #src("../demo/test/books.test.js", "js", from: 9, to: 31)
]

测试直接 listen(0) 拿随机端口，再用 fetch 走真实 HTTP，测的是完整链路。每个
测试前重置数据，避免相互污染。

#practice[
  给 GET /api/books 加一个 sort=year 参数，支持按年份升降序，并补一条测试。注意校验非法值，默认回到创建时间排序。
]

= 运行与调试

#lead[
  后端的第一课不是写代码，是把服务跑起来、看到请求真的进去。
]

== 启动前的三件事

装依赖、选端口、确认目录。demo/package.json 的 scripts 字段里定义了三个命令：

#table(
  columns: (auto, 1fr),
  [`npm install`], [安装依赖],
  [`npm run dev`], [`node --watch`，改文件自动重启],
  [`npm start`], [启动服务，默认 3000 端口],
  [`npm test`], [运行 `node:test` 测试],
)

端口是操作系统用来区分进程的编号，一个端口只归一个程序。像大楼里的窗口号：
整栋楼一个总机地址，报了窗口号才找得到那扇窗。demo 默认 3000。

#codefile("demo/src/server.js · 启动与优雅退出")[
  #src("../demo/src/server.js", "js", from: 1, to: 12)
]

server.js 是 demo 唯一的入口文件：createApp() 造出应用，listen(port) 开始监听。
这叫优雅退出，像餐厅打烊：不再接新单，做完再关门。

== 用 curl 敲一条请求

#codefile("终端")[
```bash
curl http://localhost:3000/health
curl "http://localhost:3000/api/books?q=node&page=1&pageSize=5"
curl -X POST http://localhost:3000/api/books \
  -H "content-type: application/json" \
  -d '{"title":"重构","author":"Martin Fowler","year":2018}'
```
]

三条命令分别是查健康、查列表、创建一本新书。第一条不用带方法，curl 默认就是 GET。
第三条用 -X POST 指定方法，-H 指定请求头。

== 怎么读返回

curl 默认会把响应头也打出来，第一行是 HTTP 版本和状态码：

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
X-Request-Id: 6f1c0e3a-1f5a-4f4e-9d51-0b1c9a2f7c33
```

第一行是状态码，200 表示成功；中间的 X-Request-Id 就是前面说的请求编号。
再往后空一行就是响应体，也就是 JSON。

```bash
curl -i http://localhost:3000/health
```

#warn[
  demo 用内存数组存数据，重启即清空。生产环境要换成数据库，并补上事务、索引、
  连接池与迁移脚本。不要把「能跑」当成「能上线」。
]

= 常见坑

#lead[
  下面五个坑，新手几乎都会踩一次。看到报错时先想想是不是这里。
]

== 中间件顺序写反

express.json() 放在路由后面，req.body 就是 undefined；404 放在路由前面，
请求全被 404 截胡。记住「解析 → 业务 → 404 → 错误」。

== 错误处理函数少写 next

(err, req, res) 只有三个参数，Express 会把它当普通中间件，永远不会处理错误。
四个参数缺一不可。

== 忘记 return

res.json(...) 之后继续执行，可能又发一次响应，报 ERR_HTTP_HEADERS_SENT。
写 return res.status(...).json(...)。像递完回信还讲话，会收到两张回信。

== 在请求里做重计算

Node.js 是单线程事件循环。同步的 fs.readFileSync、大循环、复杂加密会阻塞所有请求，
服务像死了一样。用异步 API，或把重任务丢到 worker thread。
事件循环像只有一人的窗口：他算难题，后面都得等。

== 只校验前端

前端的 required、maxlength 可以被绕过，任何人都能用 curl 直接发请求。
服务端必须重新校验。像自助售票机：提示只给人看，进闸口还得验票。

#tip[
  上面五条都和「顺序」或「分层」有关。排查顺序：先确认中间件顺序，再确认路由
有没有命中，最后才看业务逻辑。
]

= 学习路线

#lead[
  这本手册到这儿就结束了。下面是把它变成真本事的四个阶段。
]

#table(
  columns: (auto, 1fr, 1fr),
  [阶段], [重点], [产出],
  [1. HTTP], [方法、状态码、请求头、请求体、JSON], [能用 curl 调通一个 API],
  [2. Express], [路由、中间件、错误处理], [一个 CRUD 服务],
  [3. 数据], [SQL、ORM、事务、迁移], [接 PostgreSQL 的 API],
  [4. 生产], [鉴权、日志、限流、部署], [有监控的服务],
)

第 1 阶段就是「零基础预备」那一章加一点 curl 练习。第 2 阶段是本册的 demo；
第 3 阶段换掉内存存储；第 4 阶段把服务放到网上。

#practice[
  1. 把内存存储换成 SQLite，路由与校验代码不变。
  2. 加一个 POST /api/books/:id/borrow，用 409 表示已借出。
  3. 给错误响应加 requestId 字段，日志里打印同一个 id。
]

#callout("读完自检")[
  你能说清一个请求从进入到返回，依次经过哪些中间件吗？中间某个环节抛错，会落到
哪个函数？能回答，Express 的骨架就掌握了。
]

= 术语表

#lead[
  这一页是全书的词表。碰到不认识的词，回来看一眼就行；每行说法都和正文一致。
]

#table(
  columns: (auto, 1fr, 1.4fr, 1fr),
  [名词], [一句话解释], [详细解释], [常见误区或例子],
  [Node.js], [服务器端的 JS 运行环境], [像剧院的舞台：演员只管演戏，舞台灯光由环境提供。它把 V8 引擎搬到服务器上，让 JavaScript 也能写后端。], [不是语言],
  [npm], [Node.js 的包管理器], [像按清单取货的仓库：清单是 package.json，货放 node_modules，取货单是 package-lock.json。], [不进 git],
  [中间件], [请求路上的处理函数], [像流水线工序：先盖章再过安检才到工位。它是签名 (req, res, next) 的普通函数，按注册顺序串成流水线。], [不调 next() 就停],
  [洋葱模型], [请求向内穿、响应向外翻], [像剥洋葱：请求从外往里进入，响应从里往外返回，每层的 next() 对应一次向内调用，结束时再逐层退出。], [别写成直线],
  [错误处理中间件], [接住错误并转成响应], [像最后一道兜底窗口，前面任何工序报错都由它接住。它必须是 (err, req, res, next) 四个参数。], [少一个参数无效],
  [优雅退出], [收到停止信号后先做完手上的活再退出], [像餐厅打烊：不再接新单，把手上那张做完再关门。服务收到停止信号时先 server.close() 等在途请求做完。], [超时强退是兜底],
  [`Router`], [打包一组路由的小路由器], [像前台取号机：先把一组号段管起来，再整体挂到 app.use('/api/books', booksRouter) 上，路由文件就不必关心前缀。], [仍按顺序匹配],
  [状态码], [HTTP 用数字表达结果], [像快递面单上的状态：已揽收、派送中、已签收。区别是这些数字是固定约定，不能自创，比如 200 成功、404 不存在。], [别一律 200],
  [请求头], [请求上的键值说明信息], [像信封上的备注行：正文装东西，备注行说明格式和来路。demo 用 X-Request-Id 收编号，也写回响应头。], [常用 X- 前缀],
  [请求体], [请求携带的数据本体], [像信封里装的那张纸：信封上是头，纸上是数据。express.json() 把它解析成 req.body，代码里直接用。], [不写就 undefined],
  [查询参数], [URL 问号后的筛选条件], [像收银台上的筛选条件：关键词、翻到第几页。它写在问号后面，从 req.query 读，永远是字符串。], [全是字符串],
  [路径参数], [路径里用冒号标出的值], [像货架号：3 号书架就是路径里的 id。路径参数用冒号标记，从 req.params 拿到，它是字符串。], [拿到的也是字符串],
  [JSON], [通用的纯文本数据格式], [像统一规格的纸箱：不管谁搬，标签种类固定。它只有对象、数组、字符串、数字、布尔、null 六种类型。], [键名必须用双引号],
  [REST], [围绕资源的接口风格], [像图书馆借阅规则：架位标签是 URL，动作区分借还，回执标记是状态码。它不是协议，是大家同意的约定。], [URL 用名词复数],
  [API], [系统对外开放的接口集合], [像餐厅菜单：写清能点什么、点什么付什么、多久能上，厨房怎么做不归你管。本册的书籍 API 有五个入口。], [API 说能力，REST 说风格],
  [Promise], [将来才有结果的对象], [像取餐号牌：牌号先到手，成了会通知你，没成也会通知你。用 then 或 await 取结果，失败用 catch 接住。], [结果一旦定下就不变],
  [`async/await`], [同步写法等待异步结果], [像在取餐口排队等号：代码一行行往下写，那一行会停住等结果。函数要先标成 async，才能写 await。], [await 只能写在 async 里],
  [事件循环], [单线程调度异步任务], [像只有一人的服务窗口，有人喊号就处理下一个。主线程只有一个，它取出等待中的回调，所以同步重活会卡住服务。], [同步读文件会堵住服务],
  [端口], [区分不同服务的数字], [像大楼里的窗口号：整栋楼一个总机地址，报了窗口号才找得到那扇窗。demo 默认 3000，每个端口只归一个进程。], [被占用会报 EADDRINUSE],
  [`express.json()`], [把请求体解析成对象], [像帮你拆箱并把东西摆好，装好后 req.body 就是摆好的内容。它只处理 application/json 这类请求体。], [要装在路由之前],
  [`HttpError`], [带状态码的自定义错误], [像一张写明原因的退单：状态码是编号，message 是原因。throw new HttpError(404, ...) 后错误会一路冒泡上去。], [要用 throw，不要 return],
)
