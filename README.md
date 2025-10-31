# CipherMesh Sentinel

**Privacy-preserving bandwidth marketplace for DAWN Black Box**

CipherMesh Sentinel transforms every DAWN Black Box into a sovereign bandwidth node. It lets you monetize spare connectivity while keeping network intelligence local and private. Think of it as turning your Black Box into a personal ISP that earns you money without compromising your privacy.

## What It Does

This application creates a decentralized marketplace where Black Box owners can sell their spare bandwidth to others. But unlike traditional bandwidth sharing, everything stays cypherpunk:

- **Guardian AI runs locally** on your Black Box, analyzing network patterns without sending data anywhere
- **Zero-knowledge proofs** verify bandwidth delivery without exposing usage details
- **Solana settlement** handles payments transparently on-chain
- **No central authority** controls pricing, policies, or your data

You set your own prices, bandwidth limits, and geographic restrictions. Clients connect through your node, pay per megabyte, and everyone gets cryptographic proof of the transaction.

## Why Every Black Box Should Run This

The DAWN Black Box has serious hardware: 10-core CPU, 64GB RAM, 10Gbps networking. Most of that sits idle most of the time.

CipherMesh Sentinel puts that idle capacity to work. You earn passive income from unused bandwidth. Your neighbors get decentralized internet access. The network becomes more resilient because there's no single point of failure.

More importantly, you stay sovereign. Your Black Box doesn't become someone else's server. The Guardian AI analyzes traffic patterns locally and flags suspicious behavior before it touches your network. Zero-knowledge proofs mean clients can't dispute valid bandwidth delivery, and you can't fake bandwidth you didn't provide.

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- A Solana wallet (for on-chain settlements)
- DAWN Black Box or any Linux system with Docker support

### Running with Docker

Clone the repository and start all services:

```bash
git clone https://github.com/yourusername/dawn-blackbox-cypherpunk.git
cd dawn-blackbox-cypherpunk

# Start all services
docker-compose up -d

# Check that everything is running
docker-compose ps
```

Access the application:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Guardian AI**: http://localhost:5055

For detailed deployment instructions, see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Key Features

### On-Device Guardian AI
Local threat detection analyzes network patterns in real-time. No external AI service sees your traffic. The Guardian runs on your Black Box hardware and makes decisions locally.

### Zero-Knowledge Bandwidth Proofs
Cryptographic commitments prove bandwidth delivery without revealing what data was transferred. Clients get verifiable proof. Hosts can't fake delivery. Nobody sees the content.

### Decentralized Pricing
You control your bandwidth economics. Set prices in microlamports (millionths of SOL), define throughput limits, restrict by geography. Change terms anytime.

### Solana Settlement
On-chain payment settlement removes trust requirements. Smart contracts escrow client funds and release payment when zero-knowledge proofs verify delivery.

### Real-Time Session Management
WebSocket connections provide live updates on active sessions, bandwidth consumption, and Guardian AI assessments. Both hosts and clients see what's happening.

## Architecture Overview

CipherMesh Sentinel runs as three containerized services:

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│                 │       │                 │       │                 │
│  Next.js        │◄─────►│  Node.js        │◄─────►│  Guardian AI    │
│  Frontend       │       │  Backend        │       │  Service        │
│                 │       │                 │       │                 │
│  Port 3000      │       │  Port 4000      │       │  Port 5055      │
│                 │       │                 │       │                 │
└─────────────────┘       └────────┬────────┘       └─────────────────┘
                                   │
                                   ▼
                          ┌─────────────────┐
                          │                 │
                          │  SQLite         │
                          │  Database       │
                          │                 │
                          └─────────────────┘
```

For technical details, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Repository Structure

```
dawn-blackbox-cypherpunk/
├── apps/
│   ├── frontend/          # Next.js web interface
│   │   ├── src/
│   │   │   ├── app/       # Page layouts and routes
│   │   │   ├── components/# React components
│   │   │   ├── hooks/     # Custom React hooks
│   │   │   └── lib/       # API client and types
│   │   └── Dockerfile
│   │
│   └── backend/           # Node.js API server
│       ├── src/
│       │   ├── routes/    # REST endpoints
│       │   ├── services/  # Business logic
│       │   ├── websocket/ # Real-time events
│       │   └── types/     # TypeScript models
│       └── Dockerfile
│
├── services/
│   └── guardian-ai/       # Local AI threat detection
│       ├── src/
│       └── Dockerfile
│
├── docker-compose.yml     # Orchestrates all services
└── docs/                  # Comprehensive documentation
    ├── ARCHITECTURE.md
    ├── DEPLOYMENT.md
    ├── API.md
    ├── DEVELOPMENT.md
    └── HACKATHON.md
```

## Documentation

- **[Hackathon Submission](docs/HACKATHON.md)** - Addresses DAWN Black Box hackathon judging criteria
- **[Architecture Guide](docs/ARCHITECTURE.md)** - Technical deep-dive into system design
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Step-by-step Docker setup instructions
- **[API Reference](docs/API.md)** - Complete backend API documentation
- **[Development Guide](docs/DEVELOPMENT.md)** - For contributors and developers

## Technology Stack

**Frontend**
- Next.js 15 with React 18
- Solana Wallet Adapter
- TailwindCSS
- TypeScript

**Backend**
- Node.js with Express
- SQLite database
- WebSocket for real-time updates
- Zod for validation

**Guardian AI**
- Lightweight inference service
- Feature-based threat scoring
- Sub-second response times

**Infrastructure**
- Docker containers (Linux Container compatible)
- Docker Compose orchestration
- Works on DAWN Black Box hardware

## Contributing

This project was built for the DAWN Black Box Cypherpunk Hackathon. The codebase is open source and contributions are welcome.

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for local development setup and contribution guidelines.

## License

This project is built for the DAWN ecosystem. Check individual dependencies for their licenses.

## Praise the Sun

Built with conviction that user-owned infrastructure is the future of the internet.

