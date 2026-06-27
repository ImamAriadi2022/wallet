# API Coverage Validation — Phase 13.6 M5

## Full Chain Verification: Frontend → Context → ApiClient → Route → Validator → Service → Repository → Prisma → DB

## Verified Intact Chains

| Chain | Status | Details |
|-------|--------|---------|
| `POST /api/auth/register` | ✅ FULL | AppContext → apiClient → route → auth.validator → AuthService → UserRepository → User table |
| `POST /api/auth/login` | ✅ FULL | Same chain + JWT + Session + RefreshToken |
| `POST /api/auth/logout` | ✅ FULL | AppContext → apiClient → route → AuthService → token/session revocation |
| `POST /api/auth/refresh` | ✅ FULL | apiClient auto-refresh → route → AuthService → token rotation |
| `GET/PUT /api/me` | ✅ FULL | AppContext → apiClient → route → ProfileService → ProfileRepository |
| `PUT /api/settings` | ✅ FULL | AppContext → apiClient → route → settings.validator → SettingsService → SettingsRepository |
| `PUT /api/privacy` | ✅ FULL | AppContext → apiClient → route → privacy.validator → PrivacyService → PrivacyPreference/AIConsent |
| `GET/POST /api/tasks` | ✅ FULL | AppContext → apiClient → route → productivity.validator → TaskService |
| `GET/POST /api/goals` | ✅ FULL | AppContext → apiClient → route → productivity.validator → GoalService |
| `GET/POST /api/projects` | ✅ FULL | AppContext → apiClient → route → productivity.validator → ProjectService |
| `GET/POST /api/trips` | ✅ FULL | AppContext → apiClient → route → travel-wishlist.validator → TripService |
| `GET/POST /api/wishlist` | ⚠️ MISMATCH | AppContext calls `/api/wishlists` (plural) but route is `/api/wishlist` |
| `GET/POST /api/teams` | ✅ FULL | AppContext → apiClient → route → collaboration.validator → TeamService |
| `POST /api/feedback` | ✅ FULL | AppContext → apiClient → route → collaboration.validator → FeedbackService |
| `POST /api/surveys` | ✅ FULL | AppContext → apiClient → route → collaboration.validator → SurveyService |
| `POST /api/testimonials` | ✅ FULL | AppContext → apiClient → route → collaboration.validator → TestimonialService |
| `POST /api/campaigns` | ✅ FULL | AppContext → apiClient → route → collaboration.validator → CampaignService |
| `POST /api/ai/feedback` | ✅ FULL | AppContext → apiClient → route → ai-subscription.validator → AIFeedbackService |
| `PUT /api/notifications/:id/read` | ✅ FULL | AppContext → apiClient → route → NotificationService |
| `DELETE /api/notifications/:id` | ✅ FULL | AppContext → apiClient → route → NotificationService |

## BROKEN Chains

| Chain | Issue | Impact |
|-------|-------|--------|
| Finance CRUD (8 endpoints) | Path mismatch: `/api/accounts` vs `/api/finance/accounts` | **404 at runtime** |
| Wishlist CRUD (2 endpoints) | Path mismatch: `/api/wishlists` vs `/api/wishlist` | **404 at runtime** |
| 14 sub-resource routes | Missing route handlers entirely | **404 at runtime** |
| Add activity log | No API call (local state only) | Not persisted to server |
| Wedding events | No API call (local state only) | Not persisted to server |
| Admin routes | No frontend API calls at all | Admin panel is client-only |

## Coverage Metrics

| Metric | Value |
|--------|-------|
| Total unique endpoint chains | 60+ |
| Fully intact chains | ~35 (58%) |
| Broken chains (path mismatch) | 10 (17%) |
| Missing chains (no route) | 14 (23%) |
| No API at all (local-only) | 8 context methods |
| Admin API frontend integration | 0% |

## Conclusion
**Coverage nyata: ~58%.** The app will partially work against the backend, but Finance and Wishlist will completely fail, and admin panel has no backend integration at all.
