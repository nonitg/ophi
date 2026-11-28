import pytest
from fastapi.testclient import TestClient

from ophi import callscript, letters
from ophi.outcomes import past_store
from ophi.service import CaseService, Store
from ophi.web.app import create_app


def test_lab_api_is_disabled_by_default_and_requires_explicit_opt_in(tmp_path, monkeypatch):
    monkeypatch.delenv("OPHI_ENABLE_LAB_PMS_API", raising=False)
    svc = CaseService(store=Store(tmp_path / "state"))
    assert TestClient(create_app(svc=svc, live_ml=False)).get("/api/abeldent/patients").status_code == 404
    monkeypatch.setenv("OPHI_ENABLE_LAB_PMS_API", "1")
    monkeypatch.setattr("ophi.web.abeldent_api.abeldent.search_patients", lambda sql, q: [])
    assert TestClient(create_app(svc=svc, live_ml=False)).get("/api/abeldent/patients").json() == []
    assert TestClient(create_app(svc=svc, base_path="/demo", live_ml=False)).get("/api/abeldent/patients").status_code == 404


def test_external_ai_requires_opt_in_before_client_access(monkeypatch):
    monkeypatch.delenv("OPHI_ALLOW_EXTERNAL_AI", raising=False)
    monkeypatch.setattr(letters, "_gemini_client", lambda: pytest.fail("external client accessed"))
    with pytest.raises(letters.LetterError, match="External AI is disabled"):
        letters.read_note("private note")
    with pytest.raises(letters.LetterError, match="External AI is disabled"):
        callscript.gemini_drafter("private prompt")


def test_scoped_cache_queries_only_configured_clinic(monkeypatch):
    calls = []
    class Connection:
        def __enter__(self):
            return self
        def __exit__(self, *args):
            pass
    monkeypatch.setattr(past_store, "requests", lambda conn, clinic: calls.append(clinic) or [{"clinic_id": clinic}])
    cache = past_store.Cached(Connection, clinic_id="clinic-a")
    assert cache.rows() == [{"clinic_id": "clinic-a"}]
    assert cache.rows() == [{"clinic_id": "clinic-a"}]
    assert calls == ["clinic-a"]


def test_letter_audit_omits_uploaded_filename(tmp_path, monkeypatch):
    svc = CaseService(store=Store(tmp_path / "state"))
    monkeypatch.setattr(letters, "read_letter", lambda data, media_type: letters.LetterReading(outcome="approved"))
    client = TestClient(create_app(svc=svc, live_ml=False))
    response = client.post("/cases/singh/letter", files={"letter": ("patient-name.pdf", b"%PDF", "application/pdf")})
    assert response.status_code == 200
    events = svc.store.audit_log("singh")
    assert events[-1].event == "read_letter"
    assert events[-1].detail == "approved"
