# Flutter · 今日习惯

一个 Material 3 的习惯清单：StatefulWidget + setState、不可变模型、Dismissible 滑动删除、
SnackBar 撤销、添加对话框、进度条。

## 运行

需要 Flutter SDK（Dart 3.9+）：

```bash
cd demo
flutter pub get
flutter run
```

测试与静态分析：

```bash
flutter test
flutter analyze
```

## 目录

- `demo/` — 源码（Flutter 3.x + Material 3）
- `docs/flutter.pdf` — 学习手册
- `docs/flutter.typ` — Typst 源文件

重新生成 PDF（在 `08-flutter/` 下）：

```bash
typst compile docs/flutter.typ docs/flutter.pdf --root .
```

## 本机验证

- [ ] `flutter test` — 本机没有安装 Flutter SDK，未执行
- [ ] `flutter run` — 未执行
- 代码按 Flutter 3.x / Dart 3.9 编写；安装 SDK 后按上面命令即可验证。

> 没有修改系统环境，也没有安装 Flutter。这个 demo 只提供源码与文档。

## 练习

1. 把 `setState` 版本改成 Riverpod。
2. 加「按完成状态筛选」。
3. 用 `shared_preferences` 持久化。
