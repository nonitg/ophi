import os
import subprocess
from pathlib import Path


SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "probo-local-proxy.sh"


def test_proxy_only_targets_evaluation_ui_on_loopback(tmp_path):
    docker = tmp_path / "docker"
    docker.write_text("#!/bin/sh\nprintf '172.22.0.5'\n")
    docker.chmod(0o755)
    socat = tmp_path / "socat"
    socat.write_text('#!/bin/sh\nprintf "%s\\n" "$@"\n')
    socat.chmod(0o755)
    env = {**os.environ, "PATH": f"{tmp_path}:/usr/bin:/bin"}
    result = subprocess.run(
        ["bash", str(SCRIPT), "console"], env=env,
        capture_output=True, text=True, check=True,
    )
    assert "TCP4-LISTEN:18080,bind=127.0.0.1,reuseaddr,fork" in result.stdout
    assert "TCP4:172.22.0.5:8080" in result.stdout
    rejected = subprocess.run(
        ["bash", str(SCRIPT), "postgres"], env=env, capture_output=True,
    )
    assert rejected.returncode == 2
