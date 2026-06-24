# Deployment Blocker Report — Phase 13.6 M17

## BLOCKERS (Must Fix Before Deployment)

| # | Blocker | Severity | Domain | Impact |
|---|---------|----------|--------|--------|
| B1 | **Docker build fails** | CRITICAL | Infrastructure | Cannot deploy — `--only=production` flag breaks build. Fix: remove flag, bump to node:22 |
| B2 | **10 finance URL mismatches** | CRITICAL | Finance | API calls to `/api/accounts` etc. will 404 — actual routes are `/api/finance/accounts` |
| B3 | **2 wishlist URL mismatches** | CRITICAL | Wishlist | Frontend calls `/api/wishlists` (plural) but routes are `/api/wishlist` (singular) |
| B4 | **14 missing route handlers** | CRITICAL | Multiple | Goal progress, milestone toggle, task status, trip expenses/savings, team members CRUD, roadmap CRUD, testimonial status, debt pay, survey reorder/submission delete |
| B5 | **JWT hardcoded fallback** | CRITICAL | Security | `'default-jwt-secret-key-12345'` in auth.service.ts and auth.guard.ts |
| B6 | **AI API keys in client code** | HIGH | Security | Gemini, Deepseek, Grok keys exposed in AppContext.tsx:573-577 |
| B7 | **Admin panel backend-integration: 0%** | HIGH | Admin | All 27 admin routes have zero frontend API calls — admin is fully client-side |
| B8 | **No admin RBAC enforcement** | HIGH | Admin | admin.guard.ts exists but not confirmed wired to routes |
| B9 | **User migration missing** | HIGH | Database | User table creation SQL not found in any migration directory |
| B10 | **Campaign model too sparse** | HIGH | Database | 7 DB fields vs 20+ frontend Campaign type |
| B11 | **Testimonial model too sparse** | HIGH | Database | 7 DB fields vs 20+ frontend Testimonial type |
| B12 | **7+ frontend types have no DB table** | HIGH | Database | WeddingEvent, LandingContent, CampaignAnalytics, RoadmapFeature, SharedContent, ModuleFlags, ProductConfig |

## HIGH-RISK ISSUES (Should Fix Before Deployment)

| # | Issue | Risk | Domain |
|---|-------|------|--------|
| R1 | AppContext single context anti-pattern | Performance | Frontend |
| R2 | 4 pages >80 KB | Performance | Frontend |
| R3 | Rate limiting is in-memory only | Reliability | Security |
| R4 | CSP weakened by unsafe-inline + unsafe-eval | Security | Security |
| R5 | No admin action server-side audit logging | Audit | Admin |
| R6 | Seed.ts uses wrong adapter (PrismaMariaDb) | Reliability | Database |
| R7 | No sync queue for offline writes | Data Loss | Offline |
| R8 | 19 dead functions in AppContext | Maintainability | Frontend |

## Known Limitations (Acceptable for MVP)

| # | Limitation | Reason |
|---|-----------|--------|
| L1 | No real AI provider | Mock execution by design |
| L2 | No payment gateway | Mock implementation |
| L3 | No email/SMS | Mock implementations |
| L4 | Single-instance architecture | Acceptable for MVP |
| L5 | No WebSocket | Acceptable for MVP |
| L6 | No Redis | Acceptable for MVP |
| L7 | Dexie as single key-value store | Acceptable for current scale |

## Summary

| Category | Count |
|----------|-------|
| CRITICAL blockers | 6 |
| HIGH blockers | 6 |
| HIGH-risk issues | 8 |
| Known limitations | 7 |

**Total blockers to resolve before Go-Live: 12**
