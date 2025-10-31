# API Reference

Complete documentation for the CipherMesh Sentinel backend REST API and WebSocket events.

## Base URL

Local development: `http://localhost:4000`

Docker internal: `http://backend:4000`

All endpoints accept and return JSON unless otherwise specified.

## Authentication

Current version does not require authentication. Endpoints validate Solana public keys but don't verify signatures.

Future versions may implement wallet signature verification for sensitive operations.

## Error Responses

All errors return appropriate HTTP status codes with JSON body:

```json
{
  "error": "Human-readable error message"
}
```

Common status codes:
- `400`: Bad request (validation failed)
- `404`: Resource not found
- `500`: Internal server error

Validation errors include details:
```json
{
  "error": "Invalid payload",
  "issues": [
    {
      "path": ["fieldName"],
      "message": "Expected string, received number"
    }
  ]
}
```

## Endpoints

### Health Check

Check backend service health and database connectivity.

**Endpoint**: `GET /health`

**Response**: `200 OK`

```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2025-10-30T12:34:56.789Z"
}
```

**Example**:
```bash
curl http://localhost:4000/health
```

---

### List Policies

Retrieve bandwidth policies, optionally filtered by host public key.

**Endpoint**: `GET /policies`

**Query Parameters**:
- `hostPublicKey` (optional): Filter policies by host Solana address

**Response**: `200 OK`

```json
{
  "policies": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "hostPublicKey": "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
      "priceMicrolamports": 5000,
      "maxMbps": 100,
      "maxClients": 5,
      "geoFence": "US,CA,DE",
      "createdAt": "2025-10-30T12:00:00.000Z",
      "updatedAt": "2025-10-30T12:00:00.000Z"
    }
  ]
}
```

**Field Descriptions**:
- `id`: UUID identifying the policy
- `hostPublicKey`: Solana address of bandwidth provider
- `priceMicrolamports`: Cost per megabyte in microlamports (1 SOL = 1,000,000,000 μLAM)
- `maxMbps`: Maximum throughput in megabits per second
- `maxClients`: Maximum simultaneous client connections
- `geoFence`: Optional comma-separated ISO country codes
- `createdAt`: ISO 8601 timestamp of policy creation
- `updatedAt`: ISO 8601 timestamp of last update

**Examples**:

List all policies:
```bash
curl http://localhost:4000/policies
```

List policies for specific host:
```bash
curl "http://localhost:4000/policies?hostPublicKey=9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM"
```

---

### Create Policy

Publish a new bandwidth policy or update existing one.

**Endpoint**: `POST /policies`

**Request Body**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "hostPublicKey": "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
  "priceMicrolamports": 5000,
  "maxMbps": 100,
  "maxClients": 5,
  "geoFence": "US,CA,DE"
}
```

**Field Requirements**:
- `id` (optional): UUID for updating existing policy. Generated if omitted.
- `hostPublicKey` (required): Solana public key, minimum 32 characters
- `priceMicrolamports` (required): Positive integer
- `maxMbps` (required): Positive integer
- `maxClients` (required): Positive integer
- `geoFence` (optional): String, 2-240 characters

**Response**: `201 Created`

```json
{
  "policy": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "hostPublicKey": "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
    "priceMicrolamports": 5000,
    "maxMbps": 100,
    "maxClients": 5,
    "geoFence": "US,CA,DE",
    "createdAt": "2025-10-30T12:00:00.000Z",
    "updatedAt": "2025-10-30T12:00:00.000Z"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:4000/policies \
  -H "Content-Type: application/json" \
  -d '{
    "hostPublicKey": "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
    "priceMicrolamports": 5000,
    "maxMbps": 100,
    "maxClients": 5,
    "geoFence": "US,CA"
  }'
```

---

### List Sessions

Retrieve bandwidth sessions filtered by policy or client.

**Endpoint**: `GET /sessions`

**Query Parameters** (one required):
- `policyId`: Filter sessions by policy UUID
- `clientPublicKey`: Filter sessions by client Solana address

**Response**: `200 OK`

```json
{
  "sessions": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440000",
      "policyId": "550e8400-e29b-41d4-a716-446655440000",
      "clientPublicKey": "5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG",
      "status": "active",
      "startEpoch": 1698675600,
      "endEpoch": null,
      "totalMegabytes": 1250.5,
      "aiAssessment": "allow:0.85",
      "proofHash": "abc123...",
      "createdAt": "2025-10-30T12:30:00.000Z",
      "updatedAt": "2025-10-30T13:00:00.000Z"
    }
  ]
}
```

**Field Descriptions**:
- `id`: UUID identifying the session
- `policyId`: UUID of associated bandwidth policy
- `clientPublicKey`: Solana address of bandwidth consumer
- `status`: Session state (pending/active/closed/disputed)
- `startEpoch`: Unix timestamp of session start
- `endEpoch`: Unix timestamp of session end (null if active)
- `totalMegabytes`: Cumulative bandwidth consumed
- `aiAssessment`: Guardian AI result as "intent:confidence"
- `proofHash`: Zero-knowledge proof hash (null until generated)
- `createdAt`: ISO 8601 timestamp of session creation
- `updatedAt`: ISO 8601 timestamp of last update

**Examples**:

List sessions for policy:
```bash
curl "http://localhost:4000/sessions?policyId=550e8400-e29b-41d4-a716-446655440000"
```

List sessions for client:
```bash
curl "http://localhost:4000/sessions?clientPublicKey=5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG"
```

---

### Get Session

Retrieve specific session by ID.

**Endpoint**: `GET /sessions/:sessionId`

**URL Parameters**:
- `sessionId`: Session UUID

**Response**: `200 OK`

```json
{
  "session": {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "policyId": "550e8400-e29b-41d4-a716-446655440000",
    "clientPublicKey": "5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG",
    "status": "active",
    "startEpoch": 1698675600,
    "endEpoch": null,
    "totalMegabytes": 1250.5,
    "aiAssessment": "allow:0.85",
    "proofHash": null,
    "createdAt": "2025-10-30T12:30:00.000Z",
    "updatedAt": "2025-10-30T13:00:00.000Z"
  }
}
```

**Response**: `404 Not Found` if session doesn't exist

**Example**:
```bash
curl http://localhost:4000/sessions/660e8400-e29b-41d4-a716-446655440000
```

---

### Create Session

Request a new bandwidth session for a policy.

**Endpoint**: `POST /sessions`

**Request Body**:
```json
{
  "policyId": "550e8400-e29b-41d4-a716-446655440000",
  "clientPublicKey": "5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG",
  "startEpoch": 1698675600
}
```

**Field Requirements**:
- `policyId` (required): UUID of valid bandwidth policy
- `clientPublicKey` (required): Solana public key, minimum 32 characters
- `startEpoch` (optional): Unix timestamp, defaults to current time

**Response**: `201 Created`

```json
{
  "session": {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "policyId": "550e8400-e29b-41d4-a716-446655440000",
    "clientPublicKey": "5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG",
    "status": "pending",
    "startEpoch": 1698675600,
    "endEpoch": null,
    "totalMegabytes": null,
    "aiAssessment": null,
    "proofHash": null,
    "createdAt": "2025-10-30T12:30:00.000Z",
    "updatedAt": "2025-10-30T12:30:00.000Z"
  }
}
```

**Example**:
```bash
curl -X POST http://localhost:4000/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "policyId": "550e8400-e29b-41d4-a716-446655440000",
    "clientPublicKey": "5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG"
  }'
```

---

### Update Session

Modify existing session properties.

**Endpoint**: `PATCH /sessions/:sessionId`

**URL Parameters**:
- `sessionId`: Session UUID

**Request Body** (all fields optional):
```json
{
  "status": "closed",
  "endEpoch": 1698679200,
  "totalMegabytes": 2500.75,
  "aiAssessment": "allow:0.92",
  "proofHash": "abc123..."
}
```

**Field Options**:
- `status`: One of "pending", "active", "closed", "disputed"
- `endEpoch`: Non-negative integer Unix timestamp
- `totalMegabytes`: Non-negative float
- `aiAssessment`: String
- `proofHash`: String

**Response**: `200 OK`

```json
{
  "session": {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "policyId": "550e8400-e29b-41d4-a716-446655440000",
    "clientPublicKey": "5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG",
    "status": "closed",
    "startEpoch": 1698675600,
    "endEpoch": 1698679200,
    "totalMegabytes": 2500.75,
    "aiAssessment": "allow:0.92",
    "proofHash": "abc123...",
    "createdAt": "2025-10-30T12:30:00.000Z",
    "updatedAt": "2025-10-30T13:30:00.000Z"
  }
}
```

**Response**: `404 Not Found` if session doesn't exist

**Example**:
```bash
curl -X PATCH http://localhost:4000/sessions/660e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "closed",
    "endEpoch": 1698679200,
    "totalMegabytes": 2500.75
  }'
```

---

### Generate Proof

Create zero-knowledge proof for bandwidth delivery.

**Endpoint**: `POST /sessions/:sessionId/proofs`

**URL Parameters**:
- `sessionId`: Session UUID

**Request Body**:
```json
{
  "samples": [
    { "timestamp": 1698675600, "megabytes": 100.5 },
    { "timestamp": 1698675660, "megabytes": 150.25 },
    { "timestamp": 1698675720, "megabytes": 200.0 }
  ]
}
```

**Field Requirements**:
- `samples` (required): Array of at least one sample
  - `timestamp` (required): Non-negative integer Unix timestamp
  - `megabytes` (required): Non-negative float

**Response**: `201 Created`

```json
{
  "proof": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "sessionId": "660e8400-e29b-41d4-a716-446655440000",
    "hash": "a3f5c8d9e2b1f4a7c8d9e2b1f4a7c8d9e2b1f4a7c8d9e2b1f4a7c8d9e2b1f4a7",
    "merkleRoot": "b4e6d9f0c3a2e5b8d9f0c3a2e5b8d9f0c3a2e5b8d9f0c3a2e5b8d9f0c3a2e5b8",
    "generatedAt": "2025-10-30T13:30:00.000Z"
  }
}
```

**Field Descriptions**:
- `id`: UUID identifying the proof commitment
- `sessionId`: Associated session UUID
- `hash`: SHA-256 hash of proof payload (includes samples + salt)
- `merkleRoot`: Root hash of Merkle tree built from samples
- `generatedAt`: ISO 8601 timestamp of proof generation

**Response**: `404 Not Found` if session doesn't exist

**Example**:
```bash
curl -X POST http://localhost:4000/sessions/660e8400-e29b-41d4-a716-446655440000/proofs \
  -H "Content-Type: application/json" \
  -d '{
    "samples": [
      { "timestamp": 1698675600, "megabytes": 100.5 },
      { "timestamp": 1698675660, "megabytes": 150.25 }
    ]
  }'
```

---

### Request Guardian AI Assessment

Analyze session with Guardian AI threat detection.

**Endpoint**: `POST /sessions/:sessionId/guardian`

**URL Parameters**:
- `sessionId`: Session UUID

**Request Body**:
```json
{
  "features": {
    "burstSize": 1.5,
    "averageLatency": 25.5,
    "threatScore": 0.1
  },
  "context": {
    "source": "traffic_analyzer",
    "timestamp": 1698675600
  }
}
```

**Field Requirements**:
- `features` (required): Object with numeric feature values
  - Keys: Feature names (string)
  - Values: Numeric measurements (automatically normalized)
- `context` (optional): Additional metadata object

**Response**: `200 OK`

```json
{
  "inference": {
    "intent": "allow",
    "confidence": 0.85,
    "summary": "Session 660e8400-e29b-41d4-a716-446655440000 scored intent allow with confidence 0.85"
  }
}
```

**Field Descriptions**:
- `intent`: Classification result ("allow", "flag", or "block")
- `confidence`: Confidence score 0.0-0.99
- `summary`: Human-readable explanation

**Response**: `404 Not Found` if session doesn't exist

**Example**:
```bash
curl -X POST http://localhost:4000/sessions/660e8400-e29b-41d4-a716-446655440000/guardian \
  -H "Content-Type: application/json" \
  -d '{
    "features": {
      "burstSize": 1.2,
      "averageLatency": 30,
      "threatScore": 0.05
    }
  }'
```

---

### Create Settlement Intent

Prepare Solana transaction for payment settlement.

**Endpoint**: `POST /sessions/settlements/intent`

**Request Body**:
```json
{
  "sessionId": "660e8400-e29b-41d4-a716-446655440000",
  "hostPublicKey": "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
  "clientPublicKey": "5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG",
  "amountMicrolamports": 12500000,
  "rewardMint": "TokenMintAddressHere...",
  "escrowAccount": "EscrowAccountAddressHere..."
}
```

**Field Requirements**:
- `sessionId` (required): Session UUID
- `hostPublicKey` (required): Host Solana address, minimum 32 characters
- `clientPublicKey` (required): Client Solana address, minimum 32 characters
- `amountMicrolamports` (required): Positive integer payment amount
- `rewardMint` (optional): SPL token mint address for rewards
- `escrowAccount` (required): Escrow account address, minimum 32 characters

**Response**: `201 Created`

```json
{
  "transaction": "base64EncodedTransactionHere...",
  "sessionId": "660e8400-e29b-41d4-a716-446655440000",
  "amount": 12500000,
  "signature": null
}
```

**Field Descriptions**:
- `transaction`: Base64 encoded Solana transaction ready for signing
- `sessionId`: Associated session UUID
- `amount`: Payment amount in microlamports
- `signature`: Transaction signature (null until broadcast)

**Example**:
```bash
curl -X POST http://localhost:4000/sessions/settlements/intent \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "660e8400-e29b-41d4-a716-446655440000",
    "hostPublicKey": "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
    "clientPublicKey": "5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG",
    "amountMicrolamports": 12500000,
    "escrowAccount": "EscrowAccountAddressHere..."
  }'
```

---

## Guardian AI Service

The Guardian AI service runs independently on port 5055.

### Inference Endpoint

**Endpoint**: `POST http://localhost:5055/infer`

**Request Body**:
```json
{
  "sessionId": "660e8400-e29b-41d4-a716-446655440000",
  "features": {
    "burstSize": 1.5,
    "averageLatency": 25.5,
    "threatScore": 0.1
  },
  "context": {
    "additionalInfo": "optional"
  }
}
```

**Response**: `200 OK`

```json
{
  "intent": "allow",
  "confidence": 0.85,
  "summary": "Session 660e8400-e29b-41d4-a716-446655440000 scored intent allow with confidence 0.85"
}
```

**Feature Scoring**:
- Features containing "burst": Weighted 0.4
- Features containing "latency": Weighted 0.2, normalized by /100
- Features containing "threat": Weighted 0.8
- Other features: Weighted 0.1

**Intent Thresholds**:
- Score >= 1.2: Block (threat detected)
- Score >= 0.6: Flag (suspicious)
- Score < 0.6: Allow (normal)

---

## WebSocket Events

Connect to WebSocket for real-time updates.

**WebSocket URL**: `ws://localhost:4000`

### Event Types

#### policy:created

Emitted when new bandwidth policy is published.

```json
{
  "event": "policy:created",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "hostPublicKey": "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
    "priceMicrolamports": 5000,
    "maxMbps": 100,
    "maxClients": 5,
    "geoFence": "US,CA",
    "createdAt": "2025-10-30T12:00:00.000Z",
    "updatedAt": "2025-10-30T12:00:00.000Z"
  }
}
```

#### session:created

Emitted when new session is requested.

```json
{
  "event": "session:created",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "policyId": "550e8400-e29b-41d4-a716-446655440000",
    "clientPublicKey": "5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG",
    "status": "pending",
    "startEpoch": 1698675600,
    "createdAt": "2025-10-30T12:30:00.000Z"
  }
}
```

#### session:updated

Emitted when session properties change.

```json
{
  "event": "session:updated",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "status": "active",
    "totalMegabytes": 1250.5,
    "updatedAt": "2025-10-30T13:00:00.000Z"
  }
}
```

#### proof:generated

Emitted when zero-knowledge proof is created.

```json
{
  "event": "proof:generated",
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "sessionId": "660e8400-e29b-41d4-a716-446655440000",
    "hash": "a3f5c8d9e2b1f4a7...",
    "merkleRoot": "b4e6d9f0c3a2e5b8...",
    "generatedAt": "2025-10-30T13:30:00.000Z"
  }
}
```

#### guardian:assessed

Emitted when Guardian AI completes threat analysis.

```json
{
  "event": "guardian:assessed",
  "data": {
    "sessionId": "660e8400-e29b-41d4-a716-446655440000",
    "intent": "allow",
    "confidence": 0.85,
    "summary": "Session scored allow with confidence 0.85"
  }
}
```

### Example WebSocket Client

```javascript
const ws = new WebSocket('ws://localhost:4000');

ws.onopen = () => {
  console.log('Connected to CipherMesh Sentinel');
};

ws.onmessage = (event) => {
  const { event: eventType, data } = JSON.parse(event.data);
  
  switch (eventType) {
    case 'policy:created':
      console.log('New policy:', data);
      break;
    case 'session:created':
      console.log('New session:', data);
      break;
    case 'session:updated':
      console.log('Session updated:', data);
      break;
    case 'proof:generated':
      console.log('Proof generated:', data);
      break;
    case 'guardian:assessed':
      console.log('Guardian assessment:', data);
      break;
  }
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

ws.onclose = () => {
  console.log('Disconnected from CipherMesh Sentinel');
};
```

---

## Rate Limiting

Current version does not implement rate limiting. Production deployments should add rate limiting middleware to prevent abuse.

## CORS

Backend allows all origins by default. Production deployments should restrict CORS to known frontend domains.

## Versioning

API version is not currently included in URLs. Breaking changes will be announced with migration guides.

## Support

For API issues or questions, refer to:
- [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- [DEVELOPMENT.md](./DEVELOPMENT.md) for local development setup
- Backend logs: `docker-compose logs backend`

