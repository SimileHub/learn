# Go + Gin · 书籍 API

一个 Go + Gin 的书籍 API：路由分组、中间件、参数绑定、并发安全的内存存储、优雅退出，
以及 `httptest` 端到端测试。

## 运行

```bash
cd demo
go mod tidy
go test ./...
go run .
```

服务默认监听 `http://localhost:8080`。

## 目录

- `demo/` — 源码（Go 1.25+ + Gin 1.11）
- `docs/go-gin.pdf` — 学习手册
- `docs/go-gin.typ` — Typst 源文件

重新生成 PDF（在 `06-go-gin/` 下）：

```bash
typst compile docs/go-gin.typ docs/go-gin.pdf --root .
```

## 本机验证

- [ ] `go test ./...` — 本机没有安装 Go，未执行
- [ ] `go run .` — 未执行
- 代码按 Go 1.25 / Gin 1.11 API 编写；安装 Go 后按上面命令即可验证。

> 没有修改系统环境，也没有安装 Go。这个 demo 只提供源码与文档。

## 练习

1. 把内存 `Store` 换成 PostgreSQL，保持 handler 不变。
2. 增加 `GET /api/books/stats`，返回总数与年份分布。
3. 用 `go test -race ./...` 检查数据竞争。
