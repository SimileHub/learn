# LangChain RAG · 离线知识库问答

一个完全离线的 RAG 演示：Markdown 知识库、递归切分、哈希向量、内存向量库、
相似度检索、Prompt 组装。生成部分用 `FakeListChatModel`，替换一行即可接真实模型。

## 运行

建议使用虚拟环境：

```bash
cd demo
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python rag.py
```

指定问题与召回数量：

```bash
python rag.py --question "保修范围包括什么？" --k 3
```

## 目录

- `demo/` — 源码（langchain-core 1.x）
- `demo/knowledge/` — 三个 Markdown 知识库文件
- `docs/langchain-rag.pdf` — 学习手册
- `docs/langchain-rag.typ` — Typst 源文件

重新生成 PDF（在 `10-langchain-rag/` 下）：

```bash
typst compile docs/langchain-rag.typ docs/langchain-rag.pdf --root .
```

## 本机验证

- [ ] `python rag.py` — 本机没有安装 LangChain，未执行
- 代码按 `langchain-core` 1.x API 编写；安装依赖后即可离线跑通检索。

> 没有修改系统环境，也没有安装 LangChain。这个 demo 只提供源码与文档。

## 接入真实模型

```bash
pip install langchain-openai
```

```python
from langchain_openai import ChatOpenAI
llm = ChatOpenAI(model="gpt-4.1-mini", temperature=0)
```

把 `build_pipeline()` 里的 `FakeListChatModel(...)` 替换成上面的 `llm` 即可。
也可以换成 `ChatOllama` 在本机跑本地模型。

## 练习

1. 换成真实 embedding 与 ChatModel，比较回答质量。
2. 给片段加 `source` / `section`，回答时输出引用。
3. 准备 20 个问题，统计 Recall@3。
