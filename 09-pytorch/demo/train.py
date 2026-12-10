from __future__ import annotations

import argparse

import numpy as np
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

from data import make_two_moons
from model import MLP


def accuracy(model: nn.Module, loader: DataLoader) -> float:
    model.eval()
    correct = 0
    total = 0
    with torch.no_grad():
        for features, labels in loader:
            logits = model(features)
            predictions = logits.argmax(dim=1)
            correct += int((predictions == labels).sum())
            total += labels.numel()
    return correct / max(total, 1)


def main() -> None:
    parser = argparse.ArgumentParser(description="在双月数据上训练一个小 MLP")
    parser.add_argument("--epochs", type=int, default=300)
    parser.add_argument("--batch-size", type=int, default=64)
    parser.add_argument("--lr", type=float, default=1e-2)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--out", default="moons_mlp.pt")
    args = parser.parse_args()

    torch.manual_seed(args.seed)
    rng = np.random.default_rng(args.seed)

    features, labels = make_two_moons(n_samples=800, noise=0.12, seed=args.seed)
    order = rng.permutation(len(features))
    split = int(len(features) * 0.8)
    train_idx, val_idx = order[:split], order[split:]

    # 只用训练集统计量做标准化，避免验证集信息泄漏
    mean = features[train_idx].mean(axis=0)
    std = features[train_idx].std(axis=0)
    features = (features - mean) / std

    x_train = torch.from_numpy(features[train_idx])
    y_train = torch.from_numpy(labels[train_idx])
    x_val = torch.from_numpy(features[val_idx])
    y_val = torch.from_numpy(labels[val_idx])

    train_loader = DataLoader(
        TensorDataset(x_train, y_train),
        batch_size=args.batch_size,
        shuffle=True,
    )
    val_loader = DataLoader(TensorDataset(x_val, y_val), batch_size=256)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = MLP().to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=args.lr)
    loss_fn = nn.CrossEntropyLoss()

    for epoch in range(args.epochs):
        model.train()
        running_loss = 0.0
        for batch_x, batch_y in train_loader:
            batch_x = batch_x.to(device)
            batch_y = batch_y.to(device)

            optimizer.zero_grad()
            loss = loss_fn(model(batch_x), batch_y)
            loss.backward()
            optimizer.step()
            running_loss += loss.item() * batch_y.size(0)

        if (epoch + 1) % 50 == 0:
            average_loss = running_loss / len(train_loader.dataset)
            print(f"epoch {epoch + 1:03d}  loss={average_loss:.4f}")

    train_acc = accuracy(model, train_loader)
    val_acc = accuracy(model, val_loader)
    print(f"train_acc={train_acc:.3f}  val_acc={val_acc:.3f}  device={device}")

    torch.save(
        {
            "state_dict": model.state_dict(),
            "mean": torch.from_numpy(mean),
            "std": torch.from_numpy(std),
            "input_dim": 2,
        },
        args.out,
    )

    checkpoint = torch.load(args.out, map_location="cpu", weights_only=True)
    reloaded = MLP()
    reloaded.load_state_dict(checkpoint["state_dict"])
    reloaded.eval()
    print(f"saved → {args.out}；重新加载后参数数量={sum(p.numel() for p in reloaded.parameters())}")


if __name__ == "__main__":
    main()
