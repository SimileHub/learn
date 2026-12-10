"""一个完全离线的 RAG 演示：哈希向量 + 内存向量库 + 固定回答的假模型。

把 FakeListChatModel 换成一个真实的 ChatModel（ChatOpenAI / ChatOllama），
再保留同样的 retriever 与 prompt，就是一条可用的 RAG 链路。
"""

from __future__ import annotations

import argparse
import hashlib
import math
import re
from pathlib import Path

from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings
from langchain_core.language_models.fake_chat_models import FakeListChatModel
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_text_splitters import RecursiveCharacterTextSplitter

DIMENSIONS = 256


class HashingEmbeddings(Embeddings):
    """不用下载模型的确定性向量：字符/词哈希 + 符号散列。"""

    def __init__(self, dimensions: int = DIMENSIONS) -> None:
        self.dimensions = dimensions

    @staticmethod
    def _tokens(text: str) -> list[str]:
        lowered = text.lower()
        words = re.findall(r"[a-z0-9_]+", lowered)
        han = "".join(re.findall(r"[\u4e00-\u9fff]", lowered))
        bigrams = [han[i : i + 2] for i in range(len(han) - 1)]
        return words + list(han) + bigrams

    def _embed(self, text: str) -> list[float]:
        vector = [0.0] * self.dimensions
        for token in self._tokens(text):
            digest = hashlib.blake2b(token.encode("utf-8"), digest_size=8).digest()
            index = int.from_bytes(digest, "big") % self.dimensions
            sign = 1.0 if digest[0] & 1 else -1.0
            vector[index] += sign

        norm = math.sqrt(sum(value * value for value in vector)) or 1.0
        return [value / norm for value in vector]

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return [self._embed(text) for text in texts]

    def embed_query(self, text: str) -> list[float]:
        return self._embed(text)


def load_chunks() -> list[Document]:
    knowledge_dir = Path(__file__).parent / "knowledge"
    documents = [
        Document(
            page_content=path.read_text(encoding="utf-8"),
            metadata={"source": path.name},
        )
        for path in sorted(knowledge_dir.glob("*.md"))
    ]

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=220,
        chunk_overlap=40,
        separators=["\n\n", "\n", "。", "；", " ", ""],
    )
    return splitter.split_documents(documents)


def build_pipeline(k: int = 3):
    chunks = load_chunks()
    store = InMemoryVectorStore(embedding=HashingEmbeddings())
    store.add_documents(chunks)

    retriever = store.as_retriever(search_kwargs={"k": k})

    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "你是一个严谨的客服知识库助手。只根据给出的资料回答；"
                "资料里没有的信息，就说“知识库没有提到”。回答控制在三句话内。",
            ),
            (
                "human",
                "资料：\n{context}\n\n用户问题：{question}",
            ),
        ]
    )

    # 离线演示用固定回答；真实项目替换为 ChatOpenAI(model="...") 或 ChatOllama(model="...")
    llm = FakeListChatModel(
        responses=[
            "（离线演示）已检索到相关资料。把假模型换成真实 ChatModel 后，"
            "它就会根据下面的资料生成回答。"
        ]
    )

    return retriever, prompt, llm


def main() -> None:
    parser = argparse.ArgumentParser(description="离线 RAG 检索演示")
    parser.add_argument("--question", default="退款需要满足什么条件？")
    parser.add_argument("--k", type=int, default=3)
    args = parser.parse_args()

    retriever, prompt, llm = build_pipeline(k=args.k)
    hits = retriever.invoke(args.question)

    print(f"\n问题：{args.question}")
    print(f"\n检索到 {len(hits)} 个片段：")
    for index, doc in enumerate(hits, start=1):
        source = doc.metadata.get("source", "unknown")
        preview = doc.page_content.replace("\n", " ")
        print(f"  [{index}] {source}: {preview[:90]}…")

    if not hits:
        print("\n知识库没有检索到相关内容。")
        return

    context = "\n\n".join(
        f"[{doc.metadata.get('source', 'unknown')}]\n{doc.page_content}"
        for doc in hits
    )
    messages = prompt.format_messages(context=context, question=args.question)
    answer = llm.invoke(messages)

    print("\n回答：")
    print(answer.content)


if __name__ == "__main__":
    main()
