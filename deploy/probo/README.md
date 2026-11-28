# Local Probo evaluation only

Adapted from [Probo's Compose file](https://github.com/getprobo/probo/blob/b8cb95ff7f1e016cff688061e274acf39eaa617f/compose.prod.yaml), MIT licensed; see `LICENSE.upstream`. No production or patient data. No provider connections.

Requires Docker Engine, Compose v2+, OpenSSL, available loopback ports 18080 and 18081, and permission to pull the pinned images. After reviewing the configuration, run `bash scripts/probo-local.sh up -d`. This generates secrets once in the ignored `deploy/probo/.local/` directory (mode 700, files 600). Preserve them with the volumes; changing keys can make data unreadable. Never print `docker compose config` output or share secrets.

Open http://localhost:18080 and create a synthetic account and organization. Captured test email is at http://localhost:18081; it never leaves the internal Compose network. Sign-in and onboarding remain unverified. Verify health with `curl --fail http://localhost:18080/healthz`, and services with `bash scripts/probo-local.sh ps`. Stop with `bash scripts/probo-local.sh down`; this preserves volumes and secrets.

Only the console and test mailbox are published, on IPv4 loopback. The Compose network is internal, not a substitute for host security. HTTP cookies are intentionally insecure for localhost. Docker administrators and other local users able to reach the ports or inspect containers can access evaluation data. This setup is not production-ready. File downloads, account onboarding and outbound isolation need runtime verification.

This release initializes an LLM provider unconditionally. The fake placeholder key and `https://127.0.0.1:9` endpoint satisfy configuration without a real provider; agent requests fail locally. This does not disable the agent itself.

The unused compliance portal is set to external TLS mode to prevent ACME registration. Its HTTP listener is bound to container loopback and is not published; this evaluation does not provide a TLS proxy or enable the portal.

On this host Docker did not install the declared published ports on the internal network. Do not change to an internet-enabled bridge. If needed, a host-local proxy bound to 127.0.0.1 can forward to each current container IP on the internal bridge; IPs change on recreation. Host processes can reach that bridge directly, so local host isolation still matters.
