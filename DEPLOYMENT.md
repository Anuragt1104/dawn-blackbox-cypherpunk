# Deployment Guide

This guide walks through deploying CipherMesh Sentinel using Docker Compose. The same instructions work for local development, production deployment, and DAWN Black Box installation.

## Prerequisites

### Required Software

**Docker**

Install Docker Engine 20.10+ or Docker Desktop:
- Linux: Follow instructions at https://docs.docker.com/engine/install/
- macOS: Download Docker Desktop from https://www.docker.com/products/docker-desktop/
- Windows: Download Docker Desktop from https://www.docker.com/products/docker-desktop/

Verify installation:
```bash
docker --version
docker-compose --version
```

**Git**

Clone the repository:
```bash
git clone https://github.com/yourusername/dawn-blackbox-cypherpunk.git
cd dawn-blackbox-cypherpunk
```

### Recommended System Requirements

**Minimum (Development/Testing)**
- 2 CPU cores
- 4GB RAM
- 10GB available disk space
- Internet connection for Docker image pulls

**Recommended (Production/Black Box)**
- 4+ CPU cores
- 8GB+ RAM
- 50GB+ available disk space
- 100Mbps+ network connection

The DAWN Black Box exceeds these requirements significantly (10 cores, 64GB RAM, 10Gbps networking).

### Solana Wallet

You'll need a Solana wallet to interact with the application:

- Install Phantom, Solflare, or another Solana wallet browser extension
- Create or import a wallet
- For testing, use Solana Devnet (switch network in wallet settings)
- Fund your devnet wallet at https://faucet.solana.com/

## Configuration

### Environment Variables

CipherMesh Sentinel uses environment variables for configuration. The default values in `docker-compose.yml` work for local development.

**Backend Environment Variables**

```yaml
BACKEND_PORT: 4000
  # Port the backend HTTP server listens on

BACKEND_HOST: 0.0.0.0
  # Host address to bind (0.0.0.0 accepts connections from any interface)

BACKEND_DB_PATH: ./data/ciphermesh.db
  # Path to SQLite database file

GUARDIAN_AI_URL: http://guardian-ai:5055
  # Internal Docker network URL for Guardian AI service

SOLANA_RPC_URL: https://api.devnet.solana.com
  # Solana RPC endpoint (use devnet for testing, mainnet for production)

SOLANA_COMMITMENT: confirmed
  # Transaction confirmation level (processed/confirmed/finalized)

SOLANA_TREASURY_PK: ""
  # Optional: Treasury public key for fee collection

SOLANA_REWARD_MINT: ""
  # Optional: SPL token mint address for reward tokens
```

**Frontend Environment Variables**

```yaml
NEXT_PUBLIC_BACKEND_URL: http://backend:4000
  # Backend API URL (use Docker service name for internal networking)

NEXT_PUBLIC_SOLANA_RPC_URL: https://api.devnet.solana.com
  # Solana RPC endpoint for wallet interactions

PORT: 3000
  # Port the frontend server listens on

HOSTNAME: 0.0.0.0
  # Host address to bind
```

**Guardian AI Environment Variables**

```yaml
GUARDIAN_AI_PORT: 5055
  # Port the Guardian AI service listens on

GUARDIAN_AI_HOST: 0.0.0.0
  # Host address to bind
```

### Custom Configuration

Create a `.env` file in the project root to override defaults:

```bash
# .env file for custom configuration

# Use Solana mainnet
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com

# Custom treasury and reward mint
SOLANA_TREASURY_PK=YourTreasuryPublicKeyHere
SOLANA_REWARD_MINT=YourSPLTokenMintHere

# Custom ports (if defaults conflict)
# BACKEND_PORT=4001
# FRONTEND_PORT=3001
```

Docker Compose automatically loads `.env` files when starting services.

## Deployment Steps

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/dawn-blackbox-cypherpunk.git
cd dawn-blackbox-cypherpunk
```

### 2. Review Configuration

Check `docker-compose.yml` and verify environment variables match your needs. For local testing, defaults work fine.

### 3. Build and Start Services

Build Docker images and start all services:

```bash
docker-compose up --build -d
```

Flags explained:
- `--build`: Build images before starting (required on first run or after code changes)
- `-d`: Detached mode (runs in background)

This command:
1. Builds Guardian AI service image
2. Builds backend service image
3. Builds frontend service image
4. Creates Docker network for inter-service communication
5. Creates volume for backend data persistence
6. Starts all three services

First build takes 3-5 minutes depending on internet speed and CPU. Subsequent starts take seconds.

### 4. Verify Services

Check that all services are running:

```bash
docker-compose ps
```

Expected output:
```
NAME                    COMMAND                  SERVICE       STATUS         PORTS
backend                 "node dist/index.js"     backend       Up 30 seconds  0.0.0.0:4000->4000/tcp
frontend                "node server.js"         frontend      Up 30 seconds  0.0.0.0:3000->3000/tcp
guardian-ai             "node dist/index.js"     guardian-ai   Up 30 seconds  0.0.0.0:5055->5055/tcp
```

All services should show status "Up".

### 5. Health Checks

Verify each service responds:

**Backend Health Check**
```bash
curl http://localhost:4000/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2025-10-30T12:34:56.789Z"
}
```

**Guardian AI Check**
```bash
curl http://localhost:5055/
```

Expected response: `Cannot GET /` (service is running but GET not supported on root)

**Frontend Check**

Open browser to http://localhost:3000

You should see the CipherMesh Sentinel landing page with wallet connection button.

## Using the Application

### Connect Wallet

1. Open http://localhost:3000 in browser
2. Click "Select Wallet" button
3. Choose your Solana wallet (Phantom, Solflare, etc.)
4. Approve connection in wallet popup
5. Your wallet address appears in the interface

### Publish Bandwidth Policy (Host)

1. After connecting wallet, scroll to "Publish Bandwidth Policy" section
2. Form auto-fills your wallet public key as host
3. Set pricing parameters:
   - **Price (μLAM)**: Microlamports per megabyte (1 SOL = 1,000,000,000 microlamports)
   - **Max Throughput**: Maximum Mbps you'll provide
   - **Max Clients**: How many simultaneous clients you'll serve
   - **Geofence**: Optional comma-separated country codes (e.g., "US,CA,DE")
4. Click "Publish Policy"
5. Policy appears in "Active Policies" list

### Request Session (Client)

1. Browse available policies in "Active Policies" section
2. Find a policy with acceptable terms
3. Click "Request Session" on the policy card
4. Session appears in "Active Sessions" section
5. Status shows "pending" initially, transitions to "active" when approved

### Monitor Sessions

The Session Manager shows real-time updates via WebSocket:
- Bandwidth consumed
- Session duration
- Guardian AI assessment
- Current status

### Generate Proofs

When bandwidth has been delivered:
1. Navigate to session in Session Manager
2. Click "Generate Proof"
3. Backend creates zero-knowledge proof
4. Proof hash displays in session details

### Settle Payment

After session completes:
1. Click "Settle" on closed session
2. Wallet prompts to sign Solana transaction
3. Approve transaction
4. Payment transfers from client escrow to host
5. Proof hash recorded on-chain in transaction memo

## Managing Services

### View Logs

**All services**
```bash
docker-compose logs -f
```

**Specific service**
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f guardian-ai
```

Flag `-f` follows logs in real-time (like `tail -f`).

### Stop Services

Stop all services without removing containers:
```bash
docker-compose stop
```

### Start Stopped Services

Restart previously stopped services:
```bash
docker-compose start
```

### Restart Services

Restart specific service (useful after config changes):
```bash
docker-compose restart backend
```

### Stop and Remove

Stop services and remove containers:
```bash
docker-compose down
```

Data persists in the `backend-data` volume. Add `-v` to remove volumes:
```bash
docker-compose down -v
```

Warning: This deletes all policies, sessions, and proofs.

### Rebuild After Code Changes

If you modify code, rebuild images:
```bash
docker-compose up --build -d
```

## Troubleshooting

### Port Conflicts

**Error**: "Port 3000 is already in use"

**Solution**: Either stop the conflicting service or change ports in `docker-compose.yml`:

```yaml
frontend:
  ports:
    - "3001:3000"  # Change host port to 3001
```

### Database Connection Errors

**Error**: "SQLITE_CANTOPEN: unable to open database file"

**Solution**: Check volume permissions. Backend needs write access to `/app/data` directory.

```bash
# View volume details
docker volume inspect dawn-blackbox-cypherpunk_backend-data

# If needed, recreate volume
docker-compose down -v
docker-compose up -d
```

### Guardian AI Timeout

**Error**: "Guardian AI unavailable, defaulting to allow"

**Solution**: Guardian AI service may not have started. Check logs:

```bash
docker-compose logs guardian-ai
```

Verify service is running:
```bash
docker-compose ps guardian-ai
```

Restart if needed:
```bash
docker-compose restart guardian-ai
```

### Frontend Can't Reach Backend

**Error**: Network errors in browser console

**Solution**: Check backend is accessible from host machine:

```bash
curl http://localhost:4000/health
```

If this works but frontend still fails, check `NEXT_PUBLIC_BACKEND_URL`. For browser access from host machine, use:

```yaml
environment:
  - NEXT_PUBLIC_BACKEND_URL=http://localhost:4000  # Not http://backend:4000
```

`http://backend:4000` works only inside Docker network.

### Wallet Connection Issues

**Error**: Wallet doesn't connect or transactions fail

**Solution**: 
1. Verify wallet is on correct network (devnet for testing)
2. Check wallet has SOL for transaction fees
3. Verify `NEXT_PUBLIC_SOLANA_RPC_URL` is accessible
4. Try different RPC endpoint if current one is slow/down

### Docker Build Failures

**Error**: Build fails with npm install errors

**Solution**: Check internet connectivity and Docker has network access:

```bash
# Test Docker network
docker run --rm alpine ping -c 3 8.8.8.8

# Clear Docker build cache and retry
docker-compose build --no-cache
```

## Black Box Specific Deployment

### Accessing Black Box

SSH into your DAWN Black Box:
```bash
ssh user@blackbox-ip-address
```

Default credentials depend on your Black Box setup.

### Installing Docker on Black Box

If Docker isn't installed:
```bash
# Update package manager
sudo apt update

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt install docker-compose

# Verify installation
docker --version
docker-compose --version
```

Log out and back in for group changes to take effect.

### Deploying on Black Box

Follow the same deployment steps as local installation:

```bash
# Clone repository
git clone https://github.com/yourusername/dawn-blackbox-cypherpunk.git
cd dawn-blackbox-cypherpunk

# Start services
docker-compose up -d

# Verify
docker-compose ps
```

Access frontend at `http://blackbox-ip-address:3000` from any device on your network.

### Black Box Network Configuration

To make CipherMesh Sentinel accessible from outside your local network:

1. Configure port forwarding on your router:
   - Forward port 3000 to Black Box IP (frontend)
   - Forward port 4000 to Black Box IP (backend)
2. Update `NEXT_PUBLIC_BACKEND_URL` to your public IP or domain
3. Consider using HTTPS with Let's Encrypt for production

### Persistent Operation

Ensure services restart automatically if Black Box reboots:

```yaml
# Already configured in docker-compose.yml
services:
  backend:
    restart: unless-stopped
  frontend:
    restart: unless-stopped
  guardian-ai:
    restart: unless-stopped
```

Docker will automatically restart these services unless explicitly stopped.

## Production Considerations

### Security Hardening

**Use HTTPS**

Deploy a reverse proxy (nginx/Caddy) with SSL certificates:
```bash
# Example with Caddy
docker run -d -p 443:443 -p 80:80 \
  -v caddy-data:/data \
  caddy:latest caddy reverse-proxy \
  --from yourdomain.com \
  --to localhost:3000
```

**Restrict CORS**

Modify backend CORS configuration to allow only your frontend domain.

**Environment Secrets**

Store sensitive values (private keys, API keys) in secrets management system, not plain text environment variables.

**Database Backups**

Regularly backup the SQLite database:
```bash
# Copy from Docker volume
docker cp backend:/app/data/ciphermesh.db ./backup-$(date +%Y%m%d).db
```

### Monitoring

**Resource Usage**

Monitor Docker container resources:
```bash
docker stats
```

**Log Aggregation**

Use Docker logging drivers to send logs to aggregation service:
```yaml
services:
  backend:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

**Health Monitoring**

Set up automated health checks that alert on failures.

### Scaling

**Multiple Backends**

Run multiple backend instances behind a load balancer for high availability.

**Database Migration**

Replace SQLite with PostgreSQL for better concurrency:
1. Update database module to use PostgreSQL client
2. Update connection string in config
3. Run schema migration

**Guardian AI Scaling**

Deploy multiple Guardian AI instances and use round-robin load balancing from backend.

## Updating

### Pulling Latest Changes

```bash
cd dawn-blackbox-cypherpunk
git pull origin main
docker-compose up --build -d
```

### Database Migrations

Check for new migrations:
```bash
ls apps/backend/data/migrations/
```

Migrations run automatically on backend startup.

### Rollback

If update causes issues:
```bash
# Stop services
docker-compose down

# Restore previous code
git checkout previous-commit-hash

# Rebuild and start
docker-compose up --build -d

# If database migration was applied, restore backup
docker cp ./backup-previous.db backend:/app/data/ciphermesh.db
docker-compose restart backend
```

## Support

For issues not covered in this guide:

1. Check logs with `docker-compose logs`
2. Review [ARCHITECTURE.md](./ARCHITECTURE.md) for system design details
3. See [API.md](./API.md) for endpoint documentation
4. Consult [DEVELOPMENT.md](./DEVELOPMENT.md) for development setup

## Summary

Deploying CipherMesh Sentinel requires:
1. Docker and Docker Compose installed
2. Clone repository
3. Configure environment variables (defaults work for testing)
4. Run `docker-compose up -d`
5. Access frontend at http://localhost:3000

The same deployment process works for local development, production servers, and DAWN Black Box hardware. The containerized architecture ensures consistency across all environments.

