# Domain Validation Fix Report v1

## API Route Path Corrections

| Domain | Frontend File | Incorrect Route | Correct Route |
|--------|---------------|-----------------|---------------|
| Finance | `FinanceContext.tsx` | `/api/transactions` | `/api/finance/transactions` |
| Finance | `FinanceContext.tsx` | `/api/accounts` | `/api/finance/accounts` |
| Finance | `FinanceContext.tsx` | `/api/holdings` | `/api/finance/holdings` |
| Finance | `FinanceContext.tsx` | `/api/debts` | `/api/finance/debts` |
| Wishlist | `WishlistContext.tsx` | `/api/wishlists` | `/api/wishlist` |
| Admin | `AdminContext.tsx` | `/api/feedback` | `/api/admin/feedback` |
| AI | `ai/page.tsx` | `/api/ai/roadmap` | `/api/ai/execute` |

## Frontend Null Safety Improvements

### FinanceContext.tsx
- All 10 API callback functions updated with proper null checks
- Replaced `res.data!` non-null assertions with `res.data != null` guard + `as` casting

### TasksContext.tsx
- All 6 API callback functions updated
- Replaced `res.data!` with safe null check pattern

### WishlistContext.tsx
- All 3 API callback functions updated
- Replaced `res.data!` with safe null check pattern

## Auth Domain Fixes

### Login Flow
- Request payload field `email` → `usernameOrEmail` (matches backend Zod)

### Registration Flow
- Response parsing hardened with null checks on `accessToken` and `user`

### Profile Update
- Request payload now maps `name` → `fullName`
- Only sends bio/avatar/name fields (not entire UserProfile)

### Session Restore (initAuth)
- Response type corrected to extract nested `user` field
- No longer corrupts user state with backend metadata

## Travel Domain Fixes

### Empty State Handling
- Added null fallback for `selectedTrip` when no trips exist
- Added empty state UI (Plane icon + message)
- Prevents cascade of 100+ property access errors

### Checklist/Research/Agenda Access
- Removed non-null assertion on `selectedTrip.agenda!`
- Uses type assertion `as TravelAgendaItem[]` for TypeScript compliance

## Remaining Items
- Backend routes for `/api/projects`, `/api/testimonials`, and `/api/reminders` need to be created
- Full type alignment between frontend and backend still pending (DTO mapper layer recommended)
- Production build blocked by VPS memory constraints
