# Rina's Closet (`ree-scloset`)

Boutique ERP + public storefront. Frontend is Vite/React; API is Express + Prisma + Postgres.

## Deploy layout

| Piece | Host | Source |
| --- | --- | --- |
| Frontend | [Vercel](https://vercel.com) | this repo, project root |
| Backend | [Render](https://render.com) free web service | `backend/` via `render.yaml` |
| Database | [Neon](https://console.neon.tech) free Postgres | `DATABASE_URL` on Render |

Do not put `backend/.env` in git. Use dashboard env vars.

### 1. Database (Neon)

1. Create a project and copy the pooled connection string.
2. It must include `sslmode=require`.

### 2. Backend (Render)

1. New account → **New → Blueprint** (or Web Service) from `https://github.com/agrav2445-max/ree-scloset`.
2. Render reads `render.yaml`: root `backend`, build `npm install && npm run build`, start `npm run start:prod` (runs migrations then `node dist/index.js`).
3. Set env vars:

| Key | Value |
| --- | --- |
| `DATABASE_URL` | Neon connection string |
| `JWT_SECRET` | long random string (or let Render generate it) |
| `FRONTEND_ORIGIN` | your Vercel URL, e.g. `https://ree-scloset.vercel.app` (comma-separate extra origins) |
| `NODE_VERSION` | `20` |

4. After the first deploy, note the API URL, e.g. `https://rinas-closet-api.onrender.com`. Health check: `/api/health`.

Free Render web services sleep when idle; the first request after sleep can take ~50s.

### 3. Frontend (Vercel)

1. Import `agrav2445-max/ree-scloset`.
2. Framework: Vite. Build: `npm run build`. Output: `dist`. Root: `.`
3. Environment variable:

| Key | Value |
| --- | --- |
| `VITE_API_URL` | `https://YOUR-RENDER-SERVICE.onrender.com/api` |

4. Redeploy after changing env vars (Vite inlines them at build time).
5. Put the Vercel URL into Render `FRONTEND_ORIGIN`, then redeploy the API.

### Local

```sh
# API
cd backend && cp .env.example .env && npm install && npx prisma migrate deploy && npm run dev

# Storefront (another terminal)
npm install && npm run dev
```

Frontend: http://localhost:8082 · API: http://localhost:5000
