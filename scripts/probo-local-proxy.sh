#!/usr/bin/env bash
set -euo pipefail

# Docker's internal network stays offline; only these evaluation UIs reach loopback.
case "${1:-}" in
  console) service=probo; local_port=18080; remote_port=8080 ;;
  mailbox) service=mailpit; local_port=18081; remote_port=8025 ;;
  *) echo "Usage: $0 console|mailbox" >&2; exit 2 ;;
esac
[[ $# -eq 1 ]] || exit 2
command -v socat >/dev/null || { echo "socat is required" >&2; exit 2; }
container="ophi-probo-local-$service-1"
ip="$(docker inspect --format '{{with index .NetworkSettings.Networks "ophi-probo-local_isolated"}}{{.IPAddress}}{{end}}' "$container")"
[[ "$ip" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]] || {
  echo "No IPv4 address on the evaluation network; start Probo first." >&2
  exit 1
}
exec socat "TCP4-LISTEN:$local_port,bind=127.0.0.1,reuseaddr,fork" "TCP4:$ip:$remote_port"
