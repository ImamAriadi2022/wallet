# Security Audit — Phase 13.6 M14

## 1. JWT Implementation

| Aspect | Status | Detail |
|--------|--------|--------|
| Access token expiry | ✅ | 15 minutes |
| Token rotation | ✅ | Old refresh token revoked on refresh |
| Password hashing | ✅ | bcrypt with 10 rounds |
| PIN hashing | ✅ | bcrypt with 10 rounds |
| JWT secret hardcoded fallback | ❌ **CRITICAL** | `'default-jwt-secret-key-12345'` in auth.service.ts:14 and auth.guard.ts:5 |
| Refresh token format | ✅ | 40-byte random hex, stored as SHA-256 hash |

## 2. RBAC

| Guard | File | Status |
|-------|------|--------|
| authGuard | `auth.guard.ts` | ✅ Used in API routes |
| adminGuard | `admin.guard.ts` | ⚠️ EXISTS but NOT confirmed used in any route handler |
| permissionGuard | `permission.guard.ts` | ❌ Placeholder — not used in any route handler |
| featureGuard | `feature.guard.ts` | ❌ Placeholder — not used |

## 3. Rate Limiting

| Preset | Max | Window | Status |
|--------|-----|--------|--------|
| LOGIN | 5 | 15 min | ✅ |
| REGISTER | 3 | 1 min | ✅ |
| FORGOT_PASSWORD | 3 | 1 min | ✅ |
| AI_EXECUTE | 30 | 1 min | ✅ |
| FEEDBACK | 10 | 1 min | ✅ |
| TESTIMONIAL | 5 | 1 min | ✅ |
| ADMIN_API | 60 | 1 min | ⚠️ Guard exists but wiring unconfirmed |
| Storage | In-memory Map | ⚠️ Resets on server restart |

## 4. Security Headers (src/middleware.ts)

| Header | Value | Verdict |
|--------|-------|---------|
| X-Frame-Options | DENY | ✅ |
| X-Content-Type-Options | nosniff | ✅ |
| Referrer-Policy | strict-origin-when-cross-origin | ✅ |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | ✅ |
| CSP | default-src 'self' ... | ⚠️ **'unsafe-inline' + 'unsafe-eval' weakens protection** |
| HSTS | max-age=31536000; includeSubDomains | ✅ |
| X-XSS-Protection | 0 | ✅ |
| x-request-id | UUID | ✅ (correlation) |

## 5. Audit Logging

| Aspect | Status |
|--------|--------|
| AuditLog model | ✅ Created |
| audit-log.service.ts | ✅ 46 lines with pagination, search, filter |
| Auth events logged | ✅ Register, Login, Failed Login, Logout, Password Reset |
| Admin events logged | ❌ Not confirmed — no server-side admin audit logging found |
| Severity levels | ✅ Implemented (HIGH, MEDIUM, LOW) |
| Request correlation | ✅ x-request-id in audit logs |

## 6. Trust Center

- `/trust` page exists (34.8 KB, 11 sections)
- Compliance verified: analytics don't expose user private data
- Admin cannot read personal data by design

## 7. Admin Access Control

- Admin panel (`/admin`) client-side gated by `currentUser.username === "admin"`
- No server-side admin route protection verified for admin endpoints
- Permission guard is a placeholder

## Critical Issues

| Issue | Severity | Location |
|-------|----------|----------|
| JWT hardcoded fallback secret | **CRITICAL** | auth.service.ts:14, auth.guard.ts:5 |
| API keys in client-side code | **HIGH** | AppContext.tsx:573-577 |
| adminGuard not wired to routes | **HIGH** | admin.guard.ts — exists but unused in checked routes |
| CSP contains 'unsafe-inline' + 'unsafe-eval' | **MEDIUM** | middleware.ts |
| No admin action server-side audit logging | **MEDIUM** | Admin routes may not log to AuditLog |
