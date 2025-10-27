# CipherMesh Sentinel (DAWN Black Box Cypherpunk)

Production-grade monorepo demonstrating on-device privacy guardrails and decentralized bandwidth settlements for DAWN Black Box.

## Workspaces
- apps/backend — Express API + SQLite + WebSockets + Solana intents
- apps/frontend — Next.js app with Solana wallet integration
- services/guardian-ai — lightweight inference API for policy assessments

## Quickstart (local)
1) Copy envs
```
cp .env.example .env
```
2) Install and validate
```
npm ci
npm run lint --workspaces
npm run test --workspaces
npm run build --workspaces
```
3) Run services
```
npm run dev --workspaces
```

Frontend at http://localhost:3000, Backend at http://localhost:4000, Guardian AI at http://localhost:5055

## Docker Compose
```
docker compose up --build
```

Environment overrides (optional):
- NEXT_PUBLIC_BACKEND_URL, NEXT_PUBLIC_SOLANA_RPC_URL
- BACKEND_* (port, db path), GUARDIAN_AI_URL, SOLANA_*

## Deployment (DAWN Black Box)
- Build/push images, or use Compose on-device
- Persist backend DB by mounting `backend-data` volume
- Example systemd (compose):
```
[Unit]
Description=CipherMesh Sentinel
After=network-online.target

[Service]
WorkingDirectory=/opt/ciphermesh
ExecStart=/usr/local/bin/docker compose up --build --remove-orphans
ExecStop=/usr/local/bin/docker compose down
Restart=always
TimeoutStopSec=30

[Install]
WantedBy=multi-user.target
```

## Scripts
- Lint: `npm run lint --workspaces`
- Tests: `npm run test --workspaces`
- Build: `npm run build --workspaces`

## Notes
- Next.js uses standalone output for small runtime image
- Backend DB path defaults to `./data/ciphermesh.db` inside container
- Guardian AI returns simple allow/flag/block with confidence for demo purposes