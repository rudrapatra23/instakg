# Chatty — Instagram Comment-to-DM Automation

A mini ManyChat-style tool that automatically sends DMs to anyone who comments on your Instagram posts. Built with Bun, Hono, React 19, Tailwind CSS, Supabase, and the Meta Graph API.

---

## 🏗 Architecture

```
instakg/
├── backend/      Hono API server (Bun · port 3001)
├── frontend/     React 19 SPA     (Nginx · port 3000)
└── supabase/     DB migrations
```

---

## 🐳 Docker — Quick Start (recommended)

### 1. Clone the repo

```bash
git clone https://github.com/rudrapatra23/instakg.git
cd instakg
```

### 2. Configure environment variables

```bash
cp .env.example .env
# Open .env and fill in every value (Supabase, Meta OAuth, encryption key, URLs)
```

### 3. Build and run

```bash
docker compose up --build
```

| Service  | URL                   |
|----------|-----------------------|
| Frontend | http://localhost:3000 |
| Backend  | http://localhost:3001 |

### 4. Run database migrations (first time only)

```bash
docker compose exec backend bun run db:migrate
```

### Stop

```bash
docker compose down
```

---

## 🔑 Environment Variables

Copy `.env.example` → `.env`. All variables are required unless a default is shown.

| Variable | Where used | Notes |
|---|---|---|
| `DATABASE_URL` | backend | Supabase Postgres connection string |
| `SUPABASE_URL` | backend + frontend | Your Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | backend | Supabase anon key |
| `SUPABASE_SECRET_KEY` | backend | Supabase service-role key |
| `SUPABASE_JWKS_URL` | backend | JWT verification endpoint |
| `META_APP_ID` | backend | Meta app ID |
| `META_APP_SECRET` | backend | Meta app secret |
| `META_LOGIN_CONFIG_ID` | backend | Unified Login config ID |
| `META_REDIRECT_URI` | backend | OAuth callback URL (must match Meta app settings) |
| `META_API_VERSION` | backend | default `v27.0` |
| `TOKEN_ENCRYPTION_KEY` | backend | 32-byte hex — `openssl rand -hex 32` |
| `FRONTEND_URL` | backend | Public URL of the frontend (CORS allow-list) |
| `BUN_PUBLIC_SUPABASE_URL` | frontend build | Baked into the JS bundle |
| `BUN_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | frontend build | Baked into the JS bundle |
| `BUN_PUBLIC_API_URL` | frontend build | Backend URL seen by the browser |

---

## 💻 Local Development (without Docker)

**Backend**

```bash
cd backend
cp .env.example .env   # fill in values
bun install
bun run db:migrate
bun run dev            # hot-reload on port 3001
```

**Frontend**

```bash
cd frontend
cp .env.example .env   # fill in values
bun install
bun run dev            # hot-reload on port 3000
```

---

## 🚀 Production Deployment Tips

- Set `FRONTEND_URL` to your real domain so the backend CORS header is correct.
- Set `BUN_PUBLIC_API_URL` to the public backend URL (e.g. `https://api.yourdomain.com`).
- Put both services behind a reverse proxy (Nginx, Caddy, Traefik) with TLS.
- Update `META_REDIRECT_URI` in your Meta app dashboard to match the production callback URL.

---

## Tech Stack

- **Runtime**: [Bun](https://bun.sh) ≥ 1.3
- **Backend**: [Hono](https://hono.dev) · [Drizzle ORM](https://orm.drizzle.team) · PostgreSQL (Supabase)
- **Frontend**: React 19 · TypeScript · Tailwind CSS v4 · Radix UI · shadcn/ui
- **Auth**: [Supabase Auth](https://supabase.com/auth)
- **HTTP Client**: Axios (centralised instance with Bearer interceptor)
