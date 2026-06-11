# Architecture

## System Overview

```
┌─────────────┐       ┌───────────────┐       ┌────────────┐
│   Frontend   │──────▶│  NestJS API   │──────▶│ PostgreSQL │
│  React/Vite  │◀──────│  (Express)    │◀──────│  (Prisma)  │
│  :5173       │       │  :3000        │       │  :5432     │
└─────────────┘       └───────────────┘       └────────────┘
```

## Repository Structure

```
property-listing/
├── backend/
│   ├── prisma/              # Schema, migrations, seed
│   ├── src/
│   │   ├── auth/            # Register, login, JWT strategy
│   │   ├── users/           # Users module
│   │   ├── properties/      # CRUD + search/filter/pagination
│   │   ├── enquiries/       # Submit + list enquiries
│   │   ├── prisma/          # PrismaService (global)
│   │   ├── common/
│   │   │   ├── guards/      # JwtAuthGuard, RolesGuard, OptionalJwtAuthGuard
│   │   │   ├── decorators/  # @Roles(), @CurrentUser()
│   │   │   └── filters/     # GlobalExceptionFilter
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, ProtectedRoute, PropertyForm
│   │   ├── context/         # AuthContext
│   │   ├── lib/             # Axios instance, types
│   │   ├── pages/           # Listings, PropertyDetail, Login, Register
│   │   │   └── dashboard/   # Dashboard, NewProperty, EditProperty, Enquiries
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── postman/                 # Collection + environment
├── docs/                    # This folder
└── README.md
```

## Request Lifecycle

1. Client sends HTTP request to NestJS API
2. Global `ValidationPipe` validates request body against DTO
3. `ThrottlerGuard` checks rate limits (global + per-endpoint overrides)
4. Route-specific guards run: `JwtAuthGuard` → `RolesGuard`
5. Controller method executes, delegates to service
6. Service uses `PrismaService` for database operations
7. Response returned; `GlobalExceptionFilter` catches any errors

## Authentication / JWT Flow

```
Register/Login
    │
    ▼
┌─────────────────┐
│ AuthService      │
│ - hash password  │
│ - verify creds   │
│ - sign JWT       │
└────────┬────────┘
         │
         ▼
  { user, accessToken }
         │
         ▼
┌─────────────────┐
│ Client stores    │
│ token in         │
│ localStorage     │
└────────┬────────┘
         │
         ▼  (subsequent requests)
┌─────────────────┐
│ Axios interceptor│
│ adds Bearer token│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ JwtStrategy      │
│ - extract token  │
│ - verify + decode│
│ - load user      │
└────────┬────────┘
         │
         ▼
  request.user populated
         │
         ▼
┌─────────────────┐
│ RolesGuard       │
│ - check role     │
│ - allow/deny     │
└─────────────────┘
```

## Key Design Decisions

- **Global PrismaModule**: Marked `@Global()` so all modules can inject `PrismaService` without importing
- **Explicit Prisma select**: Password hash is excluded at the query level, not via serialization
- **OptionalJwtAuthGuard**: For the enquiry endpoint — extracts user if token exists, but doesn't reject anonymous requests
- **URL-synced filters**: Frontend keeps search/filter state in URL query params for shareability
- **TanStack Query**: Handles caching, deduplication, and background refetching for all API calls
