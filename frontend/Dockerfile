# ── Frontend Dockerfile ──────────────────────────────────────────────────────
# Stage 1: build the React SPA with Bun
# Stage 2: serve the static bundle with Nginx
# =============================================================================

# Stage 1 — build
FROM oven/bun:1.2-alpine AS builder
WORKDIR /app

# Install all dependencies (including dev — needed for the build plugins)
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copy source and build
COPY . .

# Build-time env vars must be baked in at this stage.
# Pass them as --build-arg in docker build / docker-compose.
ARG BUN_PUBLIC_SUPABASE_URL=""
ARG BUN_PUBLIC_SUPABASE_PUBLISHABLE_KEY=""
ARG BUN_PUBLIC_API_URL=""

ENV BUN_PUBLIC_SUPABASE_URL=$BUN_PUBLIC_SUPABASE_URL
ENV BUN_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$BUN_PUBLIC_SUPABASE_PUBLISHABLE_KEY
ENV BUN_PUBLIC_API_URL=$BUN_PUBLIC_API_URL

RUN bun run build

# Stage 2 — serve with Nginx
FROM nginx:1.27-alpine AS runner

# Copy the compiled SPA
COPY --from=builder /app/dist /usr/share/nginx/html

# Nginx config: serve index.html for all routes (SPA fallback)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
