# PartyHub Frontend

The React + TypeScript web client for **PartyHub** — a real-time browser-based party game platform. This repository provides the shared frontend shell (routing, Keycloak OIDC authentication, and authenticated API client) that all game, profile, content, and stats screens plug into.

## Tech Stack
- **Framework:** React + TypeScript (Vite)
- **Routing:** `react-router-dom`
- **Authentication:** `oidc-client-ts` (Keycloak OIDC with Authorization Code + PKCE)
- **Container:** Multi-stage Docker build (`node:22-alpine` → `nginx:alpine`) with SPA fallback routing and `/health`

## Project Structure
```text
frontend/
├── .github/workflows/ci.yml   # Calls shared CI/CD workflow in Infrastructure
├── src/
│   ├── api/client.ts          # Shared fetch wrapper (attaches Bearer JWT to /api/*, handles 401)
│   ├── auth/
│   │   ├── oidcConfig.ts      # Keycloak OIDC UserManager configuration
│   │   └── AuthContext.tsx    # React auth provider (user, loading, login, logout)
│   ├── components/
│   │   ├── Layout.tsx         # Shared navigation bar and page outlet
│   │   └── ProtectedRoute.tsx # Auth guard for protected routes
│   ├── App.tsx                # Route definitions (/, /callback, /leaderboard, /history)
│   └── main.tsx               # App entry point
├── .env.example               # Local dev template (copy to .env.local)
├── .env.production            # Public K3s SPA config baked into Docker builds
├── Dockerfile                 # Multi-stage Node → Nginx build
└── nginx.conf                 # SPA fallback to index.html + GET /health
```

## Local Development

### Prerequisites
- Node.js 22+
- Local Keycloak (and backend stack) running via `Infrastructure/deploy/local` (`docker compose up -d`)

### Setup & Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create your local environment file (gitignored):
   ```bash
   cp .env.example .env.local
   ```
3. Start the Vite dev server on `http://localhost:5173`:
   ```bash
   npm run dev
   ```

### Local Test Accounts (Keycloak `partyhub` realm)
When running against `Infrastructure/deploy/local`, you can sign in with any of the pre-seeded users (password: `password`):
- `alice` (`player`)
- `bob` (`player`, `host`)
- `mod` (`player`, `moderator`)
- `boss` (`player`, `admin`)

## Environment Variables

| Variable | Local (`.env.local`) | Production (`.env.production`) | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_KEYCLOAK_AUTHORITY` | `http://localhost:8080/realms/partyhub` | `https://group-16-m7011e-ltu.se/auth/realms/partyhub` | Keycloak OIDC realm issuer URL |
| `VITE_KEYCLOAK_CLIENT_ID` | `partyhub-web` | `partyhub-web` | Public OIDC SPA client (PKCE S256, no secret) |
| `VITE_API_BASE_URL` | *(empty)* | *(empty)* | Optional API base URL; empty uses relative `/api/*` paths |

## Available Scripts
- `npm run dev` — Start Vite development server with HMR
- `npm run build` — Type-check (`tsc -b`) and build production bundle into `dist/`
- `npm run lint` — Run ESLint
- `npm run preview` — Preview the production build locally
- `npm test` — Run CI verification (`npm run build`)

## Docker & Deployment
Merging to `main` triggers `.github/workflows/ci.yml`, which calls `M7011E-PartyHub/Infrastructure/.github/workflows/service-ci.yml@main`:
1. Runs `npm ci` and `npm test`.
2. Builds the multi-stage Docker image (`nginx:alpine` listening on port `80` with `GET /health` and SPA fallback to `index.html`).
3. Pushes the image to `ghcr.io/m7011e-partyhub/frontend` and bumps the image tag in `Infrastructure/values/frontend.yaml`.
4. **Argo CD** automatically syncs the updated image to the `partyhub` namespace on K3s at `https://group-16-m7011e-ltu.se/`.
