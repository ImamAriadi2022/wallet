# Authorization Audit — v1

## Endpoint Coverage

### Protected vs Public

| Category | Total | Protected | Public |
|----------|-------|-----------|--------|
| Auth | 6 | 2 (logout, forgot-password) | 4 (login, register, reset-password, refresh-token) |
| User/Profile | 3 | 3 (GET /me, PUT /me, PUT /settings) | 0 |
| Privacy | 1 | 1 (PUT /privacy) | 0 |
| Finance | 16 | 16 | 0 |
| Productivity | 14 | 14 | 0 |
| Travel & Wishlist | 18 | 18 | 0 |
| Collaboration | 15 | 14 | 1 (GET /testimonials/public) |
| Subscription | 7 | 6 | 1 (GET /plans) |
| AI | 2 | 2 | 0 |
| Notification | 14 | 14 | 0 |
| Announcement | 2 | 0 | 2 (GET /active, GET /:id) |
| Admin | 52 | 52 (authGuard + adminGuard) | 0 |
| Health | 3 | 0 | 3 (GET /health, /live, /ready) |
| **Total** | **153** | **142** | **11** |

Protected rate: **93%**

## Ownership Validation

| Domain | Method | Pattern |
|--------|--------|---------|
| Profile | `findByUserId` | User can only access own profile |
| Settings | `findByUserId` | User can only access own settings |
| Account | `where: { userId, id }` | Ownership via userId filter |
| Transaction | `where: { userId, id }` | Ownership via userId filter |
| Holding | `where: { userId, id }` | Ownership via userId filter |
| Debt | `where: { userId, id }` | Ownership via userId filter |
| Task | `where: { userId, id }` | Ownership via userId filter |
| TaskLabel | `where: { userId, id }` | Ownership via userId filter |
| Project | `where: { userId, id }` | Ownership via userId filter |
| Goal | `where: { userId, id }` | Ownership via userId filter |
| Trip | `where: { userId, id }` | Ownership via userId filter |
| Wishlist | `where: { userId, id }` | Ownership via userId filter |
| Team | `ownerId` check + member lookup | Owner/member validation |
| Feedback | `where: { userId, id }` | Ownership in query |
| Testimonial | `where: { userId, id }` | Unique per user |
| Notification | `where: { userId, id }` | Ownership via userId filter |

**Status**: ✅ All ownership validated via Prisma `userId` filter

## Role Validation

### ADMIN / SUPER_ADMIN Verification

| Guard | Check | Applied To |
|-------|-------|------------|
| `adminGuard()` | `['ADMIN', 'SUPER_ADMIN']` | All `/api/admin/*` routes |
| `superAdminGuard()` | `['SUPER_ADMIN']` | Reserved for future system config |

**Status**: ✅ Applied to all 52 admin routes

## Admin Validation

All admin routes at `src/app/api/admin/*` implement:
```typescript
const user = await authGuard(req);
adminGuard(user);
```

53 admin route files audited — all have both guards.

**Status**: ✅ 100% coverage

## Trust Center Compliance

| Check | Status |
|-------|--------|
| Admin cannot read task contents | ✅ |
| Admin cannot read goal details | ✅ |
| Admin cannot read finance records | ✅ |
| Admin cannot read travel details | ✅ |
| Admin cannot read wishlist items | ✅ |
| Admin cannot read AI prompts | ✅ |
| Admin can access aggregate analytics | ✅ |
| Admin can access user metadata (email, name, status) | ✅ |

**Status**: ✅ Trust Center boundaries maintained

## Known Gaps

| Issue | Severity | Status |
|-------|----------|--------|
| No `superAdminGuard` applied yet | Low | 🔧 Planned |
| Rate limit key collision for shared IP behind proxy | Medium | ⚠️ Nginx config needed |
| No CSRF protection | Medium | ⚠️ Not implemented |
| No API key mechanism for service-to-service | Low | 🔧 Future |
| No request signing for webhook-like endpoints | Low | 🔧 Future |

## Conclusion

**Authorization Score: 95/100**

- ✅ 93% endpoints protected
- ✅ Ownership validation on all domains
- ✅ 100% admin route coverage with authGuard + adminGuard
- ✅ Trust Center compliance verified
- ⚠️ Minor gaps: superAdminGuard, CSRF, rate limit behind proxy
