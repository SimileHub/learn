#import "theme.typ": *

#show: doc.with(
  title: "Flutter",
  subtitle: "一套代码，多端运行的 UI 工具箱",
  kicker: "MOBILE · 08",
  accent: rgb("#027DFD"),
  tags: ("Flutter 3.x", "Dart 3.9", "Material 3"),
  features: (
    ("01", "Widget", "界面即组件树"),
    ("02", "约束", "父传约束，子定尺寸"),
    ("03", "热重载", "秒级看到改动"),
  ),
  lead: [
    一个「今日习惯」小应用：Material 3、setState、列表、滑动删除、对话框、进度条。
    读完这一册，你应该能解释：为什么 Flutter 里「一切皆 Widget」，以及约束是怎么传递的。
  ],
  meta: ("Code-only Demo", "2026-12"),
)

= 零基础预备

#lead[
  这一章不讲 Flutter，只讲「读懂它之前得先知道的事」。
  Dart、命令行和布局还陌生的话，请从第一节读到最后一节。
]

== Dart 是什么，为什么用它写界面

Dart 是 Google 设计的编程语言，Flutter 的全部代码都用它写。
它的外形像 Java，也像 JavaScript：一行一句、大括号分块、语句用分号结尾。

Dart 像一本「只发给界面工种的说明书」：比 JavaScript 多一层静态类型，
写错类型编译就报错；比 Java 短。

先认四个零件，后面每一章都会用到：

- 变量：贴了名字的储物盒，`int count = 0;` 声明一个盒子。
- 函数：投料出成品的机器，喂进两个数，吐出一个数。
- 类：一张图纸，写明这类东西有哪些字段、能做哪些事。
- 集合：`List` 是编了号的抽屉，`Map` 是贴标签的储物柜。

空安全是 Dart 2.12 起的默认机制：编译器强制你说明值「一定在」还是「可能不在」。
`String` 保证不是 null，`String?` 允许是 null。

#callout("类比的边界")[
  这四个零件在 Dart 里都有严格语法：变量名不能以数字开头，函数要么写返回类型要么写 `void`。
]

== Flutter 是什么：一切皆 Widget

Flutter 是 Google 的跨平台界面框架：写一份 Dart 代码，Android、iOS、桌面和 Web 都能跑。
它不调用系统现成的按钮，而是自己画，所以各端长得一样。

Flutter 像一间自带画笔的画室：系统控件是「借来的家具」，Flutter 是「自己画的家具」。

「一切皆 Widget」是这一册最重要的一句话。Widget 是描述界面的小积木：
文字、间距、图标都是 Widget，界面就是它们叠起来的 Widget 树。

Widget 像设计图上的零件清单：你写的是「这里放标题，下面留 18 像素」，
不是把零件焊上去。清单很轻，框架能频繁重建。

#callout("类比的边界")[
  Widget 不是屏幕上的控件，也不是 DOM 节点，它只是一份不可变的「描述」。
]

== 布局是怎么排出来的

Flutter 的界面由几个「盒子」搭出来，先认识最常用的四个：

- `Row`：横向并排，像把三支笔横着插进笔筒。
- `Column`：纵向堆叠，像把文件盒一层层摞起来。
- `Container`：通用盒子，能装颜色、边框和内边距。
- `ListView`：能上下滑动的长清单，像可以拉出来的卷帘。

`Row` 和 `Column` 决定按什么方向排，`Container` 只决定长什么样。
布局还有另一半是约束：父级给子级尺寸范围，子级在范围内挑尺寸。

== 命令行与 flutter 工具

打开终端，敲 `flutter --version`，能打印版本号就说明装好了。常用命令这样记：

- `flutter create my_app`：新建项目，像租一间标准厨房。
- `flutter pub get`：安装依赖，像照采购单搬食材回家。
- `flutter run`：跑起来，像点火开灶，模拟器上就能看到。
- `flutter test`：跑测试，像做完菜先尝一口。
- `flutter analyze`：静态检查，像开工前对一遍图纸。

命令要在有 `pubspec.yaml` 的那一层敲。`flutter run` 之后终端会停在那里等你按键：
`r` 热重载，`R` 热重启。

== pubspec.yaml 与 pub 包管理

`pubspec.yaml` 是每个 Flutter 项目的说明书文件：项目叫什么、需要哪个版本的 Dart、依赖哪些包。

它像装修清单和预算表：清单写「客厅铺木地板」，预算表写「30 平、单价 200」。
`flutter pub get` 就是照单采购。

`dependencies` 写运行时依赖，`dev_dependencies` 写只在开发时用的依赖。
改了 `pubspec.yaml` 要重新跑 `flutter pub get`，否则依赖不生效。

== 异步：Future、async 与 await

有些事没法立刻做完：读网络、等用户点确定。傻等界面就卡死了，
Flutter 的做法是「先往下走，结果到了再回来接着做」。

`Future<T>` 是一张「稍后送到」的快递单：单子现在发出，值要等事情办完才送到。
`await` 是站在门口等这张单子，等之前函数先挂起。

在 Dart 里，函数用 `async` 声明自己会等，`await` 等具体那一张单子。
`showDialog` 返回的正是 `Future<String>`。

#callout("类比的边界")[
  真实的 Future 也可能永远不完成（失败），生产代码通常还要处理异常。
]

#callout("读完自检")[
  1. Dart 里变量、函数、类和 `List`、`Map` 分别管什么？
  2. `String` 和 `String?` 有什么区别？
  3. 「一切皆 Widget」到底在说什么？
  4. `Row`、`Column`、`Container`、`ListView` 各自负责哪一块？
  5. `flutter create`、`flutter pub get`、`flutter run` 分别做什么？
  答不上来的条目，回去重读对应小节；都能答上来，再进下一章。
]

= 技术栈全景

#lead[
  先回答三个问题：Flutter 解决了什么问题？它凭什么在 Android 和 iOS 上长得一样？
  代价呢？
]

Flutter 用 Dart 写 UI，编译成各平台的原生代码。它不依赖 WebView，
也不把 UI 映射成原生控件，而是自己画每一个像素。

Flutter 的界面由 Widget 树描述。Widget 是不可变的配置，真正参与布局与绘制的是 Element 与
RenderObject。你改状态，框架重建 Widget，比较差异，只更新需要变的 RenderObject。

这一步像「改图纸后让施工队只重做被改到的那几块」：Widget 树是图纸，RenderObject 是房子。

#pipeline[setState][重建 Widget][布局、绘制并更新屏幕]

#callout("一句话理解")[
  Widget 是「描述」，不是「控件实例」。它很轻，可以每秒重建很多次；真正的开销在布局与绘制。
]

== 这套组合的定位

#table(
  columns: (auto, 1fr),
  [定位], [跨平台 UI 框架，一套代码跑 Android / iOS / 桌面 / Web],
  [核心语言], [Dart],
  [UI 体系], [Material 3 / Cupertino],
  [本 demo], [习惯清单，setState，滑动删除，对话框],
  [学习难度], [中等：Widget 多，但组合方式统一],
)

Flutter 适合需要高度定制 UI、跨端一致的产品，但包体积、原生能力接入、
平台细节仍需投入。只做内容展示页，原生或 Web 更轻。

Material 3 是 Google 最新的设计规范，Flutter 已内置这套配色、字体与圆角约定。

== 版本基线

#table(
  columns: (auto, 1fr, 1fr),
  [项], [本 demo 版本], [说明],
  [Flutter], [3.x 稳定版], [Material 3 默认开启],
  [Dart], [^3.9.0], [空安全、模式匹配],
  [依赖], [无第三方状态库], [只用 Flutter SDK],
)

`^3.9.0` 这种写法叫版本约束：意思是「3.9.0 及以上，但不要跨到 4.x」。

#warn[
  本机没有安装 Flutter SDK，因此这个 demo 没有执行 `flutter test`。
  代码按 Flutter 3.x / Dart 3.9 编写；安装 SDK 后运行 `flutter pub get && flutter test` 即可验证。
]

= 核心心智模型

#lead[
  这一章只讲五件事：Widget 树、约束、状态、重建、纯函数。
  想清楚了，「为什么我的 Column 溢出了」就不再是玄学。
]

== 一切皆 Widget

文本、间距、对齐、手势、动画，都是 Widget。组合优于继承：
把小的 Widget 套起来，而不是写一个巨大的自定义控件。

Widget 树像用积木搭的房子：想换第三层，就拆到第三层换一块再搭回去。
框架拆的粒度，就是「状态变化影响到的节点」。

`StatelessWidget` 没有内部状态，`StatefulWidget` 通过 `State` 持有可变状态。
本 demo 的 `HomePage` 是 StatefulWidget，`HabitTile` 是 StatelessWidget。

比喻起来：`StatelessWidget` 像一张印好的传单，印完就定了；
`StatefulWidget` 像一块带记分牌的黑板，内容可以随时擦掉重写。

#callout("类比的边界")[
  黑板上的字不会自己变，必须有人擦掉重写，这对应 `setState`。
]

== 约束向下，尺寸向上

父 Widget 给子 Widget 一个约束（最小/最大宽高），子 Widget 在范围内决定尺寸
并报告给父级。父级决定位置。

约束像给下属画一个框：「最多三米宽、最少一米宽」，下属自己定多宽，上级决定把它摆在哪。

为什么绕这一圈？因为尺寸互相决定：文字多长取决于字体多大，字体多大又取决于占多少空间。

#warn[
  `Column` 在可滚动方向上给子级「无限高」约束，所以 `ListView` 不能直接套在 `Column` 里。
  要么给固定高度，要么用 `Expanded` / `Flexible`，要么换成 `CustomScrollView`。
]

`Column` 在竖直方向上「不知道自己有多高」，于是对子级说「你要多高都行」，
而 `ListView` 得先知道高度才能画。

== 状态提升

状态放在最近的共同父级。列表项需要「切换完成」和「删除」，数据由页面持有，
所以 `HabitTile` 只接收 `habit` 与回调。

比喻：一个班级的分数写在黑板上（父级），每个同学只看自己那一行（子级）。
要改分让班长擦掉重写，而不是每人各攥一份成绩单。

`setState` 就是黑板旁的「重画铃」：按一下，框架重新读一遍状态，重建受影响的 Widget。
它不改黑板，只是通知框架「这里的内容变过了」。

#callout("状态放哪的三问")[
  1. 只有这个组件读？留在本地。\
  2. 多个兄弟组件读？提升到共同父级。\
  3. 跨页面、跨路由读？再考虑全局状态或依赖注入。
]

== 重建：一次 setState 之后发生了什么

状态一改，Flutter 不会整屏重画，它按这个顺序走：

#pipeline[标记待重建并生成新 Widget][比较新旧 Widget 树][只更新变化的部分]

第一步像在清单上把一行划掉，提示「这一行要重算」。第二步 `build()` 又跑了一遍。
第三步拿新的 Widget 树和旧的比，第四步只重画不一样的部分。

这也解释了为什么 Widget 必须不可变：只有不可变，框架才能放心逐个比对；
谁在原对象上改了字段，比对就会误判成「什么都没变」。

== 构建是纯函数

`build()` 应该只根据当前状态返回 Widget，不在这里发请求、改状态或做重计算。
需要副作用时，用 `initState`、`didUpdateWidget`、`dispose` 或事件回调。

比喻：`build()` 像「照着菜谱摆盘」，只把已有食材摆成一道菜，不该顺手去买鱼（发请求）。

`initState` 只在组件第一次出现时跑一次，适合创建控制器；
`dispose` 在组件被移除时跑，适合释放它们。

= Demo 解剖

#lead[
  demo 只有三个文件：入口、页面、列表项。它故意不引入 Riverpod / Bloc，
  先把 Flutter 自带的状态管理用熟。
]

== 文件职责

#table(
  columns: (auto, 1fr),
  [文件], [职责],
  [`lib/main.dart`], [应用入口与主题],
  [`lib/screens/home_page.dart`], [页面状态、增删改、进度],
  [`lib/widgets/habit_tile.dart`], [单行展示、Checkbox、滑动删除],
  [`lib/models/habit.dart`], [不可变数据模型与 copyWith],
)

#codefile("demo/lib/main.dart · 入口与主题")[
  #src("../demo/lib/main.dart", "dart", from: 1, to: 28)
]

`runApp` 像开闸放水：从此框架接管根组件。
`MaterialApp` 则像给整栋楼定装修风格。

== 状态与 setState

#codefile("demo/lib/screens/home_page.dart · 状态与 setState")[
  #src("../demo/lib/screens/home_page.dart", "dart", from: 13, to: 47)
]

`Habit` 是不可变模型，`copyWith` 返回新对象，每次切换都产生新的引用，
`setState` 随之触发重建。

不可变模型像「每次填表都用张新表格」，`copyWith` 就是「照旧表抄一份改几格」。

== 新增习惯：对话框与异步

#codefile("demo/lib/screens/home_page.dart · 对话框与异步")[
  #src("../demo/lib/screens/home_page.dart", "dart", from: 49, to: 78)
]

`showDialog` 返回 `Future`，`await` 之后要先检查 `mounted`：
它是状态类上的布尔值，页面被划掉后再调 `setState` 就会报错。

`await` 像「站在收银台等服务员把找零送来」：这几秒你哪儿也去不了，
但界面不会卡住，因为 Dart 把这个函数挂起了。

#warn[
  `await` 之后不要直接用 `context`。`BuildContext` 指向界面树上某个位置，
  页面被销毁后这个位置就不存在了。
]

== 滑动删除

#codefile("demo/lib/widgets/habit_tile.dart · Dismissible")[
  #src("../demo/lib/widgets/habit_tile.dart", "dart", from: 21, to: 33)
]

`Dismissible` 需要稳定的 `key`，否则列表变化后可能删错项。
`ValueKey(habit.id)` 比下标可靠。

`Dismissible` 像门上装的弹簧推门：往右一推东西掉出去，
但门框上必须贴着原号码牌。

#codefile("demo/lib/widgets/habit_tile.dart · ListTile 与 Checkbox")[
  #src("../demo/lib/widgets/habit_tile.dart", "dart", from: 44, to: 72)
]

`ListTile` 是内置的「一行图文列表项」：左边 `leading` 放勾选框，
右边 `trailing` 放操作按钮。

#practice[
  给习惯加一个「连续天数」字段，并在卡片上显示。想一想：这个值应该存在 `Habit` 里，
  还是由页面根据日期计算？为什么？
]

= 运行与调试

#lead[
  前面讲的是「写什么」，这一章讲「怎么把它跑起来、怎么在跑起来的时候看清问题」。
]

== 常用命令

#table(
  columns: (auto, 1fr),
  [`flutter pub get`], [安装依赖],
  [`flutter run`], [连接设备/模拟器后运行],
  [`flutter test`], [运行 Widget 测试],
  [`flutter analyze`], [静态分析],
  [`r` / `R`], [热重载 / 热重启],
)

`flutter run` 会一直占着终端：它把应用装到设备上，然后在下面监听你的按键。

#codefile("demo/test/widget_test.dart · Widget 测试")[
  #src("../demo/test/widget_test.dart", "dart", from: 5, to: 27)
]

== 热重载与热重启

热重载像「改菜谱上的一味调料就端上桌」：只重跑改动的部分，State 保留，界面几乎瞬间更新。

热重启像「整锅重做」：应用从头启动，`main()` 重跑一遍，所有状态清零。
改了全局变量、`main()` 或枚举就必须用它。

#tip[
  热重载保留 State，适合调 UI；改 `main()`、全局变量、枚举或原生代码时用热重启。
]

#warn[
  有些改动热重载不会生效，比如给类新增字段、改了顶层全局变量：它只替换函数体，
  不重新定义类。
]

== 读懂报错

Flutter 的报错大多在抱怨「约束」和「生命周期」，按这个顺序查：

- 报 `RenderFlex overflowed`：先看谁给了无限宽高，再决定用 `Expanded` 还是换滚动组件。
- 报 `setState() called after dispose()`：在 `await` 之后加一句 `if (!mounted) return;`。

#tip[
  `flutter analyze` 是免费的静态检查，能看出类型不匹配、拼错的字段名。
]

= 常见坑

#lead[
  下面五个坑几乎每个人都会撞一次。左边是现象，右边是根因。
]

== setState 之后组件已销毁

异步回调里先 `if (!mounted) return;`。页面被 pop 后还调用 `setState`，会抛异常。

像给拆掉的门牌寄信：牌子没了，邮递员拿着旧地址找不到地方。

== 无界高度

`Column` 里放 `ListView` 且没有 `Expanded`，会报「unbounded height」。
给滚动组件明确的高度约束，或让它成为可滚动主体。

像一个没底的柜子：你问「放多高都行吗」，柜子说「都行」，
可你又要求它列出每件东西——它只好喊「我不知道自己有多高」。

== 在 build 里创建控制器

`TextEditingController`、`AnimationController` 应该在 `initState` 创建、`dispose` 释放。
每次 build 新建会泄漏资源。

像每次摆盘都新买一口锅：用完就扔，灶台越来越乱。
控制器的生命周期跟组件绑定，组件拆就跟着拆。

== 用下标做 Key

列表增删排序时下标会变化，`Dismissible` 可能删错。改用 `ValueKey` 传稳定 id。

像拿排队顺序当身份证：队伍一插队，号码和人对不上了。
`ValueKey(habit.id)` 才是跟人绑定的号码牌。

== 把 BuildContext 传到异步之后

`await` 之后 `context` 可能已失效。用 `mounted` 检查，或提前取数据。

`BuildContext` 像写着「三楼东侧第二间」的地址条。房间拆了地址条就作废。

= 学习路线

#table(
  columns: (auto, 1fr, 1fr),
  [阶段], [重点], [产出],
  [1. Dart], [空安全、集合、异步、模式匹配], [命令行小工具],
  [2. Widget], [布局、滚动、主题、表单], [多页 UI],
  [3. 状态], [setState、InheritedWidget、Riverpod/Bloc], [有共享状态的应用],
  [4. 工程], [路由、网络、持久化、测试、发布], [可上架的应用],
)

这四段像爬台阶：先练语言和画积木的手感，再谈状态管理。

#practice[
  1. 把 `setState` 版本改成 `Riverpod`，比较两种状态管理的边界。
  2. 给列表加一个「按完成状态筛选」的分段控件。
  3. 用 `shared_preferences` 持久化习惯，重启应用后数据还在。
]

#callout("读完自检")[
  你能解释「Widget 为什么可以频繁重建」以及「约束为什么向下传」吗？
  这两个问题答清楚，Flutter 的布局系统就不再靠试错。
]

= 附录：Widget 速查

#table(
  columns: (auto, 1fr),
  [`StatelessWidget`], [无内部状态，输入决定输出],
  [`StatefulWidget`], [持有 State，setState 触发重建],
  [`Container`], [尺寸、背景、边距、装饰],
  [`Row` / `Column`], [主轴排列，注意无界约束],
  [`Expanded` / `Flexible`], [在 Flex 中分配剩余空间],
  [`ListView`], [可滚动列表，懒加载],
  [`Dismissible`], [滑动删除，需要稳定 key],
  [`Theme.of(context)`], [读取主题与颜色方案],
)

#table(
  columns: (auto, 1fr),
  [`flutter run`], [运行到设备/模拟器],
  [`flutter test`], [Widget 测试],
  [`flutter analyze`], [静态分析],
  [`r` / `R`], [热重载 / 热重启],
)

`Expanded` 与 `Flexible` 的差别是「吃多满」：前者占满，后者允许更小。

#tip[
  遇到布局报错，先看约束：谁给了无限宽/高？再用 `Expanded`、`SizedBox` 或滚动组件解决，
  不要硬编码尺寸。
]

= 术语表

#lead[
  本册反复出现的名词，鼠标悬停即可看到解释。带反引号的是要原样写出来的名字。
]

#table(
  columns: (auto, 1fr, 1.4fr, 1fr),
  [名词], [一句话解释], [详细解释], [常见误区或例子],
  [空安全], [强制说明值有没有], [像装箱前贴标签：有值贴「一定有」，没值贴「可能没有」。准确说，你在类型里写明 null 是否可能，用前必须处理。], [不是禁止 null],
  [`Widget`], [描述界面的小积木], [像设计图上的零件清单：写「这里放标题，下面留 18 像素」。准确说，它是不可变的界面描述，创建便宜。], [不是屏幕控件],
  [Widget 树], [层层嵌套的描述], [像用积木搭房子：换第三层就拆到第三层换一块，不用推倒整栋。准确说，父级给子级约束，子级回报自己的尺寸。], [层级越深越易影响],
  [重建], [状态变了重画界面], [像换掉积木屋的第三块：框架重跑 build 生成新的 Widget，与旧的比对，只重画不一样的部分。], [重建便宜，绘制贵],
  [`StatelessWidget`], [没有内部状态], [像一张印好的传单：印完就定了，发给谁都一样。准确说，它只按外部参数描述界面，参数不变则界面输出就不变。], [参数变了照样重建],
  [`StatefulWidget`], [配套一个能变的件], [像一块带记分牌的黑板：内容可以随时擦掉重写。准确说，它额外持有一个状态对象，负责保存那些会变的数值。], [值存在状态类里],
  [状态类], [存可变化数据的类], [像黑板旁的记分牌：组件只负责画，记分牌负责记。准确说，它由 StatefulWidget 创建，组件移除时一并销毁。], [别塞进无状态组件],
  [`setState`], [通知框架重画这里], [像按一下黑板旁的重画铃：铃响不改黑板，只说「这里变过了，请重画」。准确说，它把组件标记为待重建的组件。], [别在回调里干重活],
  [约束], [父级给的尺寸范围], [像给下属画一个框：「最多三米宽、最少一米宽」，下属自己定多宽，上级决定摆在哪。准确说，子级只能在范围内选尺寸。], [越界就是溢出报错],
  [`Column`], [纵向堆叠的布局], [像把文件盒一层层摞起来：从上到下依次排列，主轴是竖直方向。准确说，它在竖直方向给子级「无限高」的约束。], [塞 ListView 要 Expanded],
  [`ListView`], [能上下滑动的清单], [像一卷可以拉出来的帘子：只画出当前看得见的那几段。准确说，它会懒加载子项，也不给子级「无限高」的约束。], [放进 Column 要 Expanded],
  [`Expanded`], [吃掉父级剩余空间], [像在文件堆里预留一格，声明「剩下的都归我」。准确说，它只能用在 Flex 的直接子级上，把剩余空间一次性分给它。], [只能用在 Row/Column],
  [`Dismissible`], [滑走就删掉的控件], [像门上装的弹簧推门：往一边推，东西就掉出去。准确说，它带滑动删除手势，必须配一个稳定的 key 才安全。], [key 用 habit.id],
  [`ValueKey`], [用值当身份的 key], [像贴在物品上的号码牌：东西换位置，号码牌不变。准确说，它用具体值做身份标识，列表变动时靠它对应新旧两行。], [值要唯一],
  [`BuildContext`], [组件在树中的位置], [像写着「三楼东侧第二间」的地址条：靠它能找到主题、路由、弹窗。准确说，它是框架传给每个 build 的上下文。], [await 后可能失效],
  [`mounted`], [组件还在树上吗], [像出门前看一眼门牌还在不在墙上：页面关掉后，门牌连墙一起没了。准确说，State 上的 mounted 表示它是否还挂着。], [false 时 setState 报错],
  [异步], [不等结果先往下走], [像点外卖后先去看书：不必站着等送餐，来了再处理。准确说，异步指等待期间把执行权交还框架，界面不会卡住。], [不等于多线程],
  [`Future`], [将来才有值的凭证], [像一张稍后送到门口的快递单：单子先发出，值要等事情办完才送到。准确说，它表示一个将来完成的单个结果。], [只代表一个值],
  [`await`], [等这张单子送到], [像站在门口等快递：等时你干不了别的，但程序不会因你停摆。准确说，await 把当前函数挂起，等 Future 完成再继续。], [只能在 async 里用],
  [`pubspec.yaml`], [项目的依赖清单], [像装修清单加预算表：写明要哪些材料、每样预算多少。准确说，它是 pub 的依据，改了要重跑 flutter pub get。], [改了要重新 pub get],
  [热重载], [改完代码秒级生效], [像只重做一道菜：改动推到正在运行的应用上，界面几乎立刻刷新，State 还留着。准确说，它只替换函数体。], [改类字段要热重启],
)
