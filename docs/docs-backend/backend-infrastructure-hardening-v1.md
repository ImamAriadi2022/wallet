# NEXAI Backend Infrastructure Hardening

> **Document Version:** v1.0  
> **Last Updated:** 24 Juni 2026  
> **Purpose:** Infrastructure hardening documentation for Release Candidate readiness

---

## Docker Architecture

### Service Configuration

Three services are defined in `docker-compose.yml`:

| Service | Container Name | Image | Resource Limits |
|---------|---------------|-------|-----------------|
| nextjs | nexai-nextjs | Build from Dockerfile | mem_limit: 512m, cpus: 1.0 |
| nginx | nexai-nginx | nginx:alpine | mem_limit: 128m, cpus: 0.5 |
| mysql | nexai-mysql | mysql:8.0.36 | mem_limit: 2g, cpus: 2.0 |

### Healthcheck Configuration

Each service has a healthcheck probe:

| Service | Test Command | Interval | Timeout | Retries | Start Period |
|---------|-------------|----------|---------|---------|--------------|
| nextjs | `wget http://localhost:3000/api/health/live` | 30s | 10s | 3 | 40s |
| nginx | `wget http://localhost:80/api/health/live` | 30s | 10s | 3 | 0s |
| mysql | `mysqladmin ping` | 10s | 5s | 5 | 0s |

### Startup Order

```
mysql (healthy) → nextjs (healthy) → nginx (healthy)
```

- `nextjs` depends on `mysql` with `condition: service_healthy`
- `nginx` depends on `nextjs` with `condition: service_healthy`
- This ensures the full stack is ready before serving traffic

### Resource Limits

- **Memory**: Hard limits prevent runaway containers from consuming all host memory
- **Memory Reservation**: Soft limits for scheduling hints
- **CPU**: Guaranteed minimum and maximum cores

### Networking

All services share a bridge network `nexai-network` for internal communication:
- `nextjs` exposes port 3000 (internal, not published)
- `nginx` publishes ports 80 and 443
- `mysql` publishes port 3306 (development only, remove in production)

### Restart Policy

All services use `restart: unless-stopped` to automatically recover from crashes.

---

## Nginx Architecture

### Security Headers

Applied at Nginx level as the first line of defense:

```nginx
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-XSS-Protection "0" always;
```

Headers are duplicated in Next.js middleware for defense in depth.

### Rate Limiting

| Zone | Rate | Burst | Applied To |
|------|------|-------|------------|
| login | 5r/m | 5 | POST /api/auth/login |
| register | 3r/m | 3 | POST /api/auth/register |
| forgot | 3r/m | 3 | POST /api/auth/forgot-password |
| ai_execute | 30r/m | 5 | POST /api/ai/execute |
| admin_api | 60r/m | 10 | /api/admin/* |

Rate limiting is applied at Nginx (first layer) and duplicated at the App layer as fallback.

### Reverse Proxy Awareness

Nginx forwards the following headers to the backend application:

| Header | Value | Purpose |
|--------|-------|---------|
| `X-Forwarded-For` | `$proxy_add_x_forwarded_for` | Client IP chain |
| `X-Real-IP` | `$remote_addr` | Original client IP |
| `X-Forwarded-Proto` | `$scheme` | Original protocol (http/https) |
| `Host` | `$host` | Original host header |

#### Key Behaviors

1. **X-Forwarded-For in rate limiting**: The app rate limiter reads from `x-forwarded-for` header to determine client IP. If Nginx is bypassed, falls back to `x-real-ip` or `socket.remoteAddress`.

2. **X-Real-IP in audit logs**: Audit log service captures `ipAddress` on a best-effort basis — it reads `x-real-ip` first, then `x-forwarded-for`, then `socket.remoteAddress`.

3. **X-Forwarded-Proto in redirects**: Any URL generation respects `x-forwarded-proto` to generate correct HTTPS URLs when behind Nginx.

4. **Request correlation**: The `x-request-id` header is set by Next.js middleware and passes through the entire stack. Nginx does not modify it. This enables end-to-end tracing across logs, error monitoring, and audit trails.

---

## SSL Strategy

SSL/TLS is **deferred to production deployment**. See `docs-backend/ssl-strategy-v1.md` for full details.

### Summary

- Let's Encrypt for certificate authority
- Certbot for certificate acquisition and renewal
- Auto-renewal via cron or systemd timer (90-day expiry)
- TLS 1.2 minimum, TLS 1.3 preferred
- Strong ciphers with forward secrecy
- HSTS with 1-year max-age

---

## Scheduler Strategy

### Database Lock

The `SchedulerLockService` provides in-memory locking for single-instance deployments:

| Method | Description |
|--------|-------------|
| `acquire(name, ttlMs)` | Acquire a named lock with TTL |
| `release(name)` | Release a named lock |
| `isLocked(name)` | Check if lock is active |

### Multi-Instance Readiness

The service is designed for future multi-instance deployments:

```
Current (in-memory):    Lock stored in Map, single-instance only
Future (database):      Lock stored in AuditLog or dedicated Lock table
```

The database mode can be activated by changing the lock provider from in-memory to database-backed, using `AuditLog` entries or a dedicated lock table.

### Usage in Scheduler

Reminder scheduler uses lock `reminder-scheduler-lock` with 60s TTL to prevent double execution in concurrent environments.

---

## Analytics Lifecycle

### Batching

Analytics events are collected in-memory and flushed to database in batches:

| Operation | Description |
|-----------|-------------|
| `enqueue(event)` | Add event to in-memory queue |
| `flush()` | Write all queued events to database |
| `getQueueSize()` | Current number of queued events |

Flush is triggered automatically when:
- Queue reaches threshold (configurable, default 50 events)
- Timer interval elapses (configurable, default 10 seconds)
- Manual call to `flush()`

### Retention

The `AnalyticsRetentionService` manages the analytics event lifecycle:

| Policy | Value |
|--------|-------|
| Archive after | 90 days |
| Delete after | 180 days |
| Archive method | Mark `archived: true` in metadata |
| Delete method | `deleteMany` where `createdAt < cutoff` |

### Archival

Archiving preserves event data for historical analysis while marking it as inactive for daily queries:

```
Created → Active (90 days) → Archived (90-180 days) → Deleted (after 180 days)
```

### Retention Stats

| Metric | Description |
|--------|-------------|
| totalEvents | Total events in database |
| archivableEvents | Events older than archive threshold |
| deletableEvents | Events older than delete threshold |
| archiveAfterDays | Current archive threshold |
| deleteAfterDays | Current delete threshold |

---

## Operations Guidelines

### Health Checks

- Pre-deployment: Verify all three health endpoints
- Alert on: `status !== "healthy"` or `database.status !== "connected"`
- Frequency: Every 5 minutes for production monitoring

### Logs

- Application logs: `docker compose logs nextjs --tail 100`
- Nginx access logs: `docker compose logs nginx --tail 100`
- Error monitoring: `GET /api/admin/system-health` (admin panel)
- Audit logs: `GET /api/admin/audit-logs` (admin panel)

### Backup Verification

- Weekly: Run `docker compose exec mysql mysqldump ... > /dev/null` to verify connection
- Monthly: Full restore test in staging environment
- Alert on: Backup script failure (exit code non-zero)

---

## Infrastructure Readiness Score

The `ProductionReadinessService` evaluates infrastructure across these categories:

| Category | Max Score | Description |
|----------|-----------|-------------|
| Security | 21 | Auth, headers, rate limiting, guards |
| Performance | 12 | Query optimization, caching, batch processing |
| Reliability | 12 | Health checks, error handling, retry logic |
| Observability | 12 | Logging, monitoring, audit trails |
| Documentation | 8 | Architecture, runbooks, decisions |
| Infrastructure | 12 | Docker, Nginx, SSL, backup |
| Testing | 8 | Unit, integration, e2e coverage |
| **Overall** | **85** | |

Current score: **73/85 (86%)** — Phase 11.6 targeting **80/85 (94%)** with infrastructure hardening.
