# React + Vite · 习惯打卡

一个最小可用的习惯打卡 SPA：组件拆分、受控表单、派生状态、自定义 Hook、localStorage 持久化。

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

- `demo/` — 可运行源码（React 19.3 + Vite 8 + TypeScript 5.9）
- `docs/react-vite.pdf` — 学习手册
- `docs/react-vite.typ` — Typst 源文件，可重新编译

重新生成 PDF（在 `01-react-vite/` 下）：

```bash
typst compile docs/react-vite.typ docs/react-vite.pdf --root .
```

## 本机验证

- [x] `npm install`
- [x] `npm run build`（TypeScript 检查 + Vite 生产构建）
- [ ] 自动化组件测试（未包含）

## 练习

1. 给习惯加「编辑名称」，不破坏 localStorage 数据结构。
2. 把统计条改成「本周完成率」，用 `useMemo` 缓存。
3. 抽出 `useHabits` Hook，让 `App.tsx` 只负责组合。
