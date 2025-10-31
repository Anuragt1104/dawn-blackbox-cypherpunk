# Development Guide

This guide helps developers set up a local development environment, understand the codebase structure, and contribute to CipherMesh Sentinel.

## Prerequisites

### Required Software

**Node.js and npm**

Version: Node.js 18.18.0 or higher

Check your version:
```bash
node --version
npm --version
```

Install from https://nodejs.org/ or use a version manager:
```bash
# Using nvm (recommended)
nvm install 18
nvm use 18

# Using asdf
asdf install nodejs 18.18.0
asdf global nodejs 18.18.0
```

**Git**

Any recent version works. Verify:
```bash
git --version
```

### Recommended Tools

**Visual Studio Code**

Recommended extensions:
- ESLint
- Prettier
- TypeScript and JavaScript Language Features
- Docker

**Database Tools**

SQLite browser for inspecting the database:
- DB Browser for SQLite: https://sqlitebrowser.org/
- SQLite CLI: Usually included with most systems

## Repository Setup

### Clone and Install

```bash
# Clone repository
git clone https://github.com/yourusername/dawn-blackbox-cypherpunk.git
cd dawn-blackbox-cypherpunk

# Install all workspace dependencies
npm install
```

This monorepo uses npm workspaces to manage three packages:
- `apps/frontend` - Next.js frontend
- `apps/backend` - Node.js backend
- `services/guardian-ai` - Guardian AI service

The root `npm install` installs dependencies for all workspaces simultaneously.

### Environment Configuration

Create a `.env` file in the root directory:

```bash
# .env for local development

# Solana Configuration
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_COMMITMENT=confirmed
SOLANA_TREASURY_PK=
SOLANA_REWARD_MINT=

# Backend Configuration
BACKEND_PORT=4000
BACKEND_HOST=localhost
BACKEND_DB_PATH=./apps/backend/data/ciphermesh.db
GUARDIAN_AI_URL=http://localhost:5055

# Frontend Configuration
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com

# Guardian AI Configuration
GUARDIAN_AI_PORT=5055
GUARDIAN_AI_HOST=localhost
```

These defaults work for most local development scenarios.

## Development Workflow

### Starting All Services

Run all three services in development mode simultaneously:

```bash
npm run dev
```

This starts:
- Frontend on http://localhost:3000 (hot reload enabled)
- Backend on http://localhost:4000 (watches for changes)
- Guardian AI on http://localhost:5055 (watches for changes)

### Starting Individual Services

For focused development on one service:

**Backend only**
```bash
cd apps/backend
npm run dev
```

**Frontend only**
```bash
cd apps/frontend
npm run dev
```

**Guardian AI only**
```bash
cd services/guardian-ai
npm run dev
```

### Building for Production

Build all services:
```bash
npm run build
```

This compiles TypeScript to JavaScript in `dist/` directories for each service.

Run production builds locally:
```bash
# Backend
cd apps/backend
npm run build
npm start

# Frontend
cd apps/frontend
npm run build
npm start

# Guardian AI
cd services/guardian-ai
npm run build
npm start
```

## Project Structure

### Repository Layout

```
dawn-blackbox-cypherpunk/
├── apps/
│   ├── frontend/               # Next.js application
│   │   ├── src/
│   │   │   ├── app/           # Next.js App Router pages
│   │   │   │   ├── page.tsx   # Home page
│   │   │   │   ├── layout.tsx # Root layout
│   │   │   │   └── globals.css
│   │   │   ├── components/    # React components
│   │   │   │   ├── hero-section.tsx
│   │   │   │   ├── policy-form.tsx
│   │   │   │   ├── policy-list.tsx
│   │   │   │   ├── session-manager.tsx
│   │   │   │   └── providers.tsx
│   │   │   ├── hooks/         # Custom React hooks
│   │   │   │   └── use-realtime-events.ts
│   │   │   └── lib/           # Utilities
│   │   │       ├── api.ts     # Backend API client
│   │   │       ├── types.ts   # TypeScript types
│   │   │       └── env.ts     # Environment validation
│   │   ├── public/            # Static assets
│   │   ├── package.json
│   │   └── next.config.ts
│   │
│   └── backend/               # Express API server
│       ├── src/
│       │   ├── routes/        # API route handlers
│       │   │   ├── health.ts
│       │   │   ├── policies.ts
│       │   │   └── sessions.ts
│       │   ├── services/      # Business logic
│       │   │   ├── guardianService.ts
│       │   │   ├── proofService.ts
│       │   │   ├── sessionService.ts
│       │   │   └── solanaService.ts
│       │   ├── websocket/     # Real-time events
│       │   │   └── broadcaster.ts
│       │   ├── types/         # TypeScript models
│       │   │   └── models.ts
│       │   ├── utils/         # Utilities
│       │   │   └── logger.ts
│       │   ├── app.ts         # Express app setup
│       │   ├── config.ts      # Configuration
│       │   ├── database.ts    # SQLite wrapper
│       │   └── index.ts       # Entry point
│       ├── data/              # SQLite database storage
│       │   └── migrations/    # Schema migrations
│       ├── package.json
│       └── tsconfig.json
│
├── services/
│   └── guardian-ai/           # AI inference service
│       ├── src/
│       │   └── index.ts       # Express server with scoring
│       ├── package.json
│       └── tsconfig.json
│
├── docs/                      # Documentation
│   ├── HACKATHON.md
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── API.md
│   └── DEVELOPMENT.md
│
├── docker-compose.yml         # Container orchestration
├── package.json               # Root workspace config
└── README.md
```

### Key Files Explained

**Frontend**

`src/app/page.tsx`: Main landing page, renders hero and components

`src/components/policy-form.tsx`: Form for hosts to publish bandwidth policies

`src/components/policy-list.tsx`: Displays available policies

`src/components/session-manager.tsx`: Manages session lifecycle, proof generation, Guardian AI requests

`src/hooks/use-realtime-events.ts`: WebSocket connection hook for real-time updates

`src/lib/api.ts`: Type-safe API client functions for backend communication

**Backend**

`src/app.ts`: Express application setup, middleware, route mounting

`src/index.ts`: Server entry point, starts HTTP server and WebSocket broadcaster

`src/database.ts`: SQLite wrapper with CRUD operations for policies, sessions, proofs

`src/routes/policies.ts`: Policy CRUD endpoints

`src/routes/sessions.ts`: Session management, proof generation, Guardian AI integration endpoints

`src/services/proofService.ts`: Zero-knowledge proof generation logic

`src/services/guardianService.ts`: HTTP client for Guardian AI communication

`src/websocket/broadcaster.ts`: WebSocket server for real-time event broadcasting

**Guardian AI**

`src/index.ts`: Complete service - Express server with feature-based scoring algorithm

## Development Practices

### Code Style

**TypeScript**

All services use TypeScript with strict mode enabled. Type everything explicitly.

```typescript
// Good
function createSession(payload: CreateSessionInput): BandwidthSession {
  // implementation
}

// Bad - implicit any
function createSession(payload) {
  // implementation
}
```

**Zod Validation**

Backend routes validate all inputs with Zod schemas:

```typescript
const policySchema = z.object({
  hostPublicKey: z.string().min(32),
  priceMicrolamports: z.number().int().positive(),
  maxMbps: z.number().int().positive(),
  maxClients: z.number().int().positive()
});

app.post('/policies', (req, res) => {
  const payload = policySchema.parse(req.body);
  // payload is now type-safe and validated
});
```

**Structured Logging**

Use the logger utility for consistent log formatting:

```typescript
import { logger } from './utils/logger.js';

logger.info('session.created', { sessionId, clientKey });
logger.warn('guardian.timeout', { sessionId, error });
logger.error('database.failure', { error: err.message });
```

Logs output as JSON for easy parsing by log aggregation tools.

### Testing

**Unit Tests**

Run tests for all workspaces:
```bash
npm test
```

Run tests for specific workspace:
```bash
cd apps/backend
npm test
```

Watch mode for test-driven development:
```bash
npm run test:watch
```

**Writing Tests**

Tests use Vitest. Example test structure:

```typescript
import { describe, it, expect } from 'vitest';
import { evaluateIntent } from './index';

describe('Guardian AI', () => {
  it('should block high threat scores', () => {
    const result = evaluateIntent({
      threatScore: 2.0
    });
    
    expect(result.intent).toBe('block');
    expect(result.confidence).toBeGreaterThan(0.5);
  });
});
```

**Integration Tests**

Backend includes integration tests using supertest:

```typescript
import request from 'supertest';
import { createApp } from './app';

const app = createApp();

it('should create policy', async () => {
  const response = await request(app)
    .post('/policies')
    .send({
      hostPublicKey: 'test123...',
      priceMicrolamports: 5000,
      maxMbps: 100,
      maxClients: 5
    });
    
  expect(response.status).toBe(201);
  expect(response.body.policy).toBeDefined();
});
```

### Linting

Lint all workspaces:
```bash
npm run lint
```

ESLint configuration enforces TypeScript best practices. Fix auto-fixable issues:
```bash
npm run lint -- --fix
```

### Database Inspection

The SQLite database stores all runtime data. Inspect it during development:

**Using DB Browser**
1. Open DB Browser for SQLite
2. Open file: `apps/backend/data/ciphermesh.db`
3. Browse tables: bandwidth_policies, bandwidth_sessions, proof_commitments

**Using SQLite CLI**
```bash
sqlite3 apps/backend/data/ciphermesh.db

# List tables
.tables

# Query policies
SELECT * FROM bandwidth_policies;

# Query sessions
SELECT * FROM bandwidth_sessions;

# Exit
.quit
```

### Debugging

**Backend Debugging**

Add console logs or use Node.js debugger:

```typescript
// Simple logging
console.log('Session payload:', payload);

// Structured logging
logger.debug('session.debug', { payload });
```

Run with Node.js inspector:
```bash
cd apps/backend
node --inspect dist/index.js
```

Then connect Chrome DevTools to `chrome://inspect`.

**Frontend Debugging**

Use React DevTools browser extension for component inspection.

Console log WebSocket events:
```typescript
ws.onmessage = (event) => {
  console.log('WebSocket event:', JSON.parse(event.data));
};
```

Network tab in browser DevTools shows API requests/responses.

## Adding Features

### Adding a New Backend Endpoint

1. **Define route in appropriate router file**

```typescript
// apps/backend/src/routes/sessions.ts
sessionsRouter.post('/:sessionId/cancel', (req, res) => {
  const sessionId = req.params.sessionId;
  // implementation
});
```

2. **Add business logic to service layer**

```typescript
// apps/backend/src/services/sessionService.ts
export class SessionService {
  cancel(sessionId: string) {
    const session = db.getSessionById(sessionId);
    if (!session) return null;
    
    return db.updateSession(sessionId, { status: 'cancelled' });
  }
}
```

3. **Update database module if needed**

```typescript
// apps/backend/src/database.ts
updateSession(id: string, updates: Partial<BandwidthSession>) {
  // implementation
}
```

4. **Add type definitions**

```typescript
// apps/backend/src/types/models.ts
export type SessionStatus = 'pending' | 'active' | 'closed' | 'disputed' | 'cancelled';
```

5. **Write tests**

```typescript
// apps/backend/src/services/sessionService.test.ts
it('should cancel session', () => {
  const cancelled = sessionService.cancel(sessionId);
  expect(cancelled.status).toBe('cancelled');
});
```

### Adding a New Frontend Component

1. **Create component file**

```typescript
// apps/frontend/src/components/session-stats.tsx
'use client';

export const SessionStats = ({ sessionId }: { sessionId: string }) => {
  // implementation
  return (
    <div>
      {/* UI */}
    </div>
  );
};
```

2. **Add API function if needed**

```typescript
// apps/frontend/src/lib/api.ts
export async function getSessionStats(sessionId: string) {
  const response = await fetch(`${API_BASE}/sessions/${sessionId}/stats`);
  if (!response.ok) throw new Error('Failed to fetch stats');
  return response.json();
}
```

3. **Update types**

```typescript
// apps/frontend/src/lib/types.ts
export interface SessionStats {
  totalMegabytes: number;
  duration: number;
  averageSpeed: number;
}
```

4. **Use component in page**

```typescript
// apps/frontend/src/app/page.tsx
import { SessionStats } from '@/components/session-stats';

export default function Page() {
  return (
    <div>
      <SessionStats sessionId={sessionId} />
    </div>
  );
}
```

### Modifying Guardian AI Algorithm

The Guardian AI scoring is intentionally simple for transparency. To modify:

1. **Update scoring weights**

```typescript
// services/guardian-ai/src/index.ts
export const evaluateIntent = (features: Record<string, number>) => {
  const score = Object.entries(features).reduce((acc, [key, value]) => {
    // Adjust these weights
    if (key.includes('burst')) return acc + value * 0.5;  // Increased from 0.4
    if (key.includes('latency')) return acc + Math.min(value / 100, 1) * 0.3;  // Increased
    if (key.includes('threat')) return acc + value * 0.9;  // Increased
    return acc + value * 0.1;
  }, 0);
  
  // Adjust thresholds
  if (score >= 1.0) return { intent: 'block', confidence: score / 2 };
  if (score >= 0.5) return { intent: 'flag', confidence: score / 1.5 };
  return { intent: 'allow', confidence: 1 - score };
};
```

2. **Test changes**

```typescript
// services/guardian-ai/src/index.test.ts
it('should block with new threshold', () => {
  const result = evaluateIntent({ threatScore: 1.0 });
  expect(result.intent).toBe('block');
});
```

3. **Restart service**

```bash
cd services/guardian-ai
npm run dev
```

## Common Tasks

### Reset Database

Delete the database file to start fresh:

```bash
rm apps/backend/data/ciphermesh.db
```

Backend creates a new database on next startup.

### Change Port Numbers

Update `docker-compose.yml` or `.env`:

```yaml
# docker-compose.yml
services:
  backend:
    ports:
      - "4001:4000"  # Map host 4001 to container 4000
```

Or in `.env`:
```bash
BACKEND_PORT=4001
```

### Add New Dependency

Add to specific workspace:

```bash
# Backend dependency
cd apps/backend
npm install package-name

# Frontend dependency
cd apps/frontend
npm install package-name

# Guardian AI dependency
cd services/guardian-ai
npm install package-name
```

Then reinstall from root to update lockfile:
```bash
cd ../..
npm install
```

### View Real-Time Logs

Use structured logging to filter events:

```bash
# All logs
npm run dev

# Filter for specific event types
npm run dev | grep "session.created"
npm run dev | grep "proof.generated"

# Pretty print JSON logs
npm run dev | jq
```

## Troubleshooting

### TypeScript Compilation Errors

**Error**: Module not found

**Solution**: Ensure imports use `.js` extension even for `.ts` files (ES modules requirement):

```typescript
// Correct
import { db } from './database.js';

// Incorrect
import { db } from './database';
```

### Port Already in Use

**Error**: EADDRINUSE

**Solution**: Kill process using the port:

```bash
# Find process
lsof -i :4000

# Kill it
kill -9 <PID>
```

Or change port in `.env`.

### Database Lock Errors

**Error**: SQLITE_BUSY

**Solution**: Only one process can write to SQLite at once. Ensure you're not running multiple backend instances.

Close DB Browser if it has the database open while backend is running.

### WebSocket Connection Fails

**Error**: WebSocket connection failed in browser console

**Solution**: Verify backend is running and WebSocket server started:

```bash
# Backend logs should show
{"level":"info","message":"websocket.started","port":4000}
```

Check `NEXT_PUBLIC_BACKEND_URL` points to correct backend address.

### Frontend Hot Reload Not Working

**Solution**: Restart Next.js dev server. Sometimes filesystem watchers need refreshing:

```bash
cd apps/frontend
npm run dev
```

## Contributing Guidelines

### Branch Strategy

Create feature branches from `main`:

```bash
git checkout -b feature/session-cancellation
git checkout -b fix/proof-hash-validation
git checkout -b docs/update-api-reference
```

### Commit Messages

Use descriptive commit messages:

```
feat: add session cancellation endpoint
fix: validate proof hash length
docs: update API.md with new endpoint
refactor: extract session validation logic
test: add Guardian AI threshold tests
```

### Pull Request Process

1. Ensure all tests pass: `npm test`
2. Ensure linting passes: `npm run lint`
3. Build successfully: `npm run build`
4. Update documentation if needed
5. Create pull request with description of changes
6. Request review from maintainers

### Code Review Focus

Reviewers look for:
- Type safety (no `any` types)
- Input validation with Zod
- Error handling
- Test coverage for new features
- Documentation updates
- No breaking changes to API contracts

## Resources

**Documentation**
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System design details
- [API.md](./API.md) - Complete API reference
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Docker deployment guide

**External Resources**
- Next.js docs: https://nextjs.org/docs
- Express docs: https://expressjs.com/
- Solana Web3.js: https://solana-labs.github.io/solana-web3.js/
- Zod validation: https://zod.dev/

**Getting Help**

For development questions:
1. Check documentation in `docs/` directory
2. Review existing code for patterns
3. Check GitHub issues for similar problems
4. Ask maintainers for guidance

## Summary

Development workflow:
1. Clone repository and run `npm install`
2. Create `.env` with configuration
3. Start services with `npm run dev`
4. Make changes, tests auto-run
5. Build with `npm run build` before deploying

The monorepo structure keeps frontend, backend, and Guardian AI organized while sharing dependencies efficiently. TypeScript provides type safety. Zod handles validation. SQLite simplifies data persistence. Docker ensures consistent deployment.

Follow the patterns established in existing code. Write tests for new features. Keep documentation updated. The architecture is designed for extensibility.

