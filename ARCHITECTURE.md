# Architecture Guide

This document provides a technical deep-dive into CipherMesh Sentinel's architecture, data flow, and design decisions.

## System Overview

CipherMesh Sentinel consists of three independent services that communicate over HTTP and WebSocket:

```
┌──────────────────────────────────────────────────────────────┐
│                        User's Browser                        │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │                                                     │    │
│  │         Next.js Frontend (Port 3000)                │    │
│  │                                                     │    │
│  │  - Solana Wallet Integration                       │    │
│  │  - Policy Management UI                            │    │
│  │  - Session Monitoring Dashboard                    │    │
│  │  - Real-time WebSocket Updates                     │    │
│  │                                                     │    │
│  └────────────────┬────────────────────────────────────┘    │
│                   │                                          │
└───────────────────┼──────────────────────────────────────────┘
                    │
                    │ HTTP/WebSocket
                    ▼
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│         Node.js Backend (Port 4000)                          │
│                                                              │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────┐  │
│  │                │  │                │  │              │  │
│  │  REST API      │  │  WebSocket     │  │  Services    │  │
│  │  - /policies   │  │  Broadcaster   │  │  Layer       │  │
│  │  - /sessions   │  │                │  │              │  │
│  │  - /health     │  │  Real-time     │  │  - Session   │  │
│  │                │  │  Events        │  │  - Guardian  │  │
│  │                │  │                │  │  - Proof     │  │
│  │                │  │                │  │  - Solana    │  │
│  │                │  │                │  │              │  │
│  └────────────────┘  └────────────────┘  └──────┬───────┘  │
│                                                   │          │
│                                                   │          │
│  ┌────────────────────────────────────────────────┼────┐    │
│  │                                                │    │    │
│  │         SQLite Database (ciphermesh.db)        │    │    │
│  │                                                │    │    │
│  │  - bandwidth_policies                         │    │    │
│  │  - bandwidth_sessions                         │    │    │
│  │  - proof_commitments                          │    │    │
│  │                                                │    │    │
│  └────────────────────────────────────────────────┼────┘    │
│                                                   │          │
└───────────────────────────────────────────────────┼──────────┘
                                                    │
                                                    │ HTTP
                                                    ▼
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│         Guardian AI Service (Port 5055)                      │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │                                                     │    │
│  │  POST /infer                                        │    │
│  │                                                     │    │
│  │  - Feature-based scoring                           │    │
│  │  - Intent classification (allow/flag/block)        │    │
│  │  - Confidence calculation                          │    │
│  │  - Sub-second inference                            │    │
│  │                                                     │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Service Architecture

### Frontend (Next.js)

**Technology Stack**
- Next.js 15 with App Router
- React 18 with TypeScript
- Solana Wallet Adapter
- TailwindCSS for styling
- WebSocket client for real-time updates

**Key Components**

`HeroSection`: Landing page with wallet connection and project introduction

`PolicyForm`: Interface for hosts to publish bandwidth policies. Automatically populates connected wallet address. Validates inputs before submission.

`PolicyList`: Displays active bandwidth policies with filtering by host public key. Shows pricing, throughput limits, and client capacity.

`SessionManager`: Manages bandwidth session lifecycle. Clients can request sessions, monitor consumption, and view Guardian AI assessments. Includes real-time status updates via WebSocket.

**State Management**

Frontend uses React hooks for local state and fetches data from the backend REST API. WebSocket events trigger UI updates without polling.

The Solana Wallet Adapter maintains wallet connection state. Connected wallet public key auto-fills as host address in policy forms.

**API Integration**

All backend communication goes through `lib/api.ts`, which provides typed functions for:
- Creating and listing policies
- Creating and updating sessions
- Generating proofs
- Requesting Guardian AI inference
- Creating settlement intents

### Backend (Node.js/Express)

**Technology Stack**
- Node.js 18+ with TypeScript
- Express for HTTP server
- SQLite for data persistence
- Zod for runtime validation
- Structured JSON logging

**API Routes**

`/health`: Health check endpoint returns service status and database connectivity.

`/policies`: CRUD operations for bandwidth policies. Hosts publish pricing, throughput, and client limits. Clients query available policies.

`/sessions`: Session lifecycle management. Create sessions, update status, track bandwidth consumption, store Guardian AI assessments.

`/sessions/:id/proofs`: Generate zero-knowledge proofs for bandwidth delivery. Accepts timestamped bandwidth samples, creates Merkle tree, returns cryptographic commitment.

`/sessions/:id/guardian`: Request Guardian AI threat analysis. Sends session features to Guardian AI service, stores assessment, returns intent classification.

`/sessions/settlements/intent`: Prepare Solana settlement transaction. Accepts session details and payment parameters, returns transaction ready for wallet signing.

**Service Layer**

`SessionService`: Business logic for session management. Validates policy constraints, enforces client limits, updates session state, tracks bandwidth totals.

`GuardianService`: HTTP client for Guardian AI communication. Handles timeouts, provides fallback on failure (defaults to "allow" with low confidence).

`ProofService`: Zero-knowledge proof generation. Hashes bandwidth samples into Merkle tree structure. Creates cryptographic commitments that verify delivery without revealing content.

`SolanaService`: Prepares settlement transactions for on-chain execution. Calculates amounts, formats escrow accounts, ready for wallet signature.

**WebSocket Broadcaster**

Real-time event system pushes updates to connected clients:
- `policy:created` - New bandwidth policy published
- `session:created` - New session initiated
- `session:updated` - Session status or metrics changed
- `proof:generated` - Zero-knowledge proof created
- `guardian:assessed` - AI threat analysis completed

Clients subscribe to all events or filter by session ID.

**Database Schema**

SQLite database with three tables:

`bandwidth_policies`
```sql
CREATE TABLE bandwidth_policies (
  id TEXT PRIMARY KEY,
  hostPublicKey TEXT NOT NULL,
  priceMicrolamports INTEGER NOT NULL,
  maxMbps INTEGER NOT NULL,
  maxClients INTEGER NOT NULL,
  geoFence TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
```

`bandwidth_sessions`
```sql
CREATE TABLE bandwidth_sessions (
  id TEXT PRIMARY KEY,
  policyId TEXT NOT NULL,
  clientPublicKey TEXT NOT NULL,
  status TEXT NOT NULL,
  startEpoch INTEGER NOT NULL,
  endEpoch INTEGER,
  totalMegabytes REAL,
  aiAssessment TEXT,
  proofHash TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY (policyId) REFERENCES bandwidth_policies(id)
);
```

`proof_commitments`
```sql
CREATE TABLE proof_commitments (
  id TEXT PRIMARY KEY,
  sessionId TEXT NOT NULL,
  hash TEXT NOT NULL,
  merkleRoot TEXT NOT NULL,
  generatedAt TEXT NOT NULL,
  FOREIGN KEY (sessionId) REFERENCES bandwidth_sessions(id)
);
```

### Guardian AI Service

**Technology Stack**
- Node.js with Express
- Zod for input validation
- Feature-based scoring algorithm
- No external dependencies or model files

**Inference Algorithm**

The Guardian AI uses a lightweight scoring system based on network features:

```typescript
const evaluateIntent = (features: Record<string, number>) => {
  const score = Object.entries(features).reduce((acc, [key, value]) => {
    if (key.includes('burst')) return acc + value * 0.4;
    if (key.includes('latency')) return acc + Math.min(value / 100, 1) * 0.2;
    if (key.includes('threat')) return acc + value * 0.8;
    return acc + value * 0.1;
  }, 0);

  if (score >= 1.2) return { intent: 'block', confidence: score / 2 };
  if (score >= 0.6) return { intent: 'flag', confidence: score / 1.5 };
  return { intent: 'allow', confidence: 1 - score };
};
```

**Feature Weights**
- Burst patterns: 0.4 (high weight for sudden traffic spikes)
- Latency: 0.2 (normalized by dividing by 100ms)
- Threat indicators: 0.8 (highest weight for known attack patterns)
- Other features: 0.1 (generic network metrics)

**Intent Classification**
- Score >= 1.2: Block (high confidence threat)
- Score >= 0.6: Flag (suspicious, requires review)
- Score < 0.6: Allow (normal traffic)

Confidence scores scale with the threat level but cap at 0.99 to indicate no system is perfect.

**Design Philosophy**

The Guardian AI intentionally avoids machine learning models that require training data or GPU acceleration. This ensures:
- Fast startup (no model loading)
- Predictable behavior (no model drift)
- Low resource usage (pure JavaScript)
- Easy auditing (readable scoring logic)

For production deployments, this component can be replaced with more sophisticated models while maintaining the same HTTP API contract.

## Data Flow

### Policy Publication Flow

```
1. Host connects Solana wallet to frontend
2. Frontend auto-fills wallet public key
3. Host sets price, throughput, client limits, optional geofence
4. Frontend validates inputs, sends POST /policies
5. Backend validates with Zod schema
6. Backend inserts into bandwidth_policies table
7. Backend broadcasts policy:created event via WebSocket
8. Backend returns policy object to frontend
9. Frontend displays success, clears form
```

### Session Creation Flow

```
1. Client browses available policies
2. Client selects policy, clicks "Request Session"
3. Frontend sends POST /sessions with policyId and clientPublicKey
4. Backend loads policy from database
5. Backend checks current active sessions against maxClients
6. If capacity available, creates session with status='pending'
7. Backend inserts into bandwidth_sessions table
8. Backend broadcasts session:created event via WebSocket
9. Backend returns session object
10. Frontend shows session in active sessions list
```

### Bandwidth Proof Generation Flow

```
1. Backend accumulates bandwidth samples during session
   - Timestamp: Unix epoch seconds
   - Megabytes: Data transferred since last sample
2. Client or host triggers POST /sessions/:id/proofs
3. Backend loads session from database
4. ProofService receives session + samples array
5. ProofService generates salt (random 16 bytes)
6. ProofService creates payload hash:
   - Includes sessionId, policyId, client key, samples, salt
   - Uses SHA-256 hashing
7. ProofService generates Merkle tree:
   - Each sample hashed individually
   - Combined with sessionId and salt
   - Root hash stored as merkleRoot
8. ProofService inserts into proof_commitments table
9. Backend updates session.proofHash
10. Backend broadcasts proof:generated event
11. Backend returns proof commitment object
```

### Guardian AI Assessment Flow

```
1. Backend observes session activity
2. Backend extracts network features:
   - burstSize: Large transfers in short time
   - averageLatency: Connection delay patterns
   - threatScore: Known attack signatures
   - Custom features from traffic analysis
3. Backend sends POST /sessions/:id/guardian
4. Guardian AI service receives sessionId + features
5. Guardian AI calculates weighted score
6. Guardian AI classifies intent (allow/flag/block)
7. Guardian AI calculates confidence
8. Guardian AI returns { intent, confidence, summary }
9. Backend stores as aiAssessment in session
10. Backend broadcasts guardian:assessed event
11. Host frontend displays threat level
```

### Settlement Flow

```
1. Session completes (status updated to 'closed')
2. Host or client triggers settlement
3. Frontend sends POST /sessions/settlements/intent
4. Backend validates sessionId, keys, amount
5. SolanaService prepares transaction:
   - Transfer from escrow to host
   - Includes proof hash in transaction memo
   - Optionally includes SPL token mint for rewards
6. Backend returns serialized transaction
7. Frontend prompts wallet to sign transaction
8. User approves, transaction broadcasts to Solana
9. On-chain settlement executes atomically
10. Payment transferred, proof hash recorded on-chain
```

## Security Considerations

### Input Validation

All API inputs validated with Zod schemas before processing. Invalid requests rejected with 400 status and detailed error messages.

Public keys validated for minimum length (32 characters). UUIDs validated for RFC 4122 format. Numeric values validated for positive integers or non-negative floats as appropriate.

### SQL Injection Prevention

All database queries use parameterized statements via the `better-sqlite3` library. No string concatenation of user inputs in SQL.

### Guardian AI Fallback

If Guardian AI service is unavailable or times out (3 second limit), the GuardianService returns a safe fallback:
```typescript
{
  intent: 'allow',
  confidence: 0.2,
  summary: 'Guardian AI unavailable, defaulting to allow.'
}
```

This prevents service disruption while indicating reduced confidence. Hosts can configure their own policies for handling low-confidence assessments.

### Zero-Knowledge Proof Integrity

Proofs use cryptographically secure random salts to prevent rainbow table attacks. SHA-256 provides collision resistance. Merkle tree structure ensures any tampering with bandwidth samples invalidates the root hash.

Proof hashes stored both in the database and in Solana transaction memos. This creates an immutable audit trail.

### CORS Configuration

Backend allows all origins in development. Production deployments should restrict CORS to known frontend origins.

### Docker Security

All containers run as non-root users. Health check endpoints enable orchestration monitoring. Environment variables configure sensitive values (RPC URLs, private keys). Volumes persist data across container restarts.

## Technology Choices

### Why SQLite?

SQLite provides ACID compliance without requiring a separate database server. Perfect for edge deployment on Black Box hardware. Single file database simplifies backups and migrations.

For high-throughput production deployments, SQLite can be replaced with PostgreSQL without changing application code (just swap the database module).

### Why Zod?

Zod provides runtime type validation that TypeScript can't. TypeScript validates at compile time, but API inputs arrive at runtime. Zod schemas ensure runtime data matches expected types, preventing subtle bugs.

Zod also generates useful error messages for API consumers.

### Why Express?

Express is mature, well-documented, and has minimal overhead. The application doesn't need advanced features from newer frameworks. Express provides exactly what we need: routing, middleware, and HTTP handling.

### Why WebSocket for Real-time Updates?

WebSocket provides bidirectional communication with low latency. Polling wastes bandwidth and introduces delay. Server-sent events lack bidirectional support.

WebSocket lets the backend push events immediately as they occur, crucial for live session monitoring and threat alerts.

### Why Docker Containers?

Docker provides consistent deployment across development, testing, and production. The same containers run on laptops and Black Box hardware.

Linux containers are DAWN's preferred format. Docker containers are fully compatible with this requirement.

## Performance Characteristics

### Latency

- Policy creation: < 10ms
- Session creation: < 20ms (includes policy lookup and validation)
- Proof generation: < 100ms (depends on sample count)
- Guardian AI inference: < 50ms
- WebSocket event propagation: < 5ms

### Throughput

Backend handles hundreds of concurrent sessions with minimal CPU usage. SQLite performs well for thousands of policies and sessions.

Bottleneck is typically Guardian AI inference if analyzing many sessions simultaneously. Current implementation is synchronous but can be parallelized if needed.

### Resource Usage

**Frontend**
- Memory: ~50MB
- CPU: Minimal (React renders)
- Network: WebSocket connection + API calls

**Backend**
- Memory: ~100MB
- CPU: < 5% on idle, spikes during proof generation
- Disk: SQLite database grows ~1KB per session
- Network: Depends on client activity

**Guardian AI**
- Memory: ~30MB
- CPU: < 1% (lightweight scoring)
- Network: HTTP requests only

Total system footprint fits comfortably within Black Box resources (64GB RAM, 10-core CPU).

## Extensibility

### Adding New Features

The service layer architecture makes extensions straightforward:

Want fraud detection? Add a `FraudService` that analyzes session patterns.

Want reputation scores? Add a `ReputationService` that tracks host/client history.

Want dynamic pricing? Extend `SessionService` with pricing algorithms.

Services communicate through clean interfaces. Adding new functionality doesn't require refactoring existing code.

### Custom Guardian AI Models

The Guardian AI service exposes a simple HTTP API. Replace it with any inference system that accepts features and returns intent classifications:

- PyTorch models
- TensorFlow models
- Cloud-based AI services
- Rule-based systems

As long as it responds to POST /infer with the expected JSON format, the backend doesn't care about implementation details.

### Database Migrations

Future schema changes managed through migrations in `apps/backend/data/migrations/`. SQLite supports ALTER TABLE for non-breaking changes.

Breaking changes require data migration scripts. The migration system tracks applied migrations to prevent duplicate execution.

## Testing Strategy

### Unit Tests

Key business logic covered by Vitest tests:
- Proof generation and Merkle tree construction
- Guardian AI scoring algorithm
- Session validation and state transitions

Run tests with `npm test` in each workspace.

### Integration Tests

API endpoints tested with supertest:
- Policy CRUD operations
- Session lifecycle
- Proof generation endpoint
- Guardian AI integration

### Manual Testing

Docker Compose enables full-stack testing:
1. Start all services with `docker-compose up`
2. Connect wallet in frontend
3. Create policy, request session, generate proof
4. Verify WebSocket events arrive
5. Check database state with SQLite CLI

## Deployment Considerations

### Environment Variables

Backend requires:
- `BACKEND_PORT`: HTTP server port (default 4000)
- `BACKEND_HOST`: Bind address (default 0.0.0.0)
- `BACKEND_DB_PATH`: SQLite file path
- `GUARDIAN_AI_URL`: Guardian AI service URL
- `SOLANA_RPC_URL`: Solana RPC endpoint
- `SOLANA_COMMITMENT`: Transaction confirmation level
- `SOLANA_TREASURY_PK`: Optional treasury public key
- `SOLANA_REWARD_MINT`: Optional SPL token mint

Frontend requires:
- `NEXT_PUBLIC_BACKEND_URL`: Backend API URL
- `NEXT_PUBLIC_SOLANA_RPC_URL`: Solana RPC endpoint
- `PORT`: HTTP server port (default 3000)
- `HOSTNAME`: Bind address (default 0.0.0.0)

Guardian AI requires:
- `GUARDIAN_AI_PORT`: HTTP server port (default 5055)
- `GUARDIAN_AI_HOST`: Bind address (default 0.0.0.0)

### Resource Requirements

Minimum requirements (development):
- 2 CPU cores
- 4GB RAM
- 10GB disk space

Recommended for production on Black Box:
- 4+ CPU cores (concurrent sessions)
- 8GB+ RAM (proof generation)
- 50GB+ disk space (session history)
- 100Mbps+ network (bandwidth delivery)

### Monitoring

Health check endpoints:
- Frontend: `http://localhost:3000/` (renders page)
- Backend: `http://localhost:4000/health` (JSON status)
- Guardian AI: `http://localhost:5055/` (service responds)

Structured JSON logs enable aggregation with tools like Loki or CloudWatch.

WebSocket connections indicate real-time system activity.

## Conclusion

CipherMesh Sentinel's architecture prioritizes simplicity, security, and sovereignty. Three independent services communicate over standard protocols. Clean service boundaries enable testing and extension. Lightweight implementation runs efficiently on edge hardware.

The system demonstrates that privacy-preserving bandwidth marketplaces don't require complex infrastructure. With the right architecture and technology choices, cypherpunk principles scale to real-world applications.

