from fastapi.testclient import TestClient

from app.main import app


def make_client(tmp_path, monkeypatch) -> TestClient:
    monkeypatch.setenv("TASKS_DB", str(tmp_path / "tasks.db"))
    return TestClient(app)


def test_health(tmp_path, monkeypatch):
    with make_client(tmp_path, monkeypatch) as client:
        response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_crud_flow(tmp_path, monkeypatch):
    with make_client(tmp_path, monkeypatch) as client:
        created = client.post(
            "/api/tasks",
            json={"title": "写 FastAPI demo", "priority": "high"},
        )
        assert created.status_code == 201
        task = created.json()
        assert task["title"] == "写 FastAPI demo"
        assert task["done"] is False
        assert task["priority"] == "high"

        listed = client.get("/api/tasks")
        assert listed.status_code == 200
        assert len(listed.json()) == 1

        updated = client.patch(
            f"/api/tasks/{task['id']}",
            json={"done": True},
        )
        assert updated.status_code == 200
        assert updated.json()["done"] is True

        filtered = client.get("/api/tasks", params={"done": "true"})
        assert len(filtered.json()) == 1

        removed = client.delete(f"/api/tasks/{task['id']}")
        assert removed.status_code == 204
        assert client.get(f"/api/tasks/{task['id']}").status_code == 404


def test_validation_rejects_empty_title(tmp_path, monkeypatch):
    with make_client(tmp_path, monkeypatch) as client:
        response = client.post("/api/tasks", json={"title": ""})
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"][-1] == "title"


def test_unknown_field_is_rejected(tmp_path, monkeypatch):
    with make_client(tmp_path, monkeypatch) as client:
        response = client.post(
            "/api/tasks",
            json={"title": "合法标题", "unexpected": 1},
        )
    assert response.status_code == 422


def test_patch_without_fields_returns_400(tmp_path, monkeypatch):
    with make_client(tmp_path, monkeypatch) as client:
        created = client.post("/api/tasks", json={"title": "只更新测试"})
        task_id = created.json()["id"]
        response = client.patch(f"/api/tasks/{task_id}", json={})
    assert response.status_code == 400
