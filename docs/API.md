# API Reference

Base URL: `http://localhost:3000/api`

All endpoints return JSON. Errors use format: `{ statusCode, message, error }`.

---

## Auth

### POST /api/auth/register

Create a new user account.

- **Auth:** None
- **Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "role": "AGENT"
}
```
- **Response:** `201`
```json
{
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "AGENT", "createdAt": "...", "updatedAt": "..." },
  "accessToken": "eyJhbGci..."
}
```
- **Errors:** `409` Email already registered, `400` Validation error

### POST /api/auth/login

- **Auth:** None
- **Body:**
```json
{ "email": "agent1@example.com", "password": "Password123!" }
```
- **Response:** `200` — same shape as register
- **Errors:** `401` Invalid credentials

### GET /api/auth/me

- **Auth:** Bearer token (any role)
- **Response:** `200`
```json
{ "user": { "id": "...", "name": "...", "email": "...", "role": "AGENT", ... } }
```
- **Errors:** `401` Unauthorized

---

## Properties

### GET /api/properties

List properties with filters and pagination. **Public.**

- **Query Params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `location` | string | — | Case-insensitive partial match |
| `bhk` | int | — | Exact match |
| `minPrice` | int | — | Minimum price |
| `maxPrice` | int | — | Maximum price |
| `listingType` | `SALE`/`RENT` | — | Filter by listing type |
| `propertyType` | `APARTMENT`/`HOUSE`/`VILLA`/`PLOT` | — | Filter by property type |
| `page` | int | 1 | Page number |
| `limit` | int | 10 | Items per page |
| `sortBy` | `price`/`createdAt` | `createdAt` | Sort field |
| `order` | `asc`/`desc` | `desc` | Sort direction |

- **Response:** `200`
```json
{
  "data": [{ "id": "...", "title": "...", ... }],
  "meta": { "page": 1, "limit": 10, "total": 8, "totalPages": 1 }
}
```

### GET /api/properties/mine

Agent's own listings. **Auth: AGENT only.**

- **Response:** `200` — array of properties with `_count.enquiries`

### GET /api/properties/:id

Single property detail. **Public.**

- **Response:** `200` — property with `agent: { id, name, email }`
- **Errors:** `404` Property not found

### POST /api/properties

Create a property. **Auth: AGENT only.**

- **Body:**
```json
{
  "title": "Modern 2BHK",
  "description": "Spacious apartment...",
  "location": "Bandra, Mumbai",
  "price": 15000000,
  "bhk": 2,
  "propertyType": "APARTMENT",
  "listingType": "SALE",
  "areaSqft": 1100,
  "images": ["https://example.com/img.jpg"]
}
```
- **Response:** `201` — created property
- **Errors:** `400` Validation, `401` Unauthorized, `403` Not an agent

### PATCH /api/properties/:id

Update a property. **Auth: AGENT, owner only.**

- **Body:** Partial property fields
- **Response:** `200` — updated property
- **Errors:** `403` Not owner, `404` Not found

### DELETE /api/properties/:id

Delete a property. **Auth: AGENT, owner only.**

- **Response:** `200` `{ "message": "Property deleted successfully" }`
- **Errors:** `403` Not owner, `404` Not found

---

## Enquiries

### POST /api/properties/:id/enquiries

Submit an enquiry. **Public** (rate-limited: 5/min/IP).

If a valid Bearer token for a SEEKER is provided, `seekerId` is set.

- **Body:**
```json
{
  "name": "Amit Kumar",
  "email": "amit@example.com",
  "phone": "+91-9876543210",
  "message": "Interested in this property"
}
```
- **Response:** `201` — created enquiry
- **Errors:** `404` Property not found, `429` Too many requests

### GET /api/enquiries

List enquiries on agent's own properties. **Auth: AGENT only.**

- **Query Params:** `propertyId` (optional) — filter by property
- **Response:** `200` — array of enquiries with `property` and `seeker` includes
