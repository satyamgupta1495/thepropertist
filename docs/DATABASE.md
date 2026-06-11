# Database Schema

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Property : "lists"
    User ||--o{ Enquiry : "submits"
    Property ||--o{ Enquiry : "receives"

    User {
        string id PK "cuid()"
        string name
        string email UK
        string passwordHash
        Role role "AGENT | SEEKER"
        datetime createdAt
        datetime updatedAt
    }

    Property {
        string id PK "cuid()"
        string title
        string description
        string location
        int price
        int bhk
        PropertyType propertyType "APARTMENT | HOUSE | VILLA | PLOT"
        ListingType listingType "SALE | RENT"
        int areaSqft "nullable"
        string[] images
        string agentId FK
        datetime createdAt
        datetime updatedAt
    }

    Enquiry {
        string id PK "cuid()"
        string propertyId FK
        string name
        string email
        string phone
        string message
        string seekerId FK "nullable"
        datetime createdAt
    }
```

## Models

### User
- Primary key: `id` (CUID)
- Unique constraint: `email`
- `passwordHash` is **never** returned in API responses
- `role` determines access: `AGENT` can manage listings, `SEEKER` gets linked to enquiries

### Property
- Owned by one `User` (agent) via `agentId`
- `images` stored as a PostgreSQL text array
- `areaSqft` is nullable (e.g., for plots priced per unit)

### Enquiry
- Always linked to a `Property` via `propertyId` (cascade delete)
- `seekerId` is nullable — set only when an authenticated SEEKER submits
- Anonymous enquiries have `seekerId = null`

## Indexes

| Table | Column(s) | Purpose |
|-------|-----------|---------|
| Property | `location` | Fast location-based search |
| Property | `bhk` | Filter by bedroom count |
| Property | `price` | Range queries (min/max price) |
| User | `email` | Unique constraint (auto-indexed) |

## Enums

- **Role**: `AGENT`, `SEEKER`
- **PropertyType**: `APARTMENT`, `HOUSE`, `VILLA`, `PLOT`
- **ListingType**: `SALE`, `RENT`
