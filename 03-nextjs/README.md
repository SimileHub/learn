# Next.js · 留言墙

一个 App Router 全栈小例子：Server Component 读数据、Client Component 管交互、
Server Action 写入、Route Handler 提供 JSON API。

## 运行

```bash
cd demo
npm install
npm run dev
```

生产构建与启动：

```bash
npm run build
npm run start
```

> 本仓库的 `next.config.ts` 开启了 `experimental.workerThreads`，用于在受限沙箱里完成构建；
> 普通开发环境可以删除该实验项，不影响功能。

## 目录

- `demo/` — 可运行源码（Next.js 16.5 + React 19）
- `docs/nextjs.pdf` — 学习手册
- `docs/nextjs.typ` — Typst 源文件

重新生成 PDF（在 `03-nextjs/` 下）：

```bash
typst compile docs/nextjs.typ docs/nextjs.pdf --root .
```

## 本机验证

- [x] `npm run typecheck`（`tsc --noEmit`）
- [x] `next build`（沙箱中用 `NEXT_SKIP_TYPE_CHECK=1` 跳过 Next 内部 spawn 类型检查）
- [x] `next start` 后 `GET /` 返回 200，`GET/POST /api/notes` 正常
- [ ] 表单 Server Action 的浏览器端交互（未做自动化浏览器测试）

## 练习

1. 增加「删除留言」Server Action，并在删除后 `revalidatePath('/')`。
2. 把 `NoteForm` 的 pending 改成骨架屏。
3. 增加 `GET /api/notes/[id]`，比较 Route Handler 与 Server Action 的场景。
