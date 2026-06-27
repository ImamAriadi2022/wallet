# Security Decisions — NEXAI Backend

> **Document Version:** v1.0  
> **Last Updated:** 24 Juni 2026  
> **Purpose:** Architectural security decisions and rationale

---

## CSRF Decision

**NEXAI uses JWT Bearer tokens in Authorization header (not cookies), so CSRF does not apply.**

### Reasoning

- JWTs are stored in memory/localStorage on the client side
- Sent as `Authorization: Bearer <token>` header with every request
- Browsers do not auto-attach Authorization headers on cross-origin requests
- No session cookie-based auth mechanism is used
- No cookie-based authentication → no CSRF vulnerability

### Risk Assessment

| Attack Vector | Status | Reason |
|---------------|--------|--------|
| CSRF | ✅ Not applicable | No cookie-based auth |
| XSS | ⚠️ Mitigated | CSP headers, input validation |
| Clickjacking | ✅ Mitigated | X-Frame-Options: DENY |

---

## JWT Strategy

### Access Token

| Property | Value |
|----------|-------|
| Type | JWT (signed with `JWT_SECRET`) |
| Lifetime | 15 minutes |
| Contents | `userId`, `email`, `roles`, `permissions` |
| Storage | Memory (client-side variable) |

### Refresh Token

| Property | Value |
|----------|-------|
| Type | Random bytes (64 bytes) |
| Lifetime | 30 days |
| Storage | Database (SHA-256 hash) |
| Rotation | New token issued on each refresh |
| Reuse Detection | Old hash invalidated on rotation |

### Token Flow

```
Login → Access Token (15m) + Refresh Token (30d)
   ↓
Access Token expires → /api/auth/refresh → New pair
   ↓
Refresh Token rotation → old hash invalidated
```

---

## Reverse Proxy Strategy

Nginx acts as the **TLS terminator** and **first line of defense**:

| Function | Implementation |
|----------|---------------|
| TLS Termination | SSL terminated at Nginx, plain HTTP to Next.js |
| Rate Limiting | Nginx `limit_req_zone` zones per endpoint |
| Security Headers | Added at Nginx level (dual layer with Next.js middleware) |
| Static Assets | Served directly by Nginx (future optimization) |
| Request Forwarding | `X-Forwarded-For`, `X-Real-IP`, `X-Forwarded-Proto` headers |

### Architecture

```
Internet → Nginx (SSL + Rate Limit + Headers) → Next.js (App layer) → MySQL
```

---

## Trust Center Compliance

### Privacy-First Architecture

- All analytics are aggregate-only (no private content exposed)
- Admin cannot read user private data (task content, finance records, AI prompts)
- AI consent defaults to OFF — user must explicitly opt-in
- Audit logs capture access attempts for accountability

### Compliance Checklist

| Requirement | Status |
|-------------|--------|
| User data consent | ✅ Implemented |
| Data minimization | ✅ Aggregates only |
| Right to delete | ✅ Account deletion endpoint |
| Audit trail | ✅ AuditLog model |
| Transparency | ✅ This document |

---

## Rate Limiting Strategy

### Dual Layer (Defense in Depth)

| Layer | Tool | Purpose |
|-------|------|---------|
| 1 — Nginx | `limit_req_zone` | First line, IP-based, low overhead |
| 2 — App | `RateLimitGuard` | Fine-grained, user-aware, configurable |

### Nginx Zones

| Zone | Rate | Burst | Route |
|------|------|-------|-------|
| login | 5r/m | 5 | POST /api/auth/login |
| register | 3r/m | 3 | POST /api/auth/register |
| forgot | 3r/m | 3 | POST /api/auth/forgot-password |
| ai_execute | 30r/m | 5 | POST /api/ai/execute |
| admin_api | 60r/m | 10 | /api/admin/* |

### App-Level Rates (Fallback)

| Key | Max | Window |
|-----|-----|--------|
| LOGIN | 5 | 900s |
| REGISTER | 3 | 60s |
| FORGOT_PASSWORD | 3 | 60s |
| AI_EXECUTE | 30 | 60s |
| FEEDBACK | 10 | 60s |
| TESTIMONIAL | 5 | 60s |
| SURVEY_RESPOND | 10 | 60s |
| SUBSCRIPTION_CHECKOUT | 5 | 60s |
| ADMIN_API | 60 | 60s |

---

## Security Headers Strategy

### Dual Layer (Nginx + Next.js Middleware)

Headers are applied at **both Nginx and Next.js middleware** for defense in depth.

| Header | Value | Layer |
|--------|-------|-------|
| X-Frame-Options | DENY | Nginx + Middleware |
| X-Content-Type-Options | nosniff | Nginx + Middleware |
| Referrer-Policy | strict-origin-when-cross-origin | Nginx + Middleware |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Nginx + Middleware |
| Content-Security-Policy | strict defaults | Middleware only |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Nginx + Middleware |
| X-XSS-Protection | 0 | Nginx + Middleware |

**Rationale**: Nginx headers protect against misconfigurations at the app layer. Middleware headers ensure headers are set even if Nginx is bypassed (e.g., direct access via Docker internal network).
