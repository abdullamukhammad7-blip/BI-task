# Running BI Task Starter

## Prerequisites
- Node.js 18+
- PostgreSQL 14+ (or use SQLite by setting `DB_CLIENT=sqlite3`)
- pnpm / npm / yarn (examples use npm)

## Backend
1. `cd backend`
2. `cp .env.example .env` and fill DB + secrets
3. `npm install`
4. Run migrations: `npm run migrate`
5. (Optional) seed demo data: `npm run seed`
6. Start API: `npm run dev`

API runs at `http://localhost:4000`.

## Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

App runs at `http://localhost:5173` and proxies `/api` to the backend.

## Demo Credentials
After seeding you can login with:
- `manager@demo.com` / `Password123!`
- `employee@demo.com` / `Password123!`

## Common Issues
- **knex: command not found** → install globally `npm i -g knex` or run via `npx knex ...`
- **Postgres uuid error** → ensure extension `pgcrypto` enabled (migration handles automatically if permissions allow)
- **CORS blocked** → keep backend running with default config or update `cors` settings in `src/app.js`.
