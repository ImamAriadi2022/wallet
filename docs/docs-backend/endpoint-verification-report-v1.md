# Endpoint Verification Report — Phase 13.6 M4

## Summary
153 API endpoints defined across 12 domains. **18 critical routing issues found** that will cause 404 errors at runtime.

## Legend
- ✅ Route file exists
- ❌ Route file MISSING
- ⚠️ Path MISMATCH (frontend calls wrong URL)

## CRITICAL PATH MISMATCHES

| Frontend Calls | Actual Route | Issue |
|---------------|-------------|-------|
| `/api/accounts` | `/api/finance/accounts` | Missing `/finance/` prefix |
| `/api/accounts/:id` | `/api/finance/accounts/[id]` | Missing `/finance/` prefix |
| `/api/transactions` | `/api/finance/transactions` | Missing `/finance/` prefix |
| `/api/transactions/:id` | `/api/finance/transactions/[id]` | Missing `/finance/` prefix |
| `/api/holdings` | `/api/finance/holdings` | Missing `/finance/` prefix |
| `/api/holdings/:id` | `/api/finance/holdings/[id]` | Missing `/finance/` prefix |
| `/api/debts` | `/api/finance/debts` | Missing `/finance/` prefix |
| `/api/debts/:id` | `/api/finance/debts/[id]` | Missing `/finance/` prefix |
| `/api/wishlists` | `/api/wishlist` | Plural vs singular |
| `/api/wishlists/:id` | `/api/wishlist/[id]` | Plural vs singular |

## MISSING ROUTE HANDLERS

| Endpoint | Purpose |
|----------|---------|
| `PUT /api/goals/:id/progress` | Goal progress update |
| `PUT /api/goals/:id/milestones/:mId/toggle` | Milestone toggle |
| `PUT /api/tasks/:id/status` | Task status update |
| `POST /api/trips/:id/expenses` | Trip expense |
| `POST /api/trips/:id/savings` | Trip savings |
| `POST /api/teams/:id/members` | Add team member |
| `DELETE /api/teams/:id/members/:userId` | Remove team member |
| `PUT /api/testimonials/:id/status` | Testimonial moderation |
| `PUT /api/surveys/:id/reorder` | Reorder questions |
| `DELETE /api/surveys/submissions/:id` | Delete submission |
| `POST /api/roadmap` | Create roadmap feature |
| `PUT /api/roadmap/:id` | Update roadmap feature |
| `DELETE /api/roadmap/:id` | Delete roadmap feature |
| `POST /api/roadmap/:id/vote` | Vote on feature |
| `PUT /api/debts/:id/pay` | Pay debt |

## By Domain — Endpoint Status

| Domain | Total Endpoints | Route Exists | Frontend Calls | Validator | Service | Issues |
|--------|----------------|-------------|---------------|-----------|---------|--------|
| Auth | 7 | ✅ 7/7 | ✅ 4/7 | ✅ 6/7 | ✅ 7/7 | None |
| User Core | 7 | ✅ 7/7 | ✅ 3/7 | ✅ 3/7 | ✅ 7/7 | None |
| Finance | 12 | ✅ 12/12 | ⚠️ 8 path mismatch | ✅ 8/12 | ✅ 12/12 | 8 path mismatches + 1 missing pay route |
| Productivity | 12 | ✅ 10/12 | ❌ 3 missing | ✅ 9/12 | ✅ 12/12 | 2 missing routes |
| Travel | 12 | ✅ 10/12 | ❌ 2 missing | ✅ 7/12 | ✅ 12/12 | 2 missing routes (expenses, savings) |
| Wishlist | 6 | ✅ 6/6 | ⚠️ 2 path mismatch | ✅ 5/6 | ✅ 6/6 | 2 plural vs singular mismatches |
| Collaboration | 14 | ✅ 11/14 | ❌ 6 missing | ✅ 7/14 | ✅ 14/14 | 3 missing routes + roadmap entirely missing |
| AI | 2 | ✅ 2/2 | ✅ 1/2 | ✅ 2/2 | ✅ 2/2 | None |
| Subscription | 6 | ✅ 6/6 | ❌ 0/6 called | ✅ 3/6 | ✅ 6/6 | No frontend integration |
| Notification | 12 | ✅ 12/12 | ✅ 5/12 | ❌ 0/12 | ✅ 12/12 | No validators |
| Analytics | 12 | ✅ 12/12 | ❌ 0/12 | ❌ 0/12 | ✅ 12/12 | No frontend calls, no validators |
| Admin | 27 | ✅ 27/27 | ❌ 0/27 | ❌ 12/27 | ✅ 27/27 | No frontend calls, partial validators |

## Build Status
- ✅ All existing routes compile (npx next build = 0 errors)
- ❌ 18 paths will return 404 at runtime

## Recommendations
1. Fix 10 path mismatches — either rename routes or add Next.js rewrites
2. Create 14 missing route handlers
3. Wire admin routes to frontend context
