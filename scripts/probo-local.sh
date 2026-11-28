#!/usr/bin/env bash
set -euo pipefail

case "${*:-}" in
  "config --quiet"|"up -d"|"ps"|"down"|"logs"|"logs --tail=100 probo") ;;
  *) echo "Allowed: config --quiet, up -d, ps, down, logs, logs --tail=100 probo" >&2; exit 2 ;;
esac

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
dir="$root/deploy/probo"
local_dir="$dir/.local"
umask 077

if [[ ! -d "$local_dir" ]]; then
  mkdir -m 700 "$local_dir"
  openssl genpkey -quiet -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out "$local_dir/oauth.pem"
  {
    printf 'PROBOD_ENCRYPTION_KEY=%s\n' "$(openssl rand -base64 32)"
    printf 'PROBOD_AUTH_COOKIE_SECRET=%s\n' "$(openssl rand -hex 32)"
    printf 'PROBOD_AUTH_PASSWORD_PEPPER=%s\n' "$(openssl rand -hex 32)"
    printf 'PROBOD_TRUST_AUTH_TOKEN_SECRET=%s\n' "$(openssl rand -hex 32)"
    printf 'LOCAL_DB_PASSWORD=%s\n' "$(openssl rand -hex 32)"
    printf 'LOCAL_S3_PASSWORD=%s\n' "$(openssl rand -hex 32)"
  } > "$local_dir/secrets.env"
  source "$local_dir/secrets.env"
  printf '{"identities":[{"name":"probod","credentials":[{"accessKey":"probod","secretKey":"%s"}],"actions":["Admin","Read","Write","List","Tagging","Lock"]}]}\n' "$LOCAL_S3_PASSWORD" > "$local_dir/s3.json"
fi

if [[ ! -f "$local_dir/secrets.env" || ! -f "$local_dir/oauth.pem" || ! -f "$local_dir/s3.json" ]]; then
  echo "Incomplete local secrets; do not replace existing keys or volumes. Inspect $local_dir." >&2
  exit 1
fi
set -a
source "$local_dir/secrets.env"
PROBOD_OAUTH2_SERVER_SIGNING_KEY="$(cat "$local_dir/oauth.pem")"
set +a
exec docker compose --project-name ophi-probo-local -f "$dir/compose.yaml" "$@"
