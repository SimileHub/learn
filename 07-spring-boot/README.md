# Spring Boot · 书籍 API

一个 Spring Boot 3.5 的书籍 API：record 请求模型、Bean Validation、构造器注入、
统一异常处理、MockMvc 测试。

## 运行

需要 JDK 21 + Maven 3.9+：

```bash
cd demo
mvn test
mvn spring-boot:run
```

服务默认监听 `http://localhost:8080`。

## 目录

- `demo/` — 源码（Java 21 + Spring Boot 3.5.16 + Maven）
- `docs/spring-boot.pdf` — 学习手册
- `docs/spring-boot.typ` — Typst 源文件

重新生成 PDF（在 `07-spring-boot/` 下）：

```bash
typst compile docs/spring-boot.typ docs/spring-boot.pdf --root .
```

## 本机验证

- [ ] `mvn test` — 本机没有 JDK/Maven，未执行
- [ ] `mvn spring-boot:run` — 未执行
- 代码按 Java 21 / Spring Boot 3.5 API 编写；安装工具链后按上面命令即可验证。

> 没有修改系统环境，也没有安装 JDK/Maven。这个 demo 只提供源码与文档。

## 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/books?q=` | 列表 + 关键词 |
| GET | `/api/books/{id}` | 单条 |
| POST | `/api/books` | 创建，201 + Location |
| PATCH | `/api/books/{id}` | 部分更新 |
| DELETE | `/api/books/{id}` | 删除，204 |

## 练习

1. 把内存 Map 换成 Spring Data JPA + H2。
2. 给写接口加 `@Transactional`，写回滚测试。
3. 用 `@WebMvcTest` 替代 `@SpringBootTest`。
