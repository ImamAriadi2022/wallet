# Frontend-Backend Contract Audit v1

## API Route Path Mismatches Fixed

| Frontend Context | Old Route | Correct Route | Status |
|---|---|---|---|
| FinanceContext | `/api/transactions` | `/api/finance/transactions` | ✅ Fixed |
| FinanceContext | `/api/accounts` | `/api/finance/accounts` | ✅ Fixed |
| FinanceContext | `/api/holdings` | `/api/finance/holdings` | ✅ Fixed |
| FinanceContext | `/api/debts` | `/api/finance/debts` | ✅ Fixed |
| WishlistContext | `/api/wishlists` | `/api/wishlist` | ✅ Fixed |
| AdminContext | `/api/feedback` | `/api/admin/feedback` | ✅ Fixed |
| AI page | `/api/ai/roadmap` | `/api/ai/execute` | ✅ Fixed |

## Request Payload Mismatches Fixed

| Endpoint | Frontend Sends | Backend Expects | Fix |
|---|---|---|---|
| POST /api/auth/login | `{ email, password }` | `{ usernameOrEmail, password }` | Changed to `usernameOrEmail` |
| PUT /api/me | `Partial<UserProfile>` (flat) | `{ fullName?, bio?, avatar? }` | Mapped fields, sends profile-only payload |

## Response Parsing Mismatches Fixed

| Endpoint | Frontend Expected | Backend Returns | Fix |
|---|---|---|---|
| GET /api/me | `UserProfile` (flat) | `{ user, profile, settings, ... }` | Extract `res.data.user` |

## Remaining Route Mismatches (Requires Backend Changes)

| Frontend Call | Route Exists? | Action Needed |
|---|---|---|
| `/api/projects` | No | Create backend route |
| `/api/testimonials` | No | Create backend route |
| `/api/reminders/[id]/dismiss` | No | Create backend route |

## Type Alignment Analysis

### Types that remain different between frontend and backend (deferred):

| Type | Frontend Field | Backend Field | Impact |
|---|---|---|---|
| Account | `type: "PHYSICAL_CASH"` | `type: "CASH"` | Account create fails |
| Transaction | `title, date` | `description, transactionDate` | Transaction create fails |
| Goal | `name, targetAmount, currentAmount` | `title, targetValue, currentValue` | Goal create fails |
| Holding | `symbol, assetType, averageBuyPrice` | `name, type, averagePrice` | Holding create fails |
| Debt type | `HUTANG/PIUTANG` | `DEBT/RECEIVABLE` | Debt create fails |
| Task status | `Backlog/Todo/In Progress/Review/Done` | `TODO/IN_PROGRESS/REVIEW/DONE/CANCELLED` | Task status update fails |
| Trip | `name, spent, savings` | `title, actualExpense, savedAmount` | Trip create fails |
| Wishlist | `name, estimatedPrice` | `title, targetPrice` | Wishlist create fails |

### Recommendation:
Create DTO mapper layer in `src/lib/dto/` that converts between frontend types and backend API request/response formats.
