from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Query, Response, status

from .models import Task, TaskCreate, TaskUpdate
from .store import (
    create_task,
    delete_task,
    get_task,
    init_db,
    list_tasks,
    update_task,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Tasks API",
    version="1.0.0",
    description="FastAPI + Pydantic + SQLite 的最小任务 API",
    lifespan=lifespan,
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/tasks", response_model=list[Task])
def read_tasks(
    done: bool | None = Query(default=None, description="按完成状态筛选"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> list[Task]:
    return list_tasks(done=done, limit=limit, offset=offset)


@app.get("/api/tasks/{task_id}", response_model=Task)
def read_task(task_id: int) -> Task:
    task = get_task(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="任务不存在")
    return task


@app.post("/api/tasks", response_model=Task, status_code=status.HTTP_201_CREATED)
def add_task(payload: TaskCreate) -> Task:
    return create_task(payload)


@app.patch("/api/tasks/{task_id}", response_model=Task)
def patch_task(task_id: int, payload: TaskUpdate) -> Task:
    changes = payload.model_dump(exclude_unset=True, exclude_none=True)
    if not changes:
        raise HTTPException(status_code=400, detail="没有可更新的字段")

    task = update_task(task_id, changes)
    if task is None:
        raise HTTPException(status_code=404, detail="任务不存在")
    return task


@app.delete("/api/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_task(task_id: int) -> Response:
    if not delete_task(task_id):
        raise HTTPException(status_code=404, detail="任务不存在")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
