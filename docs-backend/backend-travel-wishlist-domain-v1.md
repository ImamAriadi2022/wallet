# Backend Travel & Wishlist Domain v1.0 — NEXAI OS

## Domain Overview

Travel & Wishlist Domain mengelola perjalanan pengguna (Trip, Checklist, Research, Agenda, Review) dan wishlist (Wishlist, Links). Terintegrasi dengan Finance melalui saving mechanism.

---

## Entity Diagram

```
User (1) ──→ (N) Trip
User (1) ──→ (N) Wishlist

Trip (1) ──→ (N) TripChecklist
Trip (1) ──→ (N) TripResearch
Trip (1) ──→ (N) TripAgenda
Trip (1) ──→ (1) TripReview

Wishlist (1) ──→ (N) WishlistLink
```

---

## Business Rules

### Trip
- Setiap Trip dimiliki oleh satu User.
- Status lifecycle: PLANNING → SAVING → READY → ACTIVE → COMPLETED → CANCELLED.
- Budget digunakan sebagai target tabungan.
- `savedAmount` bertambah melalui endpoint `/api/trips/:id/save`.
- `actualExpense` mencatat pengeluaran aktual.

### TripChecklist
- Setiap Checklist dimiliki oleh satu Trip.
- Category: DOCUMENT, CLOTHING, ELECTRONIC, HEALTH, TRANSPORT, OTHER.

### TripResearch
- Setiap Research dimiliki oleh satu Trip.
- Type: TRAIN, BUS, FLIGHT, HOTEL, RENTAL, ATTRACTION, FOOD, OTHER.

### TripAgenda
- Setiap Agenda dimiliki oleh satu Trip.
- Diurutkan berdasarkan `agendaDate`.

### TripReview
- Satu Trip maksimal satu Review (1:1).
- Rating 1-5.

### Wishlist
- Status lifecycle: PLANNING → SAVING → READY_TO_BUY → PURCHASED → CANCELLED.
- `savedAmount` bertambah melalui endpoint `/api/wishlist/:id/save`.
- Jika `savedAmount >= currentPrice`, status dapat menjadi READY_TO_BUY.

### WishlistLink
- Satu Wishlist dapat memiliki banyak link.
- Platform: TOKOPEDIA, SHOPEE, LAZADA, BLIBLI, TIKTOKSHOP, OFFLINE_STORE, OTHER.

### Finance Integration
- Travel Saving: kurangi `Account.balance`, tambah `Trip.savedAmount`, buat `Transaction` otomatis (category: TRAVEL_SAVING).
- Wishlist Saving: kurangi `Account.balance`, tambah `Wishlist.savedAmount`, buat `Transaction` otomatis (category: WISHLIST_SAVING).

---

## API Documentation

Semua endpoint wajib **Auth Guard (Bearer JWT)**.

### Trips

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trips` | List all trips |
| POST | `/api/trips` | Create trip |
| GET | `/api/trips/:id` | Get trip detail (with checklists, research, agendas, review) |
| PUT | `/api/trips/:id` | Update trip |
| DELETE | `/api/trips/:id` | Delete trip |
| POST | `/api/trips/:id/save` | Travel saving (finance integration) |
| GET | `/api/trips/summary` | Travel summary |
| GET | `/api/trips/:id/budget-analysis` | Budget analysis |

### Trip Checklist

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trips/:id/checklist` | List checklist items |
| POST | `/api/trips/:id/checklist` | Create checklist item |
| PUT | `/api/trips/checklist/:id?tripId=` | Update checklist item |
| DELETE | `/api/trips/checklist/:id?tripId=` | Delete checklist item |

### Trip Research

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trips/:id/research` | List research items |
| POST | `/api/trips/:id/research` | Create research item |
| PUT | `/api/trips/research/:id?tripId=` | Update research item |
| DELETE | `/api/trips/research/:id?tripId=` | Delete research item |

### Trip Agenda

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trips/:id/agenda` | List agenda items |
| POST | `/api/trips/:id/agenda` | Create agenda item |
| PUT | `/api/trips/agenda/:id?tripId=` | Update agenda item |
| DELETE | `/api/trips/agenda/:id?tripId=` | Delete agenda item |

### Trip Review

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trips/:id/review` | Get review |
| POST | `/api/trips/:id/review` | Create/upsert review |
| PUT | `/api/trips/review/:id?tripId=` | Update review (upsert) |
| DELETE | `/api/trips/review/:id?tripId=` | Delete review |

### Wishlist

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wishlist` | List all wishlist items |
| POST | `/api/wishlist` | Create wishlist item |
| GET | `/api/wishlist/:id` | Get wishlist detail |
| PUT | `/api/wishlist/:id` | Update wishlist |
| DELETE | `/api/wishlist/:id` | Delete wishlist |
| POST | `/api/wishlist/:id/save` | Wishlist saving (finance integration) |
| GET | `/api/wishlist/summary` | Wishlist summary |

### Wishlist Links

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wishlist/:id/links` | List links |
| POST | `/api/wishlist/:id/links` | Create link |
| PUT | `/api/wishlist/links/:id?wishlistId=` | Update link |
| DELETE | `/api/wishlist/links/:id?wishlistId=` | Delete link |

---

## Travel Saving Flow

```
POST /api/trips/:id/save
Payload: { amount, accountId }

1. Validasi Trip ownership
2. Validasi Account ownership
3. Cek Account.balance >= amount
4. Prisma $transaction:
   a. Account.balance -= amount
   b. Trip.savedAmount += amount
   c. Create Transaction (type: EXPENSE, category: TRAVEL_SAVING)
```

## Wishlist Saving Flow

```
POST /api/wishlist/:id/save
Payload: { amount, accountId }

1. Validasi Wishlist ownership
2. Validasi Account ownership
3. Cek Account.balance >= amount
4. Prisma $transaction:
   a. Account.balance -= amount
   b. Wishlist.savedAmount += amount
   c. Create Transaction (type: EXPENSE, category: WISHLIST_SAVING)
```

---

## Summary Endpoints

### Travel Summary
**GET** `/api/trips/summary`
```json
{
  "totalTrips": 5,
  "activeTrips": 2,
  "completedTrips": 1,
  "totalBudget": 25000000,
  "totalSaved": 10000000,
  "totalSpent": 8000000,
  "upcomingTrips": [...]
}
```

### Wishlist Summary
**GET** `/api/wishlist/summary`
```json
{
  "totalWishlist": 3,
  "readyToBuy": 1,
  "purchased": 0,
  "totalTargetValue": 50000000,
  "totalSaved": 15000000,
  "highestPriority": "HIGH",
  "highestPriorityCount": 2
}
```

### Budget Analysis
**GET** `/api/trips/:id/budget-analysis`
```json
{
  "budget": 5000000,
  "saved": 2000000,
  "spent": 3000000,
  "usagePercent": 60,
  "remainingBudget": 2000000,
  "isOverBudget": false,
  "savingsProgress": 40,
  "remainingToSave": 3000000,
  "status": "WARNING"
}
```

---

## Repository Architecture

| Repository | Methods |
|------------|---------|
| TripRepository | findAllByUserId, findByIdAndUser (with includes) |
| TripChecklistRepository | findByTripId, findByIdAndTrip |
| TripResearchRepository | findByTripId, findByIdAndTrip |
| TripAgendaRepository | findByTripId, findByIdAndTrip |
| TripReviewRepository | findByTripId, findByIdAndTrip, upsertByTripId |
| WishlistRepository | findAllByUserId (with links), findByIdAndUser |
| WishlistLinkRepository | findByWishlistId, findByIdAndWishlist |

---

## Service Architecture

| Service | Key Methods |
|---------|-------------|
| TripService | CRUD, save (atomic via $transaction) |
| TripChecklistService | getAllByTrip, create, update, delete |
| TripResearchService | getAllByTrip, create, update, delete |
| TripAgendaService | getAllByTrip, create, update, delete |
| TripReviewService | getByTrip, upsert, delete |
| WishlistService | CRUD, save (atomic via $transaction) |
| WishlistLinkService | getAllByWishlist, create, update, delete |
| TravelSummaryService | getSummary (aggregate) |
| BudgetAnalysisService | analyzeTrip (usage %, status) |

---

## Validation Rules

| Schema | Key Validations |
|--------|----------------|
| TripSchema | title required, status enum (6 values), budget >= 0 |
| TripChecklistSchema | title required, category enum (6 values) |
| TripResearchSchema | title required, type enum (8 values), price >= 0 |
| TripAgendaSchema | title required |
| TripReviewSchema | rating 1-5 |
| WishlistSchema | title required, priority enum (4 values), status enum (5 values) |
| WishlistLinkSchema | platform enum (7 values), url required |
| TripSavingSchema | amount > 0, accountId UUID |
| WishlistSavingSchema | amount > 0, accountId UUID |

---

## File Structure

```
src/server/
  repositories/
    trip.repository.ts
    trip-checklist.repository.ts
    trip-research.repository.ts
    trip-agenda.repository.ts
    trip-review.repository.ts
    wishlist.repository.ts
    wishlist-link.repository.ts
  services/
    trip.service.ts
    trip-checklist.service.ts
    trip-research.service.ts
    trip-agenda.service.ts
    trip-review.service.ts
    wishlist.service.ts
    wishlist-link.service.ts
    travel-summary.service.ts
    budget-analysis.service.ts
  validators/
    travel-wishlist.validator.ts
src/app/api/
  trips/route.ts (GET, POST)
  trips/summary/route.ts (GET)
  trips/[id]/route.ts (GET, PUT, DELETE)
  trips/[id]/save/route.ts (POST)
  trips/[id]/checklist/route.ts (GET, POST)
  trips/checklist/[id]/route.ts (PUT, DELETE)
  trips/[id]/research/route.ts (GET, POST)
  trips/research/[id]/route.ts (PUT, DELETE)
  trips/[id]/agenda/route.ts (GET, POST)
  trips/agenda/[id]/route.ts (PUT, DELETE)
  trips/[id]/review/route.ts (GET, POST)
  trips/review/[id]/route.ts (PUT, DELETE)
  trips/[id]/budget-analysis/route.ts (GET)
  wishlist/route.ts (GET, POST)
  wishlist/summary/route.ts (GET)
  wishlist/[id]/route.ts (GET, PUT, DELETE)
  wishlist/[id]/save/route.ts (POST)
  wishlist/[id]/links/route.ts (GET, POST)
  wishlist/links/[id]/route.ts (PUT, DELETE)
```

---

## Future Integrations
- AI Travel Planner (generate itinerary, budget, checklist)
- AI Budget Analysis (smart savings recommendations)
- Team trip sharing
- Public trip sharing
- Recurring travel saving
- Wishlist price tracking
- Wishlist → Goal linking
