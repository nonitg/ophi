#!/usr/bin/env bash
set -u
umask 077

root="$(cd "$(dirname "$0")/.." && pwd)"
phone="$(cd "$root/.." && pwd)/ophi-phone"
mode="${1:---offline}"
if [[ $# -gt 1 || ( "$mode" != "--offline" && "$mode" != "--online" ) ]]; then
  echo "Usage: $0 [--offline|--online]" >&2
  exit 2
fi

mkdir -p "$root/var/probo-audit" || exit 2
out="$(mktemp -d "$root/var/probo-audit/run-XXXXXXXX")" || exit 2
requirements="$out/requirements.tmp"
trap 'rm -f "$requirements"' EXIT
skipped=0
failed=0

skip() {
  echo "SKIPPED $1: $2"
  skipped=1
}

result() {
  local name="$1" status="$2" file="$3"
  if [[ "$status" -eq 0 ]]; then
    echo "PASS $name: $file"
  else
    echo "FAIL $name: exit $status; see $file"
    failed=1
  fi
}

echo "Reports: $out"
echo "Advisory lookups: $mode"

if [[ "$mode" != "--online" ]]; then
  skip "site pnpm lockfile" "advisory lookup requires --online"
  skip "Ophi uv lockfile" "advisory lookup requires --online"
  skip "phone installed environment" "advisory lookup requires --online"
  exit 2
fi

if [[ ! -f "$root/site/pnpm-lock.yaml" ]]; then
  skip "site pnpm lockfile" "lockfile missing"
elif ! command -v pnpm >/dev/null 2>&1; then
  skip "site pnpm lockfile" "pnpm unavailable"
else
  pnpm --dir "$root/site" audit --json >"$out/site-pnpm.json" 2>"$out/site-pnpm.stderr"
  result "site pnpm lockfile" "$?" "$out/site-pnpm.json"
fi

audit_ready=0
if command -v uvx >/dev/null 2>&1; then
  if uvx --from pip-audit==2.9.0 pip-audit --version >"$out/pip-audit-version.txt" 2>"$out/pip-audit-version.stderr" &&
    grep -Eq '^pip-audit 2\.9\.0[[:space:]]*$' "$out/pip-audit-version.txt"; then
    audit_ready=1
  fi
fi

if [[ "$audit_ready" -ne 1 ]]; then
  skip "Ophi uv lockfile" "pinned pip-audit 2.9.0 unavailable or version verification failed"
elif [[ ! -f "$root/uv.lock" ]] || ! command -v uv >/dev/null 2>&1; then
  skip "Ophi uv lockfile" "uv or lockfile unavailable"
elif (cd "$root" && uv export --frozen --offline --no-dev --no-emit-project --no-hashes --format requirements-txt --no-config >"$requirements" 2>"$out/uv-export.stderr"); then
  uvx --from pip-audit==2.9.0 pip-audit --disable-pip --no-deps --format json -r "$requirements" >"$out/ophi-uv.json" 2>"$out/ophi-uv.stderr"
  result "Ophi uv lockfile" "$?" "$out/ophi-uv.json"
else
  echo "FAIL Ophi uv lockfile: frozen offline export failed; see $out/uv-export.stderr"
  failed=1
fi

if [[ "$audit_ready" -ne 1 ]]; then
  skip "phone installed environment" "pinned pip-audit 2.9.0 unavailable or version verification failed"
elif [[ ! -x "$phone/.venv/bin/python" ]]; then
  skip "phone installed environment" "phone virtualenv Python unavailable"
elif phone_site="$(PYTHONDONTWRITEBYTECODE=1 "$phone/.venv/bin/python" -c 'import sysconfig; print(sysconfig.get_path("purelib"))' 2>"$out/phone-python.stderr")" && [[ -d "$phone_site" ]]; then
  uvx --from pip-audit==2.9.0 pip-audit --path "$phone_site" --format json >"$out/phone-installed.json" 2>"$out/phone-installed.stderr"
  result "phone installed environment" "$?" "$out/phone-installed.json"
else
  skip "phone installed environment" "could not locate installed site-packages"
fi

if [[ "$failed" -ne 0 ]]; then exit 1; fi
if [[ "$skipped" -ne 0 ]]; then exit 2; fi
exit 0
