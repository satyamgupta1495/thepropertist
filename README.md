# Property Listing Platform

A full-stack property listing platform (real-estate portal) built with NestJS + React. Agents can list properties, seekers can browse and enquire.

> **Note:** The backend is built with NestJS, which runs on **Node.js + Express** under the hood (default adapter).

## Live Demo

**🔗 [https://thepropertist.youhealrehab.com/](https://thepropertist.youhealrehab.com/)**

### Demo Accounts

All seeded users share the password: **`Password123!`**

| Email | Role | Properties |
|-------|------|------------|
| `agent1@example.com` | AGENT | 6 listings |
| `agent2@example.com` | AGENT | 6 listings |
| `seeker@example.com` | SEEKER | — |

Seed creates **12 properties**, **~48 enquiries**, and **~250 property views** spread over 6 months for realistic analytics data.

## Features

- **Public listings** with search by location, filters (BHK, price range, property type, listing type), sorting, and pagination
- **Property detail** pages with enquiry forms
- **JWT authentication** with role-based access (Agent / Seeker)
- **Agent dashboard** to manage own listings (CRUD) and view received enquiries
- **Analytics dashboard** with Chart.js — KPI cards, trends, property/listing breakdowns, conversion metrics
- **Rate-limited** enquiry submissions (5/min per IP)
- **Optional seeker attribution** — logged-in seekers are linked to their enquiries
- **Swagger API docs** at `/api/docs`
- **Postman collection** with auto-token capture

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | NestJS (Express) + TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT (`@nestjs/passport` + `passport-jwt`) + bcrypt |
| Validation | `class-validator` + `class-transformer` |
| API Docs | Swagger (`@nestjs/swagger`) |
| Rate Limiting | `@nestjs/throttler` |
| Frontend | React + TypeScript (Vite) |
| Styling | Tailwind CSS |
| Charts | Chart.js + react-chartjs-2 |
| State/Data | TanStack Query, React Hook Form + Zod, Axios |

## Prerequisites

- Node.js >= 18
- PostgreSQL (running locally or remote)
- npm

## Local Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd property-listing
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

Backend runs at `http://localhost:3000`. Swagger docs at `http://localhost:3000/api/docs`.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | — |
| `JWT_SECRET` | Secret key for JWT signing | — |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |
| `FRONTEND_URL` | Frontend origin for CORS | `http://localhost:5173` |
| `PORT` | Server port | `3000` |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:3000/api` |

## Migrations & Seed

```bash
cd backend
npx prisma migrate dev        # Apply migrations
npx prisma db seed             # Seed test data
npx prisma studio              # Browse data (optional)
```

## Postman Collection

1. Import `postman/PropertyListing.postman_collection.json` into Postman
2. Import `postman/PropertyListing.postman_environment.json` as environment
3. Select the "Property Listing - Local" environment
4. Run "Login as Agent" — the token is auto-saved to `{{accessToken}}`
5. All protected requests use `{{accessToken}}` in the Authorization header

## API Documentation

- **Swagger UI:** `http://localhost:3000/api/docs` (when backend is running)
- **Full endpoint reference:** [docs/API.md](docs/API.md)
- **Architecture:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- **Database schema:** [docs/DATABASE.md](docs/DATABASE.md)
- **Deployment guide:** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

## Live Deployment

| Service | URL |
|---------|-----|
| Frontend | [https://thepropertist.youhealrehab.com/](https://thepropertist.youhealrehab.com/) |
