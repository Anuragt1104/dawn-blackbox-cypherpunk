# syntax=docker/dockerfile:1.7

FROM node:20-alpine AS base
WORKDIR /app

# Install deps (full tree for build)
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/frontend/package.json apps/frontend/package.json
COPY services/guardian-ai/package.json services/guardian-ai/package.json
RUN npm ci

# Build only backend
COPY apps/backend/tsconfig*.json apps/backend/
COPY apps/backend/src apps/backend/src
RUN npm run build --workspace @dawn/backend

FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Install only production deps for all workspaces (simple but larger)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy built backend
COPY --from=base /app/apps/backend/dist apps/backend/dist
COPY apps/backend/package.json apps/backend/package.json

ENV BACKEND_PORT=4000
ENV BACKEND_HOST=0.0.0.0
ENV BACKEND_DB_PATH=./data/ciphermesh.db
ENV GUARDIAN_AI_URL=http://guardian-ai:5055
ENV SOLANA_RPC_URL=https://api.devnet.solana.com
ENV SOLANA_COMMITMENT=confirmed

EXPOSE 4000

CMD ["npm", "run", "start", "--workspace", "@dawn/backend"]