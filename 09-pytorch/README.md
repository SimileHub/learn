# PyTorch · 双月分类

一个不下载数据集的 PyTorch 入门 demo：合成双月数据、小型 MLP、训练/验证划分、
标准化、训练循环、评估、保存与重新加载。

## 运行

建议使用虚拟环境：

```bash
cd demo
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python train.py
```

快速试跑：

```bash
python train.py --epochs 50
```

## 目录

- `demo/` — 源码（PyTorch 2.x + NumPy）
- `docs/pytorch.pdf` — 学习手册
- `docs/pytorch.typ` — Typst 源文件

重新生成 PDF（在 `09-pytorch/` 下）：

```bash
typst compile docs/pytorch.typ docs/pytorch.pdf --root .
```

## 本机验证

- [ ] `python train.py` — 本机没有安装 PyTorch，未执行
- 代码按 PyTorch 2.x API 编写；安装依赖后即可在 CPU 上训练。

> 没有修改系统环境，也没有安装 PyTorch。这个 demo 只提供源码与文档。

## 练习

1. 把 MLP 换成 3 层，比较参数量与准确率。
2. 加 Dropout，比较训练/验证差距。
3. 写 `predict.py`，只加载 `state_dict` 做推理。
