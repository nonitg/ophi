"""With accounts configured, nothing is readable without signing in, and the role can't be picked."""
import json

from fastapi.testclient import TestClient

from ophi.service import CaseService, Store
from ophi.web.app import create_app
from ophi.web.auth import hash_password


def test_sign_in_sets_who_you_are(tmp_path, monkeypatch):
    users = tmp_path / "users.json"
    users.write_text(json.dumps({"sam": {"password": hash_password("pw"), "name": "Sam Reyes", "role": "coordinator"}}))
    monkeypatch.setenv("OPHI_USERS_FILE", str(users))
    monkeypatch.setenv("OPHI_CLINIC_ID", "clinic-a")
    client = TestClient(create_app(svc=CaseService(store=Store(tmp_path / "var")), live_ml=False))

    assert client.get("/settings").status_code == 401
    assert client.get("/settings", auth=("sam", "wrong")).status_code == 401
    client.cookies.set("actor", "dentist")  # the old picker's cookie carries no weight
    page = client.get("/settings", auth=("sam", "pw"))
    assert page.status_code == 200 and "View as" not in page.text
    case_id = client.app.state.svc.case_ids()[0]
    client.get(f"/cases/{case_id}", auth=("sam", "pw"))
    assert any(e.event == "view_case" and e.actor == "Sam Reyes" for e in client.app.state.svc.store.audit_log())
    assert client.post("/rules/check", auth=("sam", "pw"), headers={"Origin": "https://evil.example"}).status_code == 403
