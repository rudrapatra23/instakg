# ── Backend Dockerfile ──────────────────────────────────────────────────────
# Multi-stage: install deps → run with Bun
# =============================================================================

# Stage 1 — dependency install
FROM oven/bun:1.2-alpine AS deps
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# Stage 2 — runtime
FROM oven/bun:1.2-alpine AS runner
WORKDIR /app

# Copy installed modules and source
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Bun runs directly from TypeScript source — no compile step needed
EXPOSE 3001

# Run database migrations then start the server
CMD ["bun", "run", "src/index.ts"]
