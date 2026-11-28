import os
import shutil
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_local_setup_generates_private_stable_secrets_and_limits_commands(tmp_path):
    root = tmp_path / "repo"
    (root / "scripts").mkdir(parents=True)
    (root / "deploy" / "probo").mkdir(parents=True)
    shutil.copy(ROOT / "scripts" / "probo-local.sh", root / "scripts")
    shutil.copy(ROOT / "deploy" / "probo" / "compose.yaml", root / "deploy" / "probo")
    bindir = tmp_path / "bin"
    bindir.mkdir()
    docker = bindir / "docker"
    docker.write_text("#!/bin/sh\n[ \"$1 $2 $3\" = 'compose --project-name ophi-probo-local' ]\n")
    docker.chmod(0o755)
    env = {**os.environ, "PATH": f"{bindir}:{os.environ['PATH']}"}
    script = root / "scripts" / "probo-local.sh"
    subprocess.run(["bash", str(script), "config", "--quiet"], check=True, env=env)
    local = root / "deploy" / "probo" / ".local"
    first = (local / "secrets.env").read_bytes()
    assert local.stat().st_mode & 0o777 == 0o700
    for name in ("secrets.env", "oauth.pem", "s3.json"):
        assert (local / name).stat().st_mode & 0o777 == 0o600
    subprocess.run(["bash", str(script), "up", "-d"], check=True, env=env)
    assert (local / "secrets.env").read_bytes() == first
    rejected = subprocess.run(["bash", str(script), "down", "-v"], env=env, capture_output=True)
    assert rejected.returncode != 0
