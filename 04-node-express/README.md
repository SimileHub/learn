# Node + Express · 书籍 API

一个 Express 5 REST API：分页、搜索、字段校验、统一错误、请求 id、优雅退出，
以及用 `node:test` 写的 7 个端到端测试。

## 运行

```bash
cd demo
npm install
npm run dev
```

测试：

```bash
npm test
```

## 目录

- `demo/` — 可运行源码（Node 24 + Express 5）
- `docs/node-express.pdf` — 学习手册
- `docs/node-express.typ` — Typst 源文件

重新生成 PDF（在 `04-node-express/` 下）：

```bash
typst compile docs/node-express.typ docs/node-express.pdf --root .
```

## 本机验证

- [x] `npm install`
- [x] `npm test`（7 passed）
- [x] `GET /health`、`GET/POST/PATCH/DELETE /api/books` 均由测试覆盖

## 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/books?q=&page=1&pageSize=5` | 分页 + 关键词 |
| GET | `/api/books/:id` | 单条 |
| POST | `/api/books` | 创建，201 + Location |
| PATCH | `/api/books/:id` | 部分更新 |
| DELETE | `/api/books/:id` | 删除，204 |

## 练习

1. 加 `sort=year`，支持按年份排序。
2. 把内存存储换成 SQLite。
3. 加 `POST /api/books/:id/borrow`，用 409 表示已借出。
