# Project Concept: DAWN CipherMesh Sentinel

## Vision

DAWN CipherMesh Sentinel is a cypherpunk-ready decentralized application that transforms every DAWN Black Box into a sovereign bandwidth defense and intelligence node. It combines three pillars:

1. **Privacy-Preserving Bandwidth Marketplace** – Peer households can buy and sell encrypted micro-slices of bandwidth through a Solana-based marketplace. Session metadata is sealed inside zero-knowledge commitments generated locally on the Black Box.
2. **On-Device Guardian AI** – The Black Box’s GPU runs a fine-tuned small language model that classifies traffic intent, detects anomalies, and generates policy recommendations without leaking raw packets off-device.
3. **Community Mesh Reputation** – Encrypted proofs-of-uptime are aggregated into an on-chain reputation score that unlocks staking rewards for community-first operators.

The result: a household-controlled gateway that monetizes spare connectivity while keeping network intelligence sovereign, aligning with DAWN’s Praise the Sun lore of self-reliant infrastructure.

## Why It Belongs on Every Black Box

- **Hardware Synergy**: The router-grade NICs deliver deterministic bandwidth shaping, while the GPU accelerates both zkSNARK proof generation and on-device AI inference. 64GB RAM and NVMe storage power local databases and model weights.
- **Cypherpunk Ethos**: All sensitive telemetry stays on-device. Only hashed commitments and signed intents leave the Black Box.
- **Revenue + Resilience**: Households earn Dawn reward points + Solana tokens by selling encrypted bandwidth slices and proving reliability. Communities gain a neighborhood-scale mesh fallback when centralized ISPs fail.
- **Pluggable DePIN**: The node integrates with existing DAWN incentives while remaining open to other DePIN protocols (Helium, Arcium, Inference, etc.).

## Core User Journeys

1. **Mesh Host**
   - Registers Black Box with CipherMesh Hub.
   - Configures bandwidth allocation policies (price, capacity, geofence).
   - Generates zkProof commitments for each epoch and posts to Solana via wallet signature.
   - Earns Solana SPL token rewards streamed to host wallet.

2. **Mesh Client**
   - Discovers nearby hosts through the decentralized registry.
   - Requests encrypted bandwidth lease backed by a privacy deposit.
   - Routes traffic through encrypted tunnel anchored on host’s Black Box.

3. **Sentinel Admin**
   - Uses local dashboard to monitor AI detections, adjust policies, and export anonymized community insights.
   - Opts into sharing aggregated proofs with DAWN core to boost neighborhood coverage scores.

## Workstreams

1. **Backend Service (Rust or TypeScript)**
   - Secure gRPC/WebSocket APIs for session management.
   - Proof generation module combining Poseidon hashing + Groth16 circuits (future), stubbed for MVP with integrity hashes.
   - Integration with Solana web3.js for transaction orchestration.
   - SQLite/Prisma datastore for local state persistence.

2. **Frontend Command Center (Next.js)**
   - Multi-wallet support (Phantom, Solflare, Backpack) via Solana Wallet Adapter.
   - Real-time dashboards for mesh status, AI alerts, revenue streams.
   - Privacy policy editor with YAML/JSON schema.

3. **Guardian AI Pipeline**
   - Hook for loading GGUF model (e.g., Mistral-7B-instruct) via `llama.cpp`/`llama-cpp-python`.
   - Inference microservice accepts sanitized flow summaries and returns policy decisions.
   - Reinforcement loop: flagged events request on-chain arbitration if necessary.

4. **Containerization + Deployment**
   - Docker Compose orchestrating backend, frontend, AI inference runtime, and reverse proxy.
   - Systemd service templates for Linux container mode on Black Box.
   - Observability via OpenTelemetry exporter (optional) pointing to user-owned collector.

5. **Documentation & Storytelling**
   - README with setup instructions and DAWN alignment.
   - Lore integration referencing Praise the Sun narrative (self-sovereign dawn).
   - Hackathon submission materials.

## Immediate MVP Scope

- Encrypted bandwidth lease registry stored locally with hashed commitments.
- REST API + WebSocket updates for session lifecycle.
- Node orchestrator that triggers placeholder ZK proof jobs (fake yet structured).
- Solana devnet transaction builder to escrow and settle payments (mock keypair for demo).
- Frontend dashboard for host operators with wallet connect + lease controls.
- Docker Compose for single-node deployment on Black Box.
- Documentation articulating Black Box fit and future roadmap.

## Future Enhancements

- Replace placeholder proofs with actual SnarkJS circuits.
- Integrate DPDK hooks for direct NIC traffic shaping.
- Launch community staking pools for collective uptime insurance.
- Offer optional settlement bridges to Helium/DataCap programs.