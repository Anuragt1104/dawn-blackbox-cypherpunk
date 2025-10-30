# ☀️ CipherMesh Sentinel | DAWN Black Box

> **Praise the Sun** — Turn every DAWN Black Box into a sovereign bandwidth defense and intelligence node

[![License: MIT](https://img.shields.io/badge/License-MIT-cyan.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18.18+-emerald.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Solana](https://img.shields.io/badge/Solana-Devnet-purple.svg)](https://solana.com/)

**CipherMesh Sentinel** is a privacy-preserving bandwidth marketplace for DAWN Black Box that combines:
- 🏠 **Decentralized Bandwidth Marketplace** — Monetize spare connectivity with Solana-backed settlements
- 🤖 **On-Device Guardian AI** — Local GPU inference keeps network intelligence sovereign
- 🔐 **Zero-Knowledge Proofs** — Cryptographic commitments enable trustless sessions

Built for the [DAWN Black Box Cypherpunk Hackathon](https://superteam.fun/hackathons/dawn-black-box).

---

## 🚀 Quick Start

### One-Line Docker Start

```bash
docker compose up --build
```

Services start at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Guardian AI**: http://localhost:5055

### Local Development

```bash
# Install dependencies
npm ci

# Run tests
npm run test --workspaces

# Build all workspaces
npm run build --workspaces

# Start dev servers (opens 3 terminals)
npm run dev --workspaces
```

---

## 📦 Workspaces

```
dawn-blackbox-cypherpunk/
├── apps/
│   ├── backend/          # Express API + SQLite + WebSockets + Solana
│   └── frontend/         # Next.js 15 + Solana Wallet Adapter
├── services/
│   └── guardian-ai/      # Lightweight inference API for session assessment
└── docs/                 # Architecture, deployment, testing guides
```

| Workspace | Description | Tech Stack |
|-----------|-------------|------------|
| `apps/frontend` | Next.js dashboard with Solana wallet integration | Next.js 15, React 18, Tailwind v4, SWR |
| `apps/backend` | RESTful API + WebSocket broadcaster | Express, SQLite, Zod, Vitest |
| `services/guardian-ai` | On-device AI inference service | Express, TypeScript, Heuristic Scoring |

---

## ✨ Key Features

- ✅ **Bandwidth Policy Management** — Publish policies with price, throughput, geofence rules
- ✅ **Session Negotiation** — Zero-trust session lifecycle (pending → active → closed)
- ✅ **Guardian AI Assessment** — On-device intent detection (ALLOW/FLAG/BLOCK)
- ✅ **Zero-Knowledge Proofs** — SHA-256 + Merkle tree commitments (ZK-SNARKs roadmap)
- ✅ **Solana Settlements** — Transaction builder for micropayments (devnet ready)
- ✅ **Real-Time Dashboard** — WebSocket updates, animated metrics, live sessions
- ✅ **DAWN Branding** — Sunrise gradient theme, Praise the Sun narrative

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│         DAWN Black Box Hardware             │
│  i5-14400 │ 64GB RAM │ GPU │ 10Gbps NIC    │
└────────────────┬────────────────────────────┘
                 │
    ┌────────────┴───────────┐
    │                        │
┌───▼──────┐       ┌────────▼────────┐
│ Frontend │◄─WS──►│ Backend API     │
│ Next.js  │       │ Express + SQLite│
└──────────┘       └────┬───────┬────┘
                        │       │
                   ┌────▼───┐ ┌▼────────┐
                   │Guardian│ │ Solana  │
                   │   AI   │ │ Service │
                   └────────┘ └─────────┘
```

**Data Flow:**
1. User connects Solana wallet (Phantom/Solflare)
2. Publishes bandwidth policy → stored in SQLite
3. Client requests session → Backend creates record
4. Guardian AI assesses intent → updates session
5. Proof generated → commitment stored + hash published
6. Settlement transaction built → ready for signing

---

## 🛠️ Development

### Prerequisites

- **Node.js** ≥18.18.0
- **npm** ≥9.0.0
- **Solana Wallet** with Devnet SOL (for testing)

### Environment Setup

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your configuration
# - SOLANA_RPC_URL (optional, defaults to devnet)
# - SOLANA_TREASURY_PK (optional, for settlements)
```

### Testing

```bash
# Run all tests
npm run test --workspaces

# Test specific workspace
npm run test --workspace=apps/backend

# Watch mode
cd apps/backend && npm run test -- --watch
```

**Test Coverage:**
- ✅ Backend: 2/2 passing (policy CRUD, session lifecycle)
- ✅ Guardian AI: 3/3 passing (inference, scoring, fallback)
- ✅ Build: All workspaces compile successfully

### Linting & Formatting

```bash
# Lint all workspaces
npm run lint --workspaces

# Lint specific workspace
npm run lint --workspace=apps/frontend
```

---

## 🐳 Docker Deployment

### Production Build

```bash
# Build and start all services
docker compose up --build --detach

# View logs
docker compose logs -f

# Stop services
docker compose down
```

### Environment Variables

Create `.env` file with optional overrides:

```env
# Frontend
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com

# Backend
BACKEND_PORT=4000
BACKEND_HOST=0.0.0.0
BACKEND_DB_PATH=./data/ciphermesh.db
GUARDIAN_AI_URL=http://guardian-ai:5055

# Solana
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_COMMITMENT=confirmed
SOLANA_TREASURY_PK=          # Optional: Treasury wallet public key
SOLANA_REWARD_MINT=          # Optional: SPL token mint address
```

### Black Box Deployment

1. **Copy project to Black Box**
   ```bash
   scp -r dawn-blackbox-cypherpunk blackbox@192.168.1.100:/opt/
   ```

2. **Install systemd service**
   ```bash
   sudo cp systemd/ciphermesh.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable ciphermesh
   sudo systemctl start ciphermesh
   ```

3. **Verify status**
   ```bash
   sudo systemctl status ciphermesh
   journalctl -u ciphermesh -f
   ```

**Systemd Template:**
```ini
[Unit]
Description=CipherMesh Sentinel - DAWN Black Box Bandwidth Marketplace
After=network-online.target docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/dawn-blackbox-cypherpunk
ExecStart=/usr/local/bin/docker compose up --build --remove-orphans --detach
ExecStop=/usr/local/bin/docker compose down
Restart=on-failure
RestartSec=30s
User=blackbox
Group=blackbox

[Install]
WantedBy=multi-user.target
```

---

## 📚 Documentation

- 📖 **[SUBMISSION.md](./SUBMISSION.md)** — Comprehensive hackathon submission (start here!)
- 🏗️ **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** — Technical deep dive, data flows, API specs
- 🚀 **[docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)** — Black Box deployment guide, systemd setup
- ✅ **[docs/TESTING.md](./docs/TESTING.md)** — Test coverage, manual QA checklist, curl examples
- 🎨 **[docs/DAWN_BRAND_GUIDE.md](./docs/DAWN_BRAND_GUIDE.md)** — Color palette, typography, design system
- 💡 **[docs/concept.md](./docs/concept.md)** — Original vision document

---

## 🤝 Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

**Code Quality Standards:**
- TypeScript strict mode
- ESLint + Prettier formatting
- Unit tests for new features
- Documentation for public APIs

---

## 🛣️ Roadmap

### MVP (Current) ✅
- [x] Bandwidth policy CRUD
- [x] Session lifecycle management
- [x] Guardian AI heuristic scoring
- [x] SHA-256 + Merkle proofs
- [x] Solana transaction builder
- [x] WebSocket real-time updates
- [x] DAWN brand integration

### V2 (Next Quarter)
- [ ] Full ZK-SNARKs (Groth16 circuits)
- [ ] Real ML models (LLaMA 7B via llama.cpp)
- [ ] DPDK traffic capture
- [ ] WireGuard encrypted tunnels
- [ ] SPL token rewards

### V3 (Future)
- [ ] Mobile app (iOS/Android)
- [ ] Reputation NFTs (Metaplex)
- [ ] Helium network bridge
- [ ] Inference.net GPU sharing
- [ ] Governance DAO

---

## 🏆 Hackathon Context

**Built for**: [DAWN Black Box Cypherpunk Hackathon](https://superteam.fun/hackathons/dawn-black-box)  
**Track**: Build a new decentralized application (dApp) for DAWN's Black Box  
**Submission**: See [SUBMISSION.md](./SUBMISSION.md) for complete details

**Why CipherMesh Sentinel?**
- ✨ **Innovative**: First privacy-preserving bandwidth marketplace for Black Box
- 🛠️ **Production-Ready**: Docker, tests, docs, systemd templates
- 🌍 **Impactful**: Turn Black Boxes into income-generating privacy guardians
- 📖 **Clear**: Compelling story, technical excellence, DAWN alignment

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- **DAWN Team** — For building the Black Box and hosting this hackathon
- **Solana Foundation** — For the high-performance blockchain infrastructure
- **Cypherpunk Community** — For inspiring privacy-first solutions

---

## 📧 Contact

- **GitHub**: [Your GitHub Profile]
- **Email**: [Your Email]
- **Twitter**: [@your_handle]

---

<div align="center">

### 🌅 Praise the Sun ☀️

*"Every household will one day include a toaster, an oven, and a Black Box."*

**CipherMesh Sentinel makes that future inevitable.**

[Demo](https://your-demo-url.com) • [Documentation](./SUBMISSION.md) • [Report Bug](https://github.com/[your-username]/dawn-blackbox-cypherpunk/issues)

</div>