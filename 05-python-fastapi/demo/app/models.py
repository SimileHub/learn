from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Priority = Literal["low", "medium", "high"]


class TaskBase(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=1, max_length=80)
    priority: Priority = "medium"


class TaskCreate(TaskBase):
    done: bool = False


class TaskUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=1, max_length=80)
    done: bool | None = None
    priority: Priority | None = None


class Task(TaskBase):
    id: int
    done: bool
    created_at: datetime
