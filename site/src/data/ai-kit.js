// Hand-written companion content: how to talk to an AI coding assistant about
// each stack, and three questions to check that the basics landed.

export const AI_KIT = {
  'react-vite': {
    say: [
      '说清状态放在哪：哪些数据是组件内 state，哪些来自 props 或自定义 Hook。',
      '指定技术基线：React 19 + Vite + TypeScript，函数组件加 Hooks，不用 class 组件。',
      '说明数据要不要持久化（localStorage 还是接口），要不要路由。',
    ],
    check: [
      '列表有没有稳定的 key；有没有原地 push / sort 之后直接 setState。',
      'useEffect 的依赖数组是否完整；有没有用 effect 去算本可以派生出来的数据。',
      '是否混进了过时写法（findDOMNode、componentWillMount 之类）。',
    ],
    prompt: '用 React 19 + Vite + TypeScript 做一个「习惯打卡」单页应用：习惯列表存 localStorage，完成率和连续天数由列表派生，不要另存 state。先给我组件树和状态归属方案，确认后再写代码。',
    quiz: [
      {
        q: '完成率、连续天数这类可以从列表算出来的数据，应该怎么处理？',
        options: ['另存一份 state，每次更新时同步', '渲染时由列表派生计算，需要时用 useMemo 缓存', '放进 useEffect 里再 setState', '存在 useRef 里'],
        answer: 1,
        why: '能算出来的就不要存。另存一份会出现两份数据不同步的经典 bug。',
      },
      {
        q: '同一个事件里连续调用三次 setCount(count + 1)，count 会增加多少？',
        options: ['1', '3', '0', '取决于渲染速度'],
        answer: 0,
        why: '一次渲染拿到的是那一刻的快照。要基于上一次的值更新，用函数式写法 setCount(c => c + 1)。',
      },
      {
        q: '列表渲染时 key 最稳妥的做法是？',
        options: ['用数组下标', '用 Math.random()', '用稳定的 id', '不需要 key'],
        answer: 2,
        why: '下标会随排序和删除变化，React 会把旧状态错配到别的行；随机数每次渲染都变，等于没有缓存。',
      },
    ],
  },
  'vue-vite': {
    say: [
      '说明用 Composition API + <script setup> + TypeScript，新项目不要 Options API。',
      '状态归属：组件内用 ref / reactive，跨页面用 Pinia store。',
      '明确是否用单文件组件（SFC），要不要 Vue Router。',
    ],
    check: [
      'v-for 的 :key 是否绑定稳定 id，而不是下标。',
      'computed 里有没有副作用（发请求、改别的状态）；watch 有没有被当成 computed 用。',
      'props 是否被直接修改——应该通过 emit 或 defineModel 交给父组件。',
    ],
    prompt: '用 Vue 3 + Vite + TypeScript（<script setup>）做一个轻记账应用：账目列表放 Pinia store，表单组件通过 emit 提交，统计用 computed。先列文件结构，再写代码。',
    quiz: [
      {
        q: 'Vue 3 的 <script setup> 里定义的状态属于哪种写法？',
        options: ['Composition API（ref / reactive）', 'Options API 的 data()', 'Vuex 的 state', '只能是 computed'],
        answer: 0,
        why: '<script setup> 是 Composition API 的语法糖，状态用 ref 或 reactive 声明。',
      },
      {
        q: '父组件传进来的 props，子组件应该怎么改？',
        options: ['直接修改', '通过 emit 事件通知父组件修改', '用 v-model 强制同步', '先放进 data 再改'],
        answer: 1,
        why: 'props 向下、事件向上。直接改 props 会让数据流难以追踪。',
      },
      {
        q: 'computed 和 watch 的区别是？',
        options: ['没有区别', 'computed 计算派生值并缓存，watch 用于在变化时做副作用', 'watch 性能更好', 'computed 只能写在模板里'],
        answer: 1,
        why: 'computed 是「由别的数据算出一个值」，watch 是「数据变了，我要做点什么」。',
      },
    ],
  },
  nextjs: {
    say: [
      '明确用 App Router 还是 Pages Router；新项目默认 App Router。',
      '说清哪些部分在服务端渲染、哪些需要交互（也就是 use client 的边界）。',
      '说明数据怎么读写：Server Component 直接读、Server Action 写，还是 Route Handler。',
    ],
    check: [
      'use client 是否加在了不需要交互的文件上，把整页都变成了客户端组件。',
      'Server Component 里是否用了 useState、useEffect、localStorage——这些会直接报错。',
      '写完数据后有没有 revalidatePath / revalidateTag，否则页面不会刷新。',
    ],
    prompt: '用 Next.js App Router + TypeScript 做留言墙：页面是 Server Component 直接读数据，表单是 Client 组件，用 Server Action 写入并 revalidate。先说明渲染边界，再写代码。',
    quiz: [
      {
        q: 'App Router 里，app/page.tsx 默认是什么组件？',
        options: ['客户端组件', '服务端组件', '共享组件', '中间件'],
        answer: 1,
        why: 'App Router 默认都是 Server Component，只有写了 use client 的才是客户端组件。',
      },
      {
        q: '什么时候需要加 use client？',
        options: ['任何页面都要', '需要 useState、useEffect、事件处理等客户端能力时', '需要读数据库时', '需要 SEO 时'],
        answer: 1,
        why: 'use client 标记的是「交互边界」，不是「整个页面」。',
      },
      {
        q: 'Server Action 写入成功但页面没更新，最可能缺了什么？',
        options: ['重新验证缓存（revalidatePath / revalidateTag）', '刷新浏览器', '重新登录', '重新构建'],
        answer: 0,
        why: '服务端渲染的结果有缓存，写入后要显式让相关路径或标签失效。',
      },
    ],
  },
  'node-express': {
    say: [
      '说明这是 REST API 还是全栈渲染；用 ESM 还是 CommonJS。',
      '约定错误处理方式：统一的错误中间件加统一的 JSON 错误体。',
      '说明要不要校验、鉴权、日志，以及数据存在哪里（内存、文件还是数据库）。',
    ],
    check: [
      '错误中间件是不是四个参数 (err, req, res, next)，并且注册在所有路由之后。',
      '有没有没被 try/catch 或错误中间件兜住的 throw；异步调用是否都 await 了。',
      '响应里有没有把堆栈、密钥这类敏感信息返回给客户端。',
    ],
    prompt: '用 Express 写一个书籍 REST API：GET / POST / DELETE /api/books，支持 q、page、pageSize 查询参数，请求体做校验，错误统一返回 JSON。先给路由表和中间件顺序。',
    quiz: [
      {
        q: 'Express 的错误处理中间件必须有几个参数？',
        options: ['2 个', '3 个', '4 个（err, req, res, next）', '任意'],
        answer: 2,
        why: 'Express 靠参数个数来识别错误中间件，少一个就不会被当作错误处理器。',
      },
      {
        q: 'app.use(express.json()) 应该注册在哪里？',
        options: ['所有路由之前', '路由之后', '错误中间件之后', '任意位置'],
        answer: 0,
        why: '中间件按注册顺序执行，解析请求体必须发生在读取 req.body 的路由之前。',
      },
      {
        q: '路由里抛了错或 await 失败却没有任何捕获，会怎样？',
        options: ['自动返回 500', '请求挂起或进程崩溃', '浏览器自动重试', '返回 400'],
        answer: 1,
        why: 'Express 4 不会自动捕获异步错误，需要 try/catch 再交给错误中间件。',
      },
    ],
  },
  'python-fastapi': {
    say: [
      '指定 Python 版本和 Pydantic v2；数据模型用 BaseModel 定义。',
      '说明路由是同步还是 async，以及数据库驱动是同步还是异步。',
      '说明需要注入什么（Depends）：数据库会话、当前用户等。',
    ],
    check: [
      '有没有用 response_model 限制返回字段，避免把多余或敏感字段带出去。',
      '错误是否用了 HTTPException，并带合适的 status code。',
      '启动命令的模块路径是否正确：uvicorn app.main:app --reload。',
    ],
    prompt: '用 FastAPI + Pydantic v2 写任务 API：GET /tasks、POST /tasks、PATCH /tasks/{id}，数据先放内存列表，用依赖注入提供存储对象。先给路由表和模型定义。',
    quiz: [
      {
        q: 'FastAPI 的请求体校验和自动文档主要靠什么？',
        options: ['手写 if 判断', 'Pydantic 模型（BaseModel）', '单独的 JSON Schema 文件', '中间件'],
        answer: 1,
        why: '类型注解加 Pydantic 模型同时驱动校验、序列化和 OpenAPI 文档。',
      },
      {
        q: '想在多个路由之间共享数据库会话之类的逻辑，用什么机制？',
        options: ['全局变量', '依赖注入 Depends', '装饰器', '中间件'],
        answer: 1,
        why: 'Depends 是 FastAPI 的依赖注入入口，也方便在测试里替换实现。',
      },
      {
        q: '开发时自动重载的启动命令是？',
        options: ['python app.py', 'uvicorn app.main:app --reload', 'flask run', 'fastapi start'],
        answer: 1,
        why: '模块路径写成 app.main:app（模块:实例），--reload 才会监听文件变化。',
      },
    ],
  },
  'go-gin': {
    say: [
      '说明模块名和 Go 版本；处理函数里是否需要 context 超时控制。',
      '约定分层：router → handler → service，以及错误统一返回什么 JSON。',
      '说明用 database/sql、sqlx 还是 GORM。',
    ],
    check: [
      '每个可能失败的调用之后是否检查了 err——这是 AI 写 Go 最常漏的地方。',
      'go mod tidy 跑过没有；导入路径是否和模块名一致。',
      '有没有忘记关闭 rows、resp.Body，或者起了没有退出路径的 goroutine。',
    ],
    prompt: '用 Gin 写书籍 API：路由按 /api 分组，handler 只做参数绑定和响应，业务放 service，错误统一返回 JSON。先给目录结构和路由表，再写代码。',
    quiz: [
      {
        q: '忽略函数返回的 error 会怎样？',
        options: ['编译失败', '带着错误数据继续执行，问题很难排查', '自动重试', '立刻 panic'],
        answer: 1,
        why: 'Go 的错误要显式处理。不检查 err 不会报错，只会悄悄走错分支。',
      },
      {
        q: 'Gin 里把请求体绑定到结构体并做校验，通常用？',
        options: ['ShouldBindJSON 配合 validator 标签', '手动解析字符串', '反射遍历字段', 'context'],
        answer: 0,
        why: 'ShouldBindJSON 会按结构体标签完成绑定和校验，省掉大量样板代码。',
      },
      {
        q: 'go mod tidy 的作用是？',
        options: ['编译项目', '下载依赖并更新 go.mod / go.sum', '运行测试', '格式化代码'],
        answer: 1,
        why: '它会补齐缺失的依赖、移除多余的，并同步 go.sum。',
      },
    ],
  },
  'spring-boot': {
    say: [
      '指定 Spring Boot 3.x + Java 17 以上；构建工具用 Maven 还是 Gradle。',
      '说明分层：Controller / Service / Repository，以及用不用 Lombok、Spring Data JPA。',
      '约定统一异常处理和返回体格式。',
    ],
    check: [
      '依赖注入是否用了构造器注入，而不是 @Autowired 字段注入。',
      'application.yml 里的端口和数据源是否和实际环境一致。',
      '启动类的包位置是否覆盖了所有 Bean，有没有循环依赖。',
    ],
    prompt: '用 Spring Boot 3 + Java 17 写书籍 REST API：Controller 只做映射，Service 持有业务，Repository 用 Spring Data JPA，异常统一由 @RestControllerAdvice 处理。先给包结构。',
    quiz: [
      {
        q: 'Spring Boot 推荐的依赖注入方式是？',
        options: ['@Autowired 字段注入', '构造器注入', '静态变量', '自己 new 对象'],
        answer: 1,
        why: '构造器注入让依赖显式可见，也方便测试；字段注入不利于单元测试。',
      },
      {
        q: '想让所有控制器返回统一格式的错误体，通常用？',
        options: ['每个方法里 try/catch', '@RestControllerAdvice 加 @ExceptionHandler', 'Filter', '配置文件'],
        answer: 1,
        why: '全局异常处理器把错误处理从业务代码里抽出来，集中返回一致的 JSON。',
      },
      {
        q: '@RestController 和 @Controller 的区别是？',
        options: ['没有区别', '@RestController 的返回值直接写进响应体（默认 JSON）', '只能返回 HTML', '性能更好'],
        answer: 1,
        why: '@RestController 相当于 @Controller 加 @ResponseBody。',
      },
    ],
  },
  flutter: {
    say: [
      '说明目标平台（Android / iOS / Web / 桌面）和 Flutter 版本。',
      '选定状态管理方案：setState、Provider、Riverpod 或 Bloc，选一个并坚持。',
      '说明要不要本地持久化（shared_preferences / sqflite）和路由（go_router）。',
    ],
    check: [
      'setState 包住的是否只有真正变化的子树；build 里有没有做异步或创建控制器。',
      '列表项有没有稳定的 key；长列表是否用 ListView.builder 懒构建。',
      '布局报错是否来自无界约束——Row / Column 里 Expanded 的位置对不对。',
    ],
    prompt: '用 Flutter + Riverpod 写今日习惯应用：习惯列表用状态管理管起来，列表项支持滑动删除，本地持久化用 shared_preferences。先给 Widget 树和状态归属。',
    quiz: [
      {
        q: 'Flutter 里界面更新的基本单位是？',
        options: ['DOM 节点', 'Widget（不可变，状态变化时重建）', '布局文件', 'Activity'],
        answer: 1,
        why: 'Widget 是不可变的配置描述，状态变化时框架用新的 Widget 树重建界面。',
      },
      {
        q: 'setState 的作用是？',
        options: ['直接修改界面', '标记这个 State 需要重建', '发起网络请求', '跳转页面'],
        answer: 1,
        why: 'setState 只是告诉框架「这里的数据变了」，真正的重建由框架完成。',
      },
      {
        q: '想让 Row 里的子组件占满剩余宽度，应该用？',
        options: ['Padding', 'Expanded 或 Flexible', 'Center', 'SizedBox'],
        answer: 1,
        why: 'Expanded / Flexible 在 Flex 布局里分配剩余空间；无界约束是常见报错来源。',
      },
    ],
  },
  pytorch: {
    say: [
      '说明任务类型（分类、回归还是生成）、数据规模、有没有 GPU。',
      '给出张量形状和 dtype；训练循环的 batch 大小、epoch、优化器、学习率。',
      '说明要不要保存 checkpoint，以及用什么指标评估。',
    ],
    check: [
      '训练循环的顺序是否是 zero_grad → forward/loss → backward → step。',
      '验证和推理时是否调用了 model.eval() 和 torch.no_grad()。',
      '张量和模型是否在同一个 device 上；DataLoader 要不要 shuffle。',
    ],
    prompt: '用 PyTorch 写一个二分类训练脚本：Dataset 加 DataLoader，模型是两层 MLP，训练循环打印 loss 和 accuracy，评估时用 eval 加 no_grad。先说明张量形状，再写代码。',
    quiz: [
      {
        q: '训练循环的正确顺序是？',
        options: ['backward → step → zero_grad', 'zero_grad → 前向与 loss → backward → step', 'step → backward', 'loss → step → zero_grad'],
        answer: 1,
        why: '先清梯度，再前向算损失，反向传播，最后更新参数。顺序错了梯度会累加。',
      },
      {
        q: '验证或推理时应该？',
        options: ['保持 train 模式', '调用 model.eval() 并用 torch.no_grad()', '继续 backward', '清空模型'],
        answer: 1,
        why: 'eval 会关掉 dropout 等训练行为，no_grad 省掉梯度计算、加速并省显存。',
      },
      {
        q: '报错 Expected all tensors to be on the same device 说明什么？',
        options: ['数据类型不一致', '张量和模型不在同一个 CPU / GPU 上', 'batch 太大', '学习率太大'],
        answer: 1,
        why: '模型和数据必须在同一设备上，用 .to(device) 统一。',
      },
    ],
  },
  'langchain-rag': {
    say: [
      '说清知识来源（文件、数据库还是网页）和切分策略：chunk 大小与重叠。',
      '指定向量库、嵌入模型和 LLM 提供商；是否需要离线可跑。',
      '说明检索参数（top-k）和回答要求：必须依据资料、不知道就说不知道。',
    ],
    check: [
      '检索到的片段是否真的被放进了 prompt；检索和生成有没有写成一个黑盒。',
      '切分是否把标题和段落硬切开，导致检索到的片段缺上下文。',
      'API Key 是否写死在代码里；有没有留 .env 和示例配置。',
    ],
    prompt: '用 LangChain 做一个离线 RAG 问答：加载本地 Markdown，切分成 chunk，用确定性向量做检索，把 top-3 片段和问题拼成 prompt 交给模型。先给「切分 → 检索 → 生成」的流程，再写代码。',
    quiz: [
      {
        q: 'RAG 里「检索」和「生成」各自负责什么？',
        options: ['检索负责回答，生成负责找资料', '检索找出相关片段，生成基于片段作答', '都由向量库完成', '两者都不需要'],
        answer: 1,
        why: '检索只负责把相关资料找出来，生成负责依据这些资料组织答案。',
      },
      {
        q: '回答不对时，更合理的排查顺序是？',
        options: ['直接换模型', '先看检索到的片段对不对，再看 prompt 和模型有没有用好片段', '把 chunk 调大', '重写问题'],
        answer: 1,
        why: '先分清是「没检索到」还是「没用好」，否则就是在碰运气。',
      },
      {
        q: '文档切分（chunk）的作用是？',
        options: ['压缩文件', '把长文档变成可检索的小片段', '加密内容', '翻译内容'],
        answer: 1,
        why: '检索的基本单位是片段，切分决定了能召回什么样的上下文。',
      },
    ],
  },
}

export const GUIDE = {
  steps: [
    { title: '读一册', body: '每个技术栈 7 章左右，先读「技术栈全景」和「核心心智模型」，建立 vocabulary。' },
    { title: '打个卡', body: '读完一章就标记已读；每天结束时打卡，记下学到的一个点。' },
    { title: '隔天复习', body: '术语和命令会变成卡片，按间隔重复出现；卡住时回到对应章节。' },
  ],
  principles: [
    { title: '先给约束，再要方案', body: '把版本、目录结构、运行方式说清楚，让 AI 先给方案或大纲，确认后再写代码。' },
    { title: '一次只改一件事', body: '小步前进，每一步都能跑起来。出问题时你才说得清是哪一步引入的。' },
    { title: '用文档里的术语提问', body: '说出组件名、命令名和完整的报错原文，AI 更容易命中正确做法。每章末尾的速查表就是为此准备的。' },
    { title: '让 AI 自己列出验证步骤', body: '要求它给出运行命令、预期输出和检查方法，然后你照着跑一遍。' },
    { title: '报错先看原文', body: '把完整错误信息贴给 AI，并说明你刚刚做了什么。描述现象不如给原文。' },
    { title: '不懂就先问为什么', body: '让 AI 解释这段代码的作用和取舍，再决定要不要接受。' },
  ],
  scenarios: [
    { scene: 'AI 给的代码跑不起来', first: '先看报错的第一行；再确认依赖装没装、命令在哪个目录执行、版本对不对。' },
    { scene: '界面不更新', first: '检查是不是原地修改了数组或对象；列表 key 是否稳定。' },
    { scene: '接口返回 404', first: '核对请求路径、方法，以及后端是否真的启动了、端口对不对。' },
    { scene: '样式或布局错乱', first: '看容器有没有高度、是不是无界约束；再检查类名是否拼错。' },
    { scene: 'AI 越改越乱', first: '停下来，回到「先给方案」；把当前代码和预期重新说一遍，只让它改一处。' },
    { scene: '不知道该问什么', first: '先读对应技术栈的「核心心智模型」，用里面的术语来描述你的需求。' },
  ],
}
