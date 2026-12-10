"""生成一个不需要下载数据集的「双月」二分类数据集。"""

from __future__ import annotations

import numpy as np


def make_two_moons(
    n_samples: int = 800,
    noise: float = 0.12,
    seed: int = 42,
) -> tuple[np.ndarray, np.ndarray]:
    if n_samples < 4 or n_samples % 2 != 0:
        raise ValueError("n_samples 需要是 >= 4 的偶数")

    rng = np.random.default_rng(seed)
    half = n_samples // 2
    theta = np.linspace(0, np.pi, half)

    outer = np.stack([np.cos(theta), np.sin(theta)], axis=1)
    inner = np.stack([1 - np.cos(theta), 0.5 - np.sin(theta)], axis=1)

    points = np.concatenate([outer, inner], axis=0)
    points += rng.normal(0, noise, size=points.shape)

    labels = np.concatenate(
        [np.zeros(half, dtype=np.int64), np.ones(half, dtype=np.int64)]
    )

    order = rng.permutation(n_samples)
    return points[order].astype(np.float32), labels[order]
