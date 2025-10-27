# syntax=docker/dockerfile:1.7

FROM node:20-alpine AS base
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/frontend/package.json apps/frontend/package.json
COPY services/guardian-ai/package.json services/guardian-ai/package.json
RUN npm ci

COPY services/guardian-ai/tsconfig*.json services/guardian-ai/
COPY services/guardian-ai/src services/guardian-ai/src
RUN npm run build --workspace @dawn/guardian-ai

FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=base /app/services/guardian-ai/dist services/guardian-ai/dist
COPY services/guardian-ai/package.json services/guardian-ai/package.json

ENV GUARDIAN_AI_PORT=5055
ENV GUARDIAN_AI_HOST=0.0.0.0

EXPOSE 5055

CMD ["npm", "run", "start", "--workspace", "@dawn/guardian-ai"]