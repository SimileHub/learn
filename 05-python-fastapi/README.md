# Python + FastAPI · 任务 API

一个 FastAPI + Pydantic 2 + SQLite 的任务 API：请求/响应模型、字段校验、生命周期、
过滤分页、统一错误，以及 5 个 pytest 端到端测试。

## 运行

建议使用虚拟环境：

```bash
cd demo
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

打开 <http://localhost:8000/docs> 试接口。

测试：

```bash
pytest -q
```

## 目录

- `demo/` — 源码（FastAPI 0.166 + Pydantic 2.14 + SQLite）
- `docs/fastapi.pdf` — 学习手册
- `docs/fastapi.typ` — Typst 源文件

重新生成 PDF（在 `05-python-fastapi/` 下）：

```bash
typst compile docs/fastapi.typ docs/fastapi.pdf --root .
```

## 本机验证

- [x] 依赖安装到项目目录（未修改系统环境）
- [x] `pytest -q`（5 passed）
- [x] 测试使用 `TASKS_DB` 指向临时数据库，不污染开发数据

## 练习

1. 把 `store.py` 换成 SQLAlchemy，保持路由签名不变。
2. 加 `GET /api/tasks/stats`，返回各优先级数量。
3. 加一个 API Key 依赖，并覆盖 401 测试。
