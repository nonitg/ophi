import os
import shutil
import subprocess
from pathlib import Path


SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "probo-security-checks.sh"


def setup_runner(tmp_path):
    root = tmp_path / "ophi"
    (root / "scripts").mkdir(parents=True)
    shutil.copy(SCRIPT, root / "scripts" / SCRIPT.name)
    (root / "site").mkdir()
    (root / "site" / "pnpm-lock.yaml").write_text("lockfileVersion: 9\n")
    (root / "uv.lock").write_text("version = 1\n")
    bins = tmp_path / "bin"
    bins.mkdir()
    return root, bins


def fake(bins, name, body):
    path = bins / name
    path.write_text("#!/bin/bash\n" + body + "\n")
    path.chmod(0o755)


def run(root, bins, *args):
    env = {**os.environ, "PATH": f"{bins}:/usr/bin:/bin"}
    return subprocess.run(
        ["bash", str(root / "scripts" / SCRIPT.name), *args],
        capture_output=True, text=True, env=env, check=False,
    )


def test_offline_reports_skips_without_calling_scanners(tmp_path):
    root, bins = setup_runner(tmp_path)
    fake(bins, "pnpm", "exit 99")
    result = run(root, bins)
    assert result.returncode == 2
    assert result.stdout.count("SKIPPED") == 3
    assert "PASS" not in result.stdout


def test_online_uses_pinned_scanner_and_continues_after_finding(tmp_path):
    root, bins = setup_runner(tmp_path)
    phone_site = tmp_path / "ophi-phone" / ".venv" / "lib" / "site-packages"
    phone_site.mkdir(parents=True)
    phone_python = tmp_path / "ophi-phone" / ".venv" / "bin"
    phone_python.mkdir()
    fake(phone_python, "python", f'echo "{phone_site}"')
    fake(bins, "pnpm", 'echo \'{"advisories": 1}\'; exit 1')
    fake(bins, "uv", 'echo "example==1.0"')
    fake(bins, "uvx", '[[ "$*" == *"--version"* ]] && { echo "pip-audit 2.9.0"; exit; }; echo \'{"dependencies": []}\'')
    result = run(root, bins, "--online")
    assert result.returncode == 1
    assert "FAIL site pnpm lockfile" in result.stdout
    assert "PASS Ophi uv lockfile" in result.stdout
    assert "PASS phone installed environment" in result.stdout
    reports = list((root / "var" / "probo-audit").glob("run-*"))
    assert len(reports) == 1
    assert (reports[0].stat().st_mode & 0o077) == 0
    assert not (reports[0] / "requirements.tmp").exists()


def test_online_success_with_fake_scanners(tmp_path):
    root, bins = setup_runner(tmp_path)
    phone_site = tmp_path / "ophi-phone" / ".venv" / "lib" / "site-packages"
    phone_site.mkdir(parents=True)
    phone_python = tmp_path / "ophi-phone" / ".venv" / "bin"
    phone_python.mkdir()
    fake(phone_python, "python", f'echo "{phone_site}"')
    fake(bins, "pnpm", 'echo "{}"')
    fake(bins, "uv", 'echo "example==1.0"')
    fake(bins, "uvx", '[[ "$*" == *"--version"* ]] && { echo "pip-audit 2.9.0"; exit; }; echo "{}"')
    result = run(root, bins, "--online")
    assert result.returncode == 0
    assert result.stdout.count("PASS") == 3


def test_missing_scanners_are_skipped_not_clean(tmp_path):
    root, bins = setup_runner(tmp_path)
    result = run(root, bins, "--online")
    assert result.returncode == 2
    assert result.stdout.count("SKIPPED") == 3
    assert "PASS" not in result.stdout
