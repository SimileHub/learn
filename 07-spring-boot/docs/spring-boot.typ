#import "theme.typ": *

#show: doc.with(
  title: "Spring Boot",
  subtitle: "企业级 Java 的默认答案",
  kicker: "BACKEND · 07",
  accent: rgb("#3F7F2A"),
  tags: ("Java 21", "Spring Boot 3.5", "Maven"),
  features: (
    ("01", "IoC", "容器管理对象与依赖"),
    ("02", "MVC", "注解驱动 HTTP 接口"),
    ("03", "自动配置", "约定优于配置"),
  ),
  lead: [
    一个书籍 API：记录类型、Bean 注入、参数校验、统一异常、MockMvc 测试。
    这套代码在 Spring Boot 项目里几乎每天都会出现，先把骨架搭对，再谈框架深度。
  ],
  meta: ("Code-only Demo", "2026-12"),
)

= 零基础预备

#lead[
  这一章不讲 Spring Boot 本身，只讲读懂它要用的前提：Java 的基本概念、Maven 与 pom.xml、
  JVM 的编译与运行、HTTP 与 REST，以及「依赖注入」这几个字到底在说什么。
]

== Spring Boot 是什么，为什么要有它

写后端程序像一家饭店的后厨：客人点单，后厨做菜。HTTP 是两者的沟通方式，
Spring Boot 是「把后厨的锅碗瓢盆和排班都配齐」的那套工具。

每次重写一遍没有意义，于是有人把它们预先做好、打包成一套「默认装好」的零件——
Spring Boot 就是这套零件的名字：Spring 管对象和依赖，Spring Boot 补齐 Web、校验、
日志、配置与测试。

#callout("类比的边界")[
  「饭店」只说明「接单—做菜—上菜」，没覆盖事务、并发、权限。
]

#why[
  Spring Boot 的价值不是「少写几行代码」，而是「替你把技术选型做完」。
]

== Java 基础：类、对象、接口、注解

类（class）是「一类东西的模板」：「书」规定了书名、作者、ISBN；对象（object）是照模板造出来的那一本。
接口（interface）只规定「要有哪些方法」，不规定怎么做——像插座标准，规定插头形状，
却不管背后接的是冰箱还是洗衣机。

注解（annotation）就是源码里 @ 开头的那段标签，比如 `@RestController`。它本身什么也不做，
只是把信息写在源码上等框架来看：框架启动时扫描标签，按标签决定怎么处理这个类。

#callout("类比的边界")[
  「插座」只覆盖了「形状统一、互不关心内部」，真实接口还要规定参数和返回值。
]

== Maven 与 pom.xml：项目的装箱清单

Maven 是 Java 生态里最常用的构建与依赖管理工具：把第三方库下载到本地、打包成可独立运行的 jar。
pom.xml 是它读的项目说明书——一张清单：用了哪些依赖、什么版本。

打个比方，pom.xml 是一张装箱清单，Maven 是照单采购、验货、装箱的人。

#tip[
  demo 的 pom.xml 没写版本号，因为它继承父工程，版本由父工程统一管理。
]

== JVM：代码是怎么跑起来的

`.java` 文件是人看的源代码，机器不能直接执行。第一步编译：`javac` 把它翻译成一种中间格式，
叫字节码，存成 `.class` 文件。第二步运行：JVM 读字节码、翻译成当前机器的指令、真正执行。

比喻：源代码是剧本，字节码是通用舞台剧剧本，JVM 是任意一个剧团。同一本剧本换个剧团照样能演，
这就是「一次编译，到处运行」。

#callout("类比的边界")[
  字节码仍是中间层，JVM 运行时还要再翻译一次（叫 JIT），并非真的零成本。
]

== HTTP 与 REST：服务器和浏览器怎么对话

HTTP 是浏览器和服务器约定好的一套对话格式。一次对话有两半：请求写「我要什么」
（方法、路径、参数），响应写「结果如何」（状态码、内容）。

方法是动词：`GET` 取、`POST` 新建、`PATCH` 局部修改、`DELETE` 删；路径是名词，指要操作哪个东西，
如 `/api/books/42`。参数分两处：问号后面是查询参数，路径里花括号括起来的是路径参数。
REST 是「怎么设计接口」的风格约定：用 URL 表示资源，用方法表示动作。

#tip[
  状态码是固定约定：200 成功、201 已创建、400 请求不合法、404 不存在、500 服务器出错。
]

== 依赖注入：把「谁需要谁」交给框架

`BookController` 要用 `BookService`，最直觉的写法是自己 `new` 一个。能跑，但有三个麻烦：
依赖一多构造器就变成一长串参数；Spring 那些「统一加事务、加日志」的能力无处下手，
因为对象是你自己造的。

依赖注入（DI）的做法是：对象只声明「我需要什么」，不自己造；框架创建它时把合适的依赖递进来。
比喻：依赖注入像插座和插头，设备只说「我要一个这种规格的插头」，墙上负责递过来。
这个「本来由你创建、现在交给框架创建」的反转，叫 IoC（反转控制）。

#codefile("demo/.../BookController.java · 依赖由外部递进来")[
  #src("../demo/src/main/java/com/example/library/book/BookController.java", "java", from: 21, to: 29)
]

#callout("类比的边界")[
  插座只说明「按规格接线」，不涵盖「多个候选时递哪一个」。
]

#callout("读完自检")[
  1. pom.xml 扮演什么角色？Maven 照着它做了哪几件事？
  2. .java 文件变成响应，中间经过哪两个步骤？
  3. 「接口只规定方法」，对 BookService 意味着什么？
  4. 依赖注入把什么东西的控制权交出去了？
  答不上来的回到对应小节重读。
]

= 技术栈全景

#lead[
  Spring Boot 的核心价值不是「帮你写代码」，而是「帮你装配一个可运行的企业应用」：
  Web、校验、JSON、日志、测试、配置，开箱即用。
]

Java 21 是当前的 LTS 基线，Spring Boot 3.5 是仍被大量企业使用的稳定分支（4.x 已发布）。
本 demo 选 3.5.16，Maven 负责依赖与构建，`spring-boot-starter-web` 把 Spring MVC、JSON 库、
内嵌 Tomcat 一起带进来。

#pipeline[HTTP 请求][DispatcherServlet 路由][Controller + Service 返回 JSON]

#callout("一句话理解")[
  Spring 容器负责「谁依赖谁」，你只负责「这个类做什么」。对象生命周期交给框架，业务逻辑留给自己。
]

== 这套组合的定位

#table(
  columns: (auto, 1fr),
  [定位], [企业级 Java 应用的事实标准],
  [核心语言], [Java / Kotlin],
  [运行时], [JVM],
  [本 demo], [书籍 CRUD，内存存储，MockMvc 测试],
  [学习难度], [中高：概念多，但边界清晰],
)

Spring Boot 适合银行、保险、电商等需要长期维护的系统。学习曲线比 Express / FastAPI 陡，
但依赖注入、事务、安全都有成熟方案。小工具未必需要它，选型要看团队与生命周期。

== 版本基线

#table(
  columns: (auto, 1fr, 1fr),
  [项], [本 demo 版本], [说明],
  [Java], [21], [LTS],
  [Spring Boot], [3.5.16], [稳定分支],
  [Maven], [3.9+], [构建与依赖管理],
)

记住基线很重要：「3.5 支持什么、4.0 改了什么」正是 AI 辅助开发时最容易被编错的地方。

#warn[
  本机没有安装 JDK 与 Maven，这个 demo 没有执行 `mvn test`。代码按 Spring Boot 3.5 / Java 21
  编写，在装有 JDK 21 与 Maven 的机器上运行 `mvn test` 即可验证。
]

= 核心心智模型

#lead[
  这一章只讲四件事：IoC/DI、自动配置、MVC 请求链路、代理与 AOP。
  这四个概念解释了 Spring 项目里大部分「为什么这样写」。
]

== IoC 与依赖注入

容器像公司的派工系统：`@Service`、`@RestController` 标记的类被扫描进容器，成为 Bean；
某个 Bean 需要另一个时，容器负责递过来。

背后四步：组件扫描（从启动类所在包往下找带注解的类）→ 登记（先只记下有这个类型）
→ 创建（第一次用到时才真的造出来）→ 注入（构造器需要谁，先造好谁再传进来）。

#codefile("demo/.../BookService.java · Bean 与构造器")[
  #src("../demo/src/main/java/com/example/library/book/BookService.java", "java", from: 12, to: 33)
]

#codefile("demo/.../BookService.java · 查询与获取")[
  #src("../demo/src/main/java/com/example/library/book/BookService.java", "java", from: 35, to: 51)
]

`BookController` 的构造器接收 `BookService`，容器发现有这个 Bean 就传进来；
同类型有多个 Bean 时需要 `@Qualifier` 或 `@Primary` 指定。

#why[
  为什么推荐构造器注入？字段注入虽然短，但依赖藏起来了、字段在构造完成前是 null、
  还能被后来换掉。
]

== 自动配置

`@SpringBootApplication` 包含 `@EnableAutoConfiguration`：Spring Boot 根据 classpath 上的依赖，
自动配置 Tomcat、JSON、Validation 等。引入 `spring-boot-starter-validation`，
`@Valid` 才会生效。

「自动配置」的意思是：你 pom 里加了哪些依赖，它就替你把对应组件打开。像智能家居的默认场景——
装了智能门锁，「回家」模式自动生效。它靠带条件的配置类实现：classpath 上有 Spring MVC 才生效，
你没自己定义 `DispatcherServlet` 它才替你创建默认那个。这就是「约定优于配置」。

#why[
  自动配置不是魔法：它本质上是带条件的 `@Configuration` 类。用 `--debug` 启动可查看哪些生效。
]

== MVC 请求链路

一次请求六步：Tomcat 收到并解析 HTTP 请求；`DispatcherServlet` 接手（Spring MVC 的总入口）；
按路径和请求方法找到处理方法；装配参数——请求体是 JSON 时反序列化成对象，参数上有 `@Valid`
就在这一步校验；调用 Controller 方法，它通常转手调用 Service；最后把返回值序列化成 JSON，
连同状态码写回响应。

#codefile("demo/.../BookController.java · REST 接口")[
  #src("../demo/src/main/java/com/example/library/book/BookController.java", "java", from: 21, to: 62)
]

`@RestController` = `@Controller` + `@ResponseBody`，方法返回值直接写响应体，不需要视图解析器。

== 代理与 AOP

Spring 很多能力通过代理实现：`@Transactional`、`@Cacheable`、`@Async`、安全注解。
代理意味着「同一个类内部自调用」不会经过代理，事务/缓存可能失效。

代理的意思是：容器交给别人的不是你的对象，而是一个「戴着你的面具的壳」。壳先开事务、记日志，
再转发给真正的对象。像给快递包套记录仪外壳：外壳记时间、记重量，包裹毫不知情。

#warn[
  `this.methodB()` 调用不会触发 `methodB` 上的 `@Transactional`：自调用没有走出这个对象，
  外壳根本没被触发。
]

= Demo 解剖

#lead[
  demo 用 record 表达不可变数据，用构造器注入表达依赖，用 `@RestControllerAdvice` 统一错误。
  没有数据库，是为了把 Spring 的骨架看清楚。
]

== 启动类与依赖清单

先看程序从哪开始。`LibraryApplication` 是入口，注解 `@SpringBootApplication` 一句话做了三件事：
开启自动配置、开启组件扫描、把自己登记为配置类。

#codefile("demo/.../LibraryApplication.java · 启动类")[
  #src("../demo/src/main/java/com/example/library/LibraryApplication.java", "java", from: 1, to: 12)
]

`main` 方法只有一行 `SpringApplication.run(...)`，背后是：创建容器、自动配置、扫描包、
登记 Bean、启动 Tomcat、监听 8080。

#codefile("demo/pom.xml · 依赖清单")[
  #src("../demo/pom.xml", "xml", from: 24, to: 38)
]

== 请求与校验

#codefile("demo/.../BookRequest.java · 记录与校验")[
  #src("../demo/src/main/java/com/example/library/book/BookRequest.java", "java", from: 10, to: 29)
]

record 自动生成构造器、getter、`equals`、`hashCode`、`toString`。配合 Bean Validation，
请求体在进入 Controller 之前就会被校验；失败时抛出 `MethodArgumentNotValidException`。

`record` 是 Java 16 之后的语法糖：写一行就同时得到「不可变的数据载体」和「它的访问方法」。
`BookRequest` 里写的 `title`、`author` 是构造器的参数清单，编译器生成 `title()` 这样的方法
——注意是圆括号，不是 `getTitle()`。

`@NotBlank`、`@Size`、`@Min`、`@Max` 都来自 Bean Validation，写在字段上。框架在「参数装配」
那一步就执行：不合规直接拒绝，连方法体都进不去。

== 统一异常

`@RestControllerAdvice` 把异常处理集中到一个类。`BookNotFoundException` 返回 404，
校验异常返回 400 和字段明细。这样 Controller 里就不需要写一堆 `try/catch`。

异常处理是典型的横切关注点：每个接口都可能出错，每个方法都写一遍 try/catch，
真正的业务代码会被淹没。`@RestControllerAdvice` 就是全局兜底。

#codefile("demo/.../ApiExceptionHandler.java · 统一错误")[
  #src("../demo/src/main/java/com/example/library/web/ApiExceptionHandler.java", "java", from: 1, to: 39)
]

== 测试

`@SpringBootTest` 启动完整容器，`@AutoConfigureMockMvc` 提供 MockMvc。
测试走真实的 MVC 链路，但不占端口，适合验证状态码、Header 与 JSON 结构。

MockMvc 像一台「不联网的假服务器」：你把虚拟请求交给它，它走完整的 MVC 链路，
把「状态码、响应头、响应体」交回来给你断言。

#codefile("demo/.../BookControllerTest.java · 用假服务器断言")[
  #src("../demo/src/test/java/com/example/library/BookControllerTest.java", "java", from: 16, to: 29)
]

#practice[
  给 `Book` 加一个 `isbn` 字段：改 record、请求模型、Service、测试。
  体会「编译期就能发现所有需要改的地方」——这是 Java 类型系统的优势。
]

= 运行与调试

#table(
  columns: (auto, 1fr),
  [`mvn test`], [运行测试],
  [`mvn spring-boot:run`], [启动应用，默认 8080],
  [`mvn package`], [打包可执行 jar],
  [`java -jar target/library-1.0.0.jar`], [运行 jar],
  [`--debug`], [打印自动配置报告],
)

#codefile("终端")[
```bash
curl http://localhost:8080/api/books
curl -X POST http://localhost:8080/api/books \
  -H "content-type: application/json" \
  -d '{"title":"Spring Boot 学习指南","author":"张三","year":2026}'
```
]

#tip[
  生产环境通常还会加 `spring-boot-starter-actuator`，暴露健康检查与指标，
  再配合 Micrometer + Prometheus + Grafana 做可观测性。
]

== 第一次手动调一次接口

上面两条 curl 就是完整链路。加 `-i` 可以把响应头一起打出来，你会看到
`Content-Type: application/json` 和状态码 200 或 201；201 的响应里还带一个 `Location` 头，
告诉你新书的地址。

= 常见坑

== 包扫描不到

`@SpringBootApplication` 只扫描它所在包及其子包。把 Controller 放到平级包，启动后 404 是常见事故。
要么调整包结构，要么显式 `@ComponentScan`。

容器找类的规则像找文件：只在启动类所在目录往下找。启动类在 `com.example.library`，
`com.example.other` 里的类扫不到——启动不报错，接口却 404，因为压根没有控制器被注册。

== 自调用让事务失效

同一个 Bean 内部调用带 `@Transactional` 的方法，不经过代理，事务不生效。
把方法拆到另一个 Bean，或者用 `AopContext.currentProxy()`（不推荐）。

事务是什么：一组数据库操作要么全成功、要么全撤销。`@Transactional` 在方法前后划出
「提交或回滚」的边界，靠代理实现——调用方拿到的不是你的对象，而是套在外面的壳。
于是同一个类里 `this.saveOrder()` 调用 `saveOrder()` 时，调用发生在对象内部，没有走出这个壳，
事务静默失效：不报错，只是数据不对。

== 校验注解不生效

忘记加 `spring-boot-starter-validation`，或者 Controller 参数漏了 `@Valid`，校验都不会执行。
请求体是 `null` 时也可能直接抛 400，而不是你自定义的提示。

校验发生在「参数装配」这一步，触发它有两个开关，缺一不可：一，classpath 上要有
`spring-boot-starter-validation`；二，参数上要写 `@Valid`。忘了任何一个，注解就只是
「写在源码里的注释」。

== 返回实体导致泄露

直接把 JPA 实体返回给前端，可能带出懒加载代理、密码字段、内部状态。
用 DTO / record 明确响应结构，或者在实体上做 `@JsonIgnore`。

最直接的建议是：出参单独定义一个 record，永远不要直接返回数据库实体。实体是「存的东西」，
出参是「给的东西」。

== 把配置写死在代码里

数据库地址、密钥、超时应该放 `application.yml` 或环境变量。不要把生产配置提交进仓库。

配置写死在代码里，等于把门牌号用马克笔写在门背面——换一台机器就全乱了。正确做法是「配置外置」：
代码里只写默认值，环境相关的值从 `application.yml` 或环境变量来。`@ConfigurationProperties`
可以把一整段配置绑到一个类型上。

#warn[
  密钥绝不能进仓库。数据库密码、第三方 API key 走环境变量或密钥管理服务。
]

= 学习路线

#table(
  columns: (auto, 1fr, 1fr),
  [阶段], [重点], [产出],
  [1. Java], [泛型、集合、record、异常], [能读懂 Spring 代码],
  [2. Boot], [IoC、MVC、校验、配置], [一个 CRUD 服务],
  [3. 数据], [JPA、事务、迁移、连接池], [接 MySQL 的服务],
  [4. 生产], [Security、Actuator、测试、容器], [可上线的服务],
)

第 1 阶段就是本册「零基础预备」加一点集合、record 和异常处理的练习；第 2 阶段是本册的 demo；
第 4 阶段做安全、可观测和部署。

#practice[
  1. 把内存 Map 换成 Spring Data JPA + H2，保持 Controller 不变。
  2. 给写接口加 `@Transactional`，并写一个回滚测试。
  3. 用 `@WebMvcTest` 替代 `@SpringBootTest`，只测 Controller 层。
]

#callout("读完自检")[
  你能解释「为什么构造器注入比字段注入更好」以及「为什么自调用会让事务失效」吗？
  这两个问题答清楚，Spring 的代理与容器就不再神秘。
]

= 附录：注解与命令速查

#table(
  columns: (auto, 1fr),
  [`@SpringBootApplication`], [启动类，组合自动配置与包扫描],
  [`@RestController`], [控制器，返回值直接写响应体],
  [`@Service`], [业务层 Bean],
  [`@Component`], [通用组件标记，Service 与 Controller 都基于它],
  [`@Configuration`], [配置类，里面放 Bean 的定义],
  [`@Bean`], [用一个方法产出受容器管理的对象],
  [`@Valid`], [触发 Bean Validation],
  [`@RestControllerAdvice`], [全局异常处理],
  [`@ExceptionHandler`], [声明某类异常由哪个方法处理],
  [`@Transactional`], [事务边界，注意代理自调用],
  [`@RequestMapping`], [把类或方法绑到某个 URL 上],
  [`@GetMapping`], [GET 版本的 RequestMapping],
  [`@PathVariable`], [把路径里的片段取成方法参数],
  [`@RequestBody`], [把请求体反序列化成对象],
  [`@ConfigurationProperties`], [类型安全的配置绑定],
)

#table(
  columns: (auto, 1fr),
  [`mvn test`], [跑测试],
  [`mvn spring-boot:run`], [本地启动],
  [`mvn package -DskipTests`], [跳过测试打包],
  [`mvn dependency:tree`], [查看依赖树，排查冲突],
  [`mvn clean`], [删掉 target 目录，重新构建],
  [`java -jar target/library-1.0.0.jar`], [运行打好的 jar],
)

= 术语表

#lead[
  这一章是全书的词表，按正文的说法整理。读到不认识的词，回来看一眼就行。
]

#table(
  columns: (auto, 1fr, 1.4fr, 1fr),
  [名词], [一句话解释], [详细解释], [常见误区或例子],
  [Spring Boot], [Java 后端的默认装配框架], [像智能家居的默认场景：装上开关就自动有灯。它在 Spring 之上补齐 Web、校验、JSON、日志、配置与测试。], [不是数据库],
  [依赖注入], [容器把对象需要的依赖递进来], [像插座和插头：设备只声明「我要这种规格的插头」，墙上负责递过来。这个「本来由你创建、现在交给框架创建」的反转就叫 IoC。], [自己 new 就失去这个好处],
  [自动配置], [按 classpath 上的依赖自动装配], [像按需启用的智能场景：装了智能门锁，「回家」模式自动生效。它靠带条件的配置类实现，你给出自己的实现它就让位。], [不反对就生效],
  [组件扫描], [启动时找出该交给容器的类], [像照工位名册点人：容器从启动类所在包往下找，把带 `@Component`、`@Service`、`@RestController` 的类登记进容器。], [只扫子包，不扫平级],
  [构造器注入], [把依赖写在构造器参数里], [像入职时按岗位配齐工具：依赖一目了然，对象一造出来就是完整的，字段还能声明成 final。Spring 现在只推荐这一种。], [字段注入看不出依赖],
  [代理], [套在外面的壳，先处理再转发], [像给快递包套上记录仪外壳：外壳负责记时间、记重量，真正的包裹毫不知情。`@Transactional` 就靠这层壳织入。], [自调用绕过代理],
  [事务], [一组操作要么全成要么全撤], [像一次搬家：要么全部搬完，要么原样退回，不许停在半路。`@Transactional` 在方法前后划出提交或回滚的边界。], [不加就各自提交],
  [注解], [贴在代码上的元数据标签], [像贴在箱子上的运单：标签本身不做事，只是把信息留给看的人。框架启动时扫描这些标签，按标签决定如何处理这个类。], [没有处理器就只是注释],
  [状态码], [HTTP 用数字表达结果], [像快递面单上的状态：已揽收、派送中、已签收。200 成功、201 已创建、400 请求不合法、404 不存在。], [别一律返回 200],
  [Bean], [由容器管理的一个对象实例], [像公司名册上的一号员工：框架给他派工位、配工具、决定他什么时候上班。标了 `@Service` 的类就是 Bean。], [不是 Java 的关键字],
  [`pom.xml`], [Maven 读的项目说明书], [像一张装箱清单：写明这次要带哪几样东西、每样什么牌子多少件、用什么打包。版本可以继承父工程统一管理。], [不是随便改的配置文件],
  [`DispatcherServlet`], [Spring MVC 的统一请求入口], [像总服务台：所有请求先到它手上，再按路径和请求方法分派给具体的控制器。参数装配、校验、序列化都围着它转。], [它不写业务逻辑],
  [`MockMvc`], [不占端口的假服务器], [像一台不联网的仿真服务器：你把虚拟请求交给它，它走完整的 MVC 链路，把状态码、响应头和响应体交回来供断言。], [不等于真实网络请求],
  [`@SpringBootApplication`], [启动类上的总开关], [像门牌上的一句「本店在此营业」：它同时开启自动配置、组件扫描，并把自己登记为配置类，demo 就靠它启动。], [要放在根包上],
  [`@RestController`], [返回值直接写进响应体的控制器], [像只做外带的窗口：不再把菜端回后厨摆盘，而是直接递给客人。它等于 `@Controller` 加上 `@ResponseBody`。], [它不返回页面模板],
  [`@Service`], [业务层组件的标记], [像给厨师台挂的工牌：告诉容器这一格归业务逻辑。它让业务类进入容器，于是能被注入到别处使用，Controller 就是这样拿到它的。], [业务层才用它],
  [`@Valid`], [装配完参数后立刻校验], [像入库前的质检：参数刚绑好就按规则检查，不合格直接拒绝，方法体根本进不去。规则由校验依赖提供，缺了就完全不校验。], [漏了依赖就不校验],
  [`@RestControllerAdvice`], [集中处理所有接口抛出的异常], [像每个窗口后面的统一调解室：哪个窗口出了问题都先送到这里，由它决定回什么状态码、什么消息，业务代码里就只剩逻辑。], [不是所有异常都归它管],
  [`@Transactional`], [给方法划出事务边界], [像给搬家作业划定范围：范围内要么全搬完要么全退回。它靠代理实现，同一个类里自调用不会生效，范围也就白划了。], [自调用会让它失效],
  [`@ConfigurationProperties`], [把一段配置绑成一个类型], [像给配置项套上表格模板：写好字段名和默认值，配置一改就能拿到有类型的字段，比按字符串取更安全，也更容易读。], [要配合配置前缀使用],
)
