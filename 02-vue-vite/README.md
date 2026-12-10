# Vue + Vite · 轻记账

一个 Vue 3 + Pinia 的记账本：Composition API、`ref` / `computed` / `watch`、SFC、props/emits、
TransitionGroup 动画与 localStorage 持久化。

## 运行

```bash
cd demo
npm install
npm run dev
```

生产构建与类型检查：

```bash
npm run build
```

## 目录

- `demo/` — 可运行源码（Vue 3.5 + Pinia 4 + Vite 8）
- `docs/vue-vite.pdf` — 学习手册
- `docs/vue-vite.typ` — Typst 源文件

重新生成 PDF（在 `02-vue-vite/` 下）：

```bash
typst compile docs/vue-vite.typ docs/vue-vite.pdf --root .
```

## 本机验证

- [x] `npm install`
- [x] `npm run build`（`vue-tsc` 类型检查 + Vite 构建）
- [ ] 自动化组件测试（未包含）

## 练习

1. 给分类占比加「按月筛选」，用 `computed` 过滤。
2. 把金额输入换成自定义组件，支持千分位。
3. 用 `watch` 做「连续记账 7 天」提示。
