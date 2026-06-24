# Production Checklist — NEXAI Backend

> **Document Version:** v1.0  
> **Last Updated:** 24 Juni 2026  
> **Purpose:** Pre-flight checklist before production deployment

---

## Pre-Deployment Checklist

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1 | Environment variables terisi semua | [ ] | JWT_SECRET, JWT_REFRESH_SECRET, DATABASE_URL, NODE_ENV |
| 2 | Database migration sudah dijalankan | [ ] | `npx prisma migrate deploy` |
| 3 | Database seed sudah dijalankan | [ ] | Roles, permissions, admin user |
| 4 | Docker images sudah di-build | [ ] | `docker compose build` |
| 5 | Docker compose siap production | [ ] | healthcheck, restart policy, resource limits |
| 6 | Nginx config sudah di-deploy | [ ] | SSL, rate limiting, security headers |
| 7 | SSL certificate obtained | [ ] | Let's Encrypt certbot |
| 8 | SSL auto-renewal configured | [ ] | Cron/systemd timer |
| 9 | HTTP → HTTPS redirect configured | [ ] | Nginx server block |
| 10 | Docker volumes persistent | [ ] | mysql-data volume |

---

## Security Checklist

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1 | JWT_SECRET strong random value | [ ] | `openssl rand -hex 64` |
| 2 | JWT_REFRESH_SECRET strong random value | [ ] | Separate from JWT_SECRET |
| 3 | authGuard diterapkan di semua protected routes | [ ] | Check per-domain |
| 4 | adminGuard diterapkan di semua admin routes | [ ] | /api/admin/* |
| 5 | Rate limiting aktif di Nginx | [ ] | 5 rate limit zones |
| 6 | Rate limiting aktif di App layer | [ ] | Fallback jika Nginx bypassed |
| 7 | Security headers terpasang | [ ] | Nginx + Next.js middleware |
| 8 | CSRF tidak applicable (JWT Bearer) | [ ] | Confirmed no cookies |
| 9 | X-Request-ID correlation aktif | [ ] | Middleware + error monitoring |
| 10 | Audit logging berjalan | [ ] | action, resource, ipAddress, metadata |

---

## Monitoring Checklist

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1 | Health check endpoint berfungsi | [ ] | GET /api/health |
| 2 | Liveness probe berfungsi | [ ] | GET /api/health/live |
| 3 | Readiness probe berfungsi | [ ] | GET /api/health/ready |
| 4 | Error monitoring aktif | [ ] | In-memory ring buffer |
| 5 | Error monitoring mencatat critical errors | [ ] | AUTHENTICATION, PERMISSION → AuditLog |
| 6 | Audit logs dapat diakses admin | [ ] | GET /api/admin/audit-logs |
| 7 | Audit logs memiliki pagination + filter | [ ] | userId, action, resource, date range |
| 8 | Docker healthcheck berfungsi | [ ] | 30s interval, 3 retries |

---

## Analytics Checklist

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1 | Analytics event tracking aktif | [ ] | 50+ events across 16 domains |
| 2 | Event batching implemented | [ ] | Batched flush to database |
| 3 | Analytics retention policy ditetapkan | [ ] | Archive 90d, delete 180d |
| 4 | Retention cleanup berjalan | [ ] | Scheduled task |
| 5 | Archived events tidak dihapus sebelum 180 hari | [ ] | Retention rule enforced |
| 6 | Trust Center compliance — no private data | [ ] | Aggregates only |

---

## Notification Checklist

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1 | Duplicate prevention (5-min window) | [ ] | NotificationService.create |
| 2 | Reminder scheduler lock aktif | [ ] | Prevents double execution |
| 3 | Announcement broadcast creates SYSTEM notifications | [ ] | For all active users |
| 4 | All notification ops wrapped in try/catch | [ ] | No unhandled rejections |
| 5 | Notification retention (180d) | [ ] | Read notifications cleaned up |

---

## Backup Checklist

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1 | Database backup script siap | [ ] | mysqldump or mysqlbackup |
| 2 | Backup schedule terjadwal | [ ] | Cron or systemd timer |
| 3 | Backup disimpan di remote location | [ ] | S3, rsync, or separate volume |
| 4 | Docker volume backup | [ ] | mysql-data volume |
| 5 | Environment variables backup | [ ] | .env.production stored securely |
| 6 | SSL certificate backup | [ ] | /etc/letsencrypt |
| 7 | Restoration procedure teruji | [ ] | Tested in staging |
| 8 | Backup monitoring (alert if backup fails) | [ ] | Email or webhook notification |

---

## Go/No-Go Decision Criteria

### Criteria for GO

- [ ] All items in Pre-Deployment Checklist ✅
- [ ] All items in Security Checklist ✅
- [ ] Health check returns `healthy`
- [ ] Rate limiting returns 429 on rapid retry
- [ ] Security headers present in response
- [ ] Admin can access audit logs
- [ ] Error monitoring captures errors
- [ ] Backup verified (restore test passed)
- [ ] Rollback plan documented

### Criteria for NO-GO

- Any **Security Checklist** item unchecked
- Health check returns `degraded` or `unhealthy`
- Database connection fails
- SSL certificate not installed
- Rate limiting not active
- No backup available

### Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Lead Developer | | | |
| DevOps Engineer | | | |
| Product Manager | | | |
