# Deployment Guide

Deploy the Property Listing platform using free-tier services: Neon (PostgreSQL), Render (API), and Vercel (Frontend).

---

## 1. Database — Neon (Free Tier)

1. Sign up at [neon.tech](https://neon.tech)
2. Create a new project → choose a region close to your Render deployment
3. Copy the connection string (format: `postgresql://user:pass@host/dbname?sslmode=require`)
4. Run migrations against the hosted DB:

```bash
cd backend
DATABASE_URL="your-neon-connection-string" npx prisma migrate deploy
DATABASE_URL="your-neon-connection-string" npx prisma db seed
```

---

## 2. Backend API — Render (Free Tier)

1. Push your repo to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Configure:

| Setting | Value |
|---------|-------|
| **Root Directory** | `backend` |
| **Build Command** | `npm install && npx prisma generate && npm run build` |
| **Start Command** | `node dist/main.js` |
| **Environment** | Node |

5. Add environment variables:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Neon connection string |
| `JWT_SECRET` | A strong random secret (use `openssl rand -hex 32`) |
| `JWT_EXPIRES_IN` | `7d` |
| `FRONTEND_URL` | Your Vercel frontend URL (after step 3) |
| `PORT` | `3000` |

6. Deploy. Note the service URL (e.g., `https://your-api.onrender.com`)

---

## 3. Frontend — Vercel (Free Tier)

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Configure:

| Setting | Value |
|---------|-------|
| **Root Directory** | `frontend` |
| **Framework Preset** | Vite |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

4. Add environment variable:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://your-api.onrender.com/api` |

5. Deploy

---

## 4. Post-Deployment

1. Update `FRONTEND_URL` on Render to match your Vercel domain
2. Update the live URLs in `README.md`
3. Verify:
   - Swagger docs at `https://your-api.onrender.com/api/docs`
   - Frontend loads and can login with seeded credentials
   - Listings display, filters work, enquiry form submits

---

## Troubleshooting

- **CORS errors:** Ensure `FRONTEND_URL` on Render matches exactly (including `https://`)
- **Database connection:** Neon requires SSL — the connection string should include `?sslmode=require`
- **Cold starts:** Render free tier sleeps after 15 min of inactivity. First request may take ~30s
- **Prisma generate:** Must run during build on Render (included in build command above)
