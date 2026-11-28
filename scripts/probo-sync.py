#!/usr/bin/env python3
"""Load the control inventory into the local Probo, and attach the weekly dependency audit as evidence.

    uv run --with httpx scripts/probo-sync.py seed     # safe to re-run, only adds what's missing
    uv run --with httpx scripts/probo-sync.py audit    # run checks, upload the result

Needs the local Probo running (scripts/probo-local.sh up -d). Sign-in details are generated into the
ignored deploy/probo/.local/account.json.
"""
import json
import re
import secrets
import socket
import subprocess
import sys
import time
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta
from pathlib import Path
from urllib.parse import unquote

import httpx

ROOT = Path(__file__).resolve().parents[1]
ACCOUNT = ROOT / "deploy/probo/.local/account.json"
INVENTORY = ROOT / "docs/compliance/probo-controls.json"
BASE = "http://localhost:18080"
CONSOLE, CONNECT = "/api/console/v1/graphql", "/api/connect/v1/graphql"
# priority -> (task priority, days to first deadline, how often it comes round again)
PLAN = {"P0": ("URGENT", 30, "P1M"), "P1": ("HIGH", 60, "P3M")}


def gql(client, path, query, variables, upload: Path | None = None):
    body = {"query": query, "variables": variables}
    if upload:
        with upload.open("rb") as f:
            response = client.post(path, data={"operations": json.dumps(body), "map": '{"0":["variables.input.file"]}'},
                                   files={"0": (upload.name, f, "text/plain")})
    else:
        response = client.post(path, json=body)
    result = response.json()
    if result.get("errors"):
        raise SystemExit(f"Probo refused: {result['errors'][0]['message']}")
    return result["data"]


def create(client, name, fields, selection):
    kind = name[0].upper() + name[1:]
    query = f"mutation($input: {kind}Input!) {{ {name}(input: $input) {{ {selection} }} }}"
    return gql(client, CONSOLE, query, {"input": fields})[name]


def save(account):
    ACCOUNT.touch(mode=0o600)
    ACCOUNT.write_text(json.dumps(account, indent=2))


def verify_email(client, email):
    """The local setup never sends real mail: the confirmation link is read from its test mailbox."""
    with local("mailbox", 18081), httpx.Client(base_url="http://localhost:18081", timeout=30) as mailbox:
        for _ in range(30):  # mail is sent in the background
            found = mailbox.get("/api/v1/search", params={"query": f"to:{email} subject:Confirm"}).json()["messages"]
            if found:
                break
            time.sleep(2)
        else:
            raise SystemExit("no confirmation email in the test mailbox")
        text = mailbox.get(f"/api/v1/message/{found[0]['ID']}").json()["Text"]
    token = unquote(re.search(r"verify-email\?token=(\S+)", text)[1])
    gql(client, CONNECT, "mutation($input: VerifyEmailInput!) { verifyEmail(input: $input) { __typename } }",
        {"input": {"token": token}})


def sign_in(client):
    known = ACCOUNT.exists()
    account = json.loads(ACCOUNT.read_text()) if known else {
        "email": "compliance@ophi.example.com", "password": secrets.token_urlsafe(24), "controls": {}}
    login = {"email": account["email"], "password": account["password"]}
    if not known:
        gql(client, CONNECT, "mutation($input: SignUpInput!) { signUp(input: $input) { __typename } }",
            {"input": login | {"fullName": "Ophi Compliance"}})
        save(account)
    query = "mutation($input: SignInInput!) { signIn(input: $input) { __typename } }"
    try:
        gql(client, CONNECT, query, {"input": login})
    except SystemExit as refused:
        if "not verified" not in str(refused):
            raise
        verify_email(client, account["email"])
        gql(client, CONNECT, query, {"input": login})
    if "organizationId" not in account:
        made = gql(client, CONNECT, "mutation($input: CreateOrganizationInput!) "
                   "{ createOrganization(input: $input) { organization { id } } }", {"input": {"name": "Ophi"}})
        account["organizationId"] = made["createOrganization"]["organization"]["id"]
        save(account)
    gql(client, CONNECT, "mutation($input: AssumeOrganizationSessionInput!) "
        "{ assumeOrganizationSession(input: $input) { __typename } }",
        {"input": {"organizationId": account["organizationId"], "continue": BASE}})
    return account


def seed(client, account):
    org = account["organizationId"]
    frameworks = account.setdefault("frameworks", {})
    for item in json.loads(INVENTORY.read_text())["controls"]:
        if item["id"] in account["controls"]:
            continue
        priority, days, every = PLAN[item["priority"]]
        description = "\n".join([item["gap"], "", "To verify:", *(f"- {s}" for s in item["verification_steps"])])
        control = create(client, "createInternalControl", {
            "organizationId": org, "code": item["id"], "name": item["title"], "description": description,
            "category": "Privacy", "implementationStatus": "NOT_IMPLEMENTED", "evidenceCadence": every,
        }, "internalControlEdge { node { id } }")["internalControlEdge"]["node"]["id"]
        for mapping in item["framework_mapping"]:
            law = mapping.split()[0]
            if law not in frameworks:
                frameworks[law] = create(client, "createFramework", {"organizationId": org, "name": law, "description": f"{law} items from the project inventory"},
                                         "frameworkEdge { node { id } }")["frameworkEdge"]["node"]["id"]
            save(account)
            requirement = create(client, "createControl", {
                "frameworkId": frameworks[law], "sectionTitle": f"{item['id']} {mapping}", "name": item["title"],
                "bestPractice": False, "maturityLevel": "NONE", "description": description,
            }, "controlEdge { node { id } }")["controlEdge"]["node"]["id"]
            create(client, "createControlInternalControlMapping",
                   {"controlId": requirement, "internalControlId": control}, "__typename")
        deadline = (datetime.now(UTC) + timedelta(days=days)).strftime("%Y-%m-%dT00:00:00Z")
        create(client, "createTask", {
            "organizationId": org, "internalControlIds": [control], "name": f"{item['id']}: review and attach evidence",
            "priority": priority, "deadline": deadline, "recurrenceInterval": every,
        }, "__typename")
        account["controls"][item["id"]] = control
        save(account)
        print("added", item["id"])


def audit(client, account):
    run = subprocess.run(["bash", str(ROOT / "scripts/probo-security-checks.sh"), "--online"],
                         capture_output=True, text=True)
    report = ROOT / "var/probo-audit" / f"summary-{datetime.now(UTC):%Y%m%d-%H%M}.txt"
    report.parent.mkdir(parents=True, exist_ok=True)
    report.write_text(f"exit {run.returncode} (0 pass, 1 findings, 2 skipped)\n{run.stdout}")
    gql(client, CONSOLE, "mutation($input: UploadInternalControlEvidenceInput!) "
        "{ uploadInternalControlEvidence(input: $input) { __typename } }",
        {"input": {"internalControlId": account["controls"]["SEC-01"], "file": None}}, upload=report)
    print(report.read_text())


@contextmanager
def local(name, port):
    """Make sure the loopback proxy for a Probo screen is up while we use it."""
    with socket.socket() as probe:
        closed = probe.connect_ex(("127.0.0.1", port)) != 0
    proxy = None
    if closed:
        proxy = subprocess.Popen(["bash", str(ROOT / "scripts/probo-local-proxy.sh"), name])
        time.sleep(1)
    try:
        yield
    finally:
        if proxy:
            proxy.terminate()


def main():
    action = {"seed": seed, "audit": audit}.get(sys.argv[1] if len(sys.argv) == 2 else "")
    if action is None:
        raise SystemExit(__doc__)
    with local("console", 18080), httpx.Client(base_url=BASE, headers={"Origin": BASE}, timeout=60) as client:
        action(client, sign_in(client))


if __name__ == "__main__":
    main()
