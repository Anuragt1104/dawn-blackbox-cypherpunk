# Testing Guide for CipherMesh Sentinel

## Automated Tests Status

✅ **Backend Tests** - All passing (2/2 tests)
- Policy creation and listing
- Session lifecycle management and proofs

✅ **Guardian AI Tests** - All passing (3/3 tests)
- Inference endpoint functionality
- Intent evaluation logic
- Error handling

✅ **Build Verification** - All workspaces compile successfully
- Backend TypeScript compilation
- Frontend Next.js build (production-ready)
- Guardian AI TypeScript compilation

## Manual Testing Checklist

### 1. Solana Wallet Connection
- [ ] Frontend loads at http://localhost:3000
- [ ] Wallet adapter shows "Connect Wallet" button
- [ ] Can connect with Phantom wallet
- [ ] Can connect with Solflare wallet
- [ ] Connected wallet address displays correctly
- [ ] Wallet address auto-fills in policy form

### 2. Policy Management
- [ ] Can create new bandwidth policy
- [ ] Host public key validates (min 32 chars)
- [ ] Price, max Mbps, max clients accept valid numbers
- [ ] Geo-fence field accepts ISO country codes
- [ ] Policy appears in policy list immediately
- [ ] Policy cards show correct data
- [ ] Can select different policies

### 3. Session Management
- [ ] Can create session with client public key
- [ ] Session appears in session table
- [ ] Session status shows correctly (pending → active → closed)
- [ ] Client public key truncates with ellipsis
- [ ] Session ID truncates correctly

### 4. Guardian AI Assessment
- [ ] "Assess" button triggers Guardian AI call
- [ ] AI assessment updates session row
- [ ] Intent shows (ALLOW/FLAG/BLOCK)
- [ ] Confidence percentage displays
- [ ] Feedback message appears after assessment

### 5. Proof Generation
- [ ] "Close & prove" button generates proof
- [ ] Proof hash gets stored
- [ ] Session status updates to "closed"
- [ ] Total megabytes gets calculated
- [ ] Feedback confirms proof commitment

### 6. Real-time Updates (WebSocket)
- [ ] WebSocket connects to backend
- [ ] Session updates broadcast to all clients
- [ ] UI updates without manual refresh
- [ ] Console shows no WebSocket errors

### 7. Solana Settlement Transaction
**API Endpoint**: `POST /sessions/settlements/intent`

**Test Payload**:
```json
{
  "sessionId": "<valid-uuid>",
  "hostPublicKey": "<base58-pubkey>",
  "clientPublicKey": "<base58-pubkey>",
  "amountMicrolamports": 5000,
  "escrowAccount": "<base58-pubkey>"
}
```

**Expected Response**:
- Serialized Solana transaction (base64)
- Transaction includes SystemProgram.transfer instruction
- Fee payer set to clientPublicKey
- Recent blockhash attached

### 8. Network Stats Dashboard
- [ ] Total capacity aggregates correctly
- [ ] Average price calculates from all policies
- [ ] Active sessions count updates in real-time
- [ ] Stats format with proper separators

## Integration Test Script

Run the full flow:

```bash
# 1. Start services
npm run dev --workspaces

# 2. In browser, navigate to http://localhost:3000

# 3. Connect Phantom wallet on Devnet

# 4. Create a bandwidth policy
#    - Price: 5000 μLAM
#    - Max Mbps: 100
#    - Max Clients: 5

# 5. Create a session with test client key:
#    8xB7KjQvj...example

# 6. Run Guardian assessment
#    Expected: ALLOW intent with confidence

# 7. Close session with proof
#    Expected: Proof hash generated, session marked closed

# 8. Verify session data persists
#    Refresh page - data should remain
```

## API Test with curl

```bash
# Health check
curl http://localhost:4000/health

# Create policy
curl -X POST http://localhost:4000/policies \
  -H "Content-Type: application/json" \
  -d '{
    "hostPublicKey": "8xB7KjQvjRp3QGvZJtkz9wZ4c9Y5m6fN2Lk3S4dT1Xyz",
    "priceMicrolamports": 5000,
    "maxMbps": 100,
    "maxClients": 5
  }'

# List policies
curl http://localhost:4000/policies

# Create session
curl -X POST http://localhost:4000/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "policyId": "<policy-uuid>",
    "clientPublicKey": "9yC8LkRwkSq4RHwA4mlk0wA5d0Z6n7gO3Mm4T5eU2Abc"
  }'

# Guardian assessment
curl -X POST http://localhost:4000/sessions/<session-id>/guardian \
  -H "Content-Type: application/json" \
  -d '{
    "features": {
      "burst": 0.15,
      "latency": 42,
      "anomaly": 0.12,
      "resilience": 0.78
    }
  }'

# Generate proof
curl -X POST http://localhost:4000/sessions/<session-id>/proofs \
  -H "Content-Type: application/json" \
  -d '{
    "samples": [
      {"timestamp": 1234567890, "megabytes": 5.5},
      {"timestamp": 1234567950, "megabytes": 7.2}
    ]
  }'
```

## Known Limitations (MVP)

1. **Settlement transactions** are generated but not signed/submitted to chain (requires client-side signing)
2. **Proof generation** uses SHA-256 commitments (not full ZK-SNARKs yet)
3. **Guardian AI** uses heuristic scoring (not actual ML model)
4. **Bandwidth metering** is simulated (not real traffic capture)

## Future Test Coverage

- [ ] E2E tests with Playwright
- [ ] Solana transaction signing in browser
- [ ] WebSocket connection resilience
- [ ] Database migration tests
- [ ] Load testing for concurrent sessions
- [ ] Error boundary coverage
- [ ] Accessibility audit
- [ ] Mobile responsiveness tests

