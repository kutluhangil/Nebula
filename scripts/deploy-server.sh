#!/bin/zsh
# Builds Nebula on macmini-server and runs it behind Cloudflare Tunnel: nebula -> https://nebula.kutluhangil.dev.
# Lint and typecheck run here first; the image is built on the server (amd64). No host ports are opened.
# Secrets live in deploy/.env (NASA_API_KEY, optional OPENAI_API_KEY) and deploy/tunnel.env, both git-ignored.
set -euo pipefail

repo=${0:A:h:h}
[[ -f $repo/deploy/.env ]] || { echo "deploy/.env missing (see .env.example)" >&2; exit 1; }
[[ -f $repo/deploy/tunnel.env ]] || { echo "deploy/tunnel.env missing (sunucu-yayin skill, step 2)" >&2; exit 1; }

cd "$repo"
npm run lint
npm run typecheck

ssh kutluhan@macmini-server 'mkdir -p /srv/data/apps/nebula/cache'
echo "→ macmini-server: building nebula:latest and starting the stack"
docker --context macmini compose -f "$repo/deploy/compose.yaml" up -d --build

for i in {1..30}; do
  if curl -fsS --max-time 8 https://nebula.kutluhangil.dev/ >/dev/null 2>&1; then
    echo "live: https://nebula.kutluhangil.dev"
    exit 0
  fi
  sleep 3
done
echo "health check failed; logs: docker --context macmini logs nebula-nebula-1 | tail" >&2
exit 1
