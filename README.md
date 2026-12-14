# ShopStack — Full-stack Ecommerce

React + TypeScript frontend and Express + Prisma + PostgreSQL backend.

**Features:** JWT auth (access + refresh) · product catalog with search, filters & sort · cart · checkout with transactional stock decrement · order history with user cancel · admin product / category management · view all orders · update order status · rate limiting · profile name update

## Quick start (local)

### Option A – Docker for DB + API, local frontend
```bash
cp .env.example .env
docker compose up --build        # Postgres + API on :4000

cd frontend
cp .env.example .env
npm install
npm run dev                      # http://localhost:5173
```

### Option B – Everything local
```bash
docker compose up -d db

cd backend
cp .env.example .env
npm install
npx prisma db push
npm run db:seed
npm run dev

cd ../frontend
npm install
npm run dev
```

### Demo accounts
| Role  | Email               | Password    |
|-------|---------------------|-------------|
| Admin | admin@example.com   | Admin@123   |
| User  | user@example.com    | User@1234   |

## Deploy for free (recommended)

**Stack:** Neon (Postgres) + Render (API) + Vercel (frontend)

### 1. Database — Neon
1. Sign up at [neon.tech](https://neon.tech) and create a project.
2. Copy the **connection string** (prefer the non-pooler / direct URL if Prisma migrate complains; add `?sslmode=require` if missing).
3. Keep it handy as `DATABASE_URL`.

### 2. Backend — Render
1. Push this repo to GitHub.
2. On [render.com](https://render.com) → **New** → **Web Service** → connect the repo.
3. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install && npx prisma generate && npm run build`
   - **Start Command:** `npx prisma db push && npx tsx prisma/seed.ts && npm start`
   - **Instance type:** Free
4. Environment variables:
   - `DATABASE_URL` = Neon connection string
   - `JWT_ACCESS_SECRET` = long random string
   - `JWT_REFRESH_SECRET` = another long random string
   - `CLIENT_URL` = your Vercel URL (set after step 3, e.g. `https://shopstack.vercel.app`)
   - `NODE_ENV` = `production`
   - `PORT` = `4000` (Render sets this automatically; optional)
5. Deploy. Note the service URL, e.g. `https://shopstack-api.onrender.com`.
6. Open `https://YOUR-API.onrender.com/api/health` — should return `{ "ok": true, ... }`.

> Free Render services **sleep after ~15 minutes** idle; the first request after sleep can take 30–60s.

Alternatively use the included `render.yaml` Blueprint (still set `DATABASE_URL` and `CLIENT_URL` manually).

### 3. Frontend — Vercel
1. On [vercel.com](https://vercel.com) → **Add New Project** → import the same GitHub repo.
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build` (default)
   - **Output Directory:** `dist`
3. Environment variable:
   - `VITE_API_URL` = `https://YOUR-API.onrender.com` (**no** trailing slash, **no** `/api`)
4. Deploy. Open the site and log in with the demo accounts.

### 4. Wire CORS
Set backend `CLIENT_URL` to the exact Vercel origin (no trailing slash) and redeploy the API if needed.

## API overview
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/refresh` | public (rate-limited) |
| GET / PATCH | `/api/auth/me` | user |
| GET | `/api/products?search&category&minPrice&maxPrice&sort&page&limit` | public |
| GET | `/api/products/:id` | public |
| POST/PUT/DELETE | `/api/products[/:id]` | admin |
| GET | `/api/categories` | public |
| POST/PUT/DELETE | `/api/categories[/:id]` | admin |
| GET/POST | `/api/cart` | user |
| DELETE | `/api/cart`, `/api/cart/:productId` | user |
| POST/GET | `/api/orders` | user |
| POST | `/api/orders/:id/cancel` | user (PENDING only) |
| GET | `/api/orders/all` | admin |
| PUT | `/api/orders/:id/status` | admin |

**Product `sort`:** `newest` · `price_asc` · `price_desc` · `name`

## Project structure
```
ecommerce/
├── frontend/          # Vite + React
│   └── vercel.json    # SPA rewrites for React Router
├── backend/           # Express + Prisma
├── render.yaml        # Optional Render Blueprint
├── docker-compose.yml
└── .env.example
```

## Notes
- Seed uses upserts — safe to run on every deploy for a demo store.
- Change default JWT secrets and demo passwords before any real use.
- Further ideas: Stripe, image upload, refresh-token revocation, automated tests.
