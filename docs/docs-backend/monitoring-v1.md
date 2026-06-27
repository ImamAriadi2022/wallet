# Monitoring Strategy — NEXAI Phase 12 (Release Candidate)

> Strategi monitoring untuk NEXAI backend — mencakup health check, error tracking, audit log, dan infrastruktur.  
> Target: Production VPS Ubuntu 22.04 / 24.04.

---

## 1. Health Check Monitoring

NEXAI menyediakan 3 endpoint health check:

| Endpoint | Type | Interval | Fungsi |
|----------|------|----------|--------|
| `/api/health/live` | Liveness probe | Every 30s | Cek aplikasi masih hidup (simple OK) |
| `/api/health/ready` | Readiness probe | Every 30s | Cek dependensi siap (DB, Redis) |
| `/api/health` | Full health | Every 60s | Cek semua komponen + metrics |

### Detail Endpoint

#### `/api/health/live` — Liveness Probe

```json
{
  "status": "ok"
}
```

HTTP Status: **200 OK**  
Response time: `< 50ms`  

> Gunakan untuk **load balancer health check** dan **Docker HEALTHCHECK**.

#### `/api/health/ready` — Readiness Probe

```json
{
  "status": "ok",
  "checks": {
    "database": "connected",
    "redis": "connected"
  }
}
```

HTTP Status:
- **200 OK** → semua dependensi siap
- **503 Service Unavailable** → ada dependensi down

> Gunakan untuk menentukan apakah container siap menerima traffic.

#### `/api/health` — Full Health

```json
{
  "status": "ok",
  "timestamp": "2026-06-24T10:00:00.000Z",
  "uptime": 3600,
  "version": "1.0.0",
  "environment": "production",
  "checks": {
    "database": { "status": "connected", "latency_ms": 2 },
    "redis": { "status": "connected", "latency_ms": 1 }
  },
  "memory": {
    "heapUsed": 52428800,
    "heapTotal": 104857600,
    "rss": 157286400
  }
}
```

HTTP Status:
- **200 OK** → semua baik
- **503** → ada masalah

> Endpoint ini untuk monitoring internal dan dashboard.

### Docker HEALTHCHECK

Di `docker-compose.production.yml`:

```yaml
services:
  nexai-nextjs:
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health/live"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

Cek status health:

```bash
docker ps --filter "name=nexai" --format "table {{.Names}}\t{{.Status}}"
```

---

## 2. Error Monitoring

### ErrorMonitoringService

Backend memiliki in-memory error monitoring:

| Property | Value |
|----------|-------|
| Max events | 1000 (ring buffer) |
| Retention | In-memory (lost on restart) |
| Level | ERROR, WARN, INFO |

### Error yang di-capture:

| Level | Type | Action |
|-------|------|--------|
| `ERROR` | Unhandled exception | Console.error + log file |
| `ERROR` | Database error | Console.error + audit log |
| `WARN` | Rate limit exceeded | Console.warn |
| `WARN` | Invalid input validation | Console.warn |
| `INFO` | Auth success/failure | Console.log + audit |

### Error log format:

```
[2026-06-24T10:00:00.000Z] [ERROR] [UserService] Failed to create user: Duplicate entry 'email@example.com' for key 'users.email'
  Stack: Error: Duplicate entry
    at UserService.create (.../src/services/UserService.ts:42)
    at UserController.create (.../src/controllers/UserController.ts:28)
```

### Akses error logs:

```bash
# Via Docker
docker logs nexai-nextjs --tail 100

# Via file (jika persistent logging)
tail -f /var/log/nexai/error.log

# API endpoint (jika ada)
curl http://localhost:80/api/admin/monitoring/errors
```

### Error severity classification:

```
ERROR_CRITICAL  = 0  → System cannot function (DB down)
ERROR_HIGH      = 1  → Feature broken (payment failed)
ERROR_MEDIUM    = 2  → Partial feature issue (search failed)  
ERROR_LOW       = 3  → Minor issue (invalid input)
WARN            = 4  → Warning (rate limit approaching)
INFO            = 5  → Informational (user login)
```

### Audit log untuk AUTH/PERMISSION errors:

Semua error dengan level `AUTH` atau `PERMISSION` otomatis di-audit log:

```json
{
  "event": "AUTH_FAILED",
  "userId": null,
  "email": "unknown@example.com",
  "ip": "192.168.1.1",
  "timestamp": "2026-06-24T10:00:00.000Z",
  "reason": "Invalid credentials",
  "severity": "WARN"
}
```

```json
{
  "event": "PERMISSION_DENIED",
  "userId": "user_123",
  "resource": "/api/admin/users",
  "action": "DELETE",
  "timestamp": "2026-06-24T10:00:00.000Z",
  "severity": "WARN"
}
```

---

## 3. Audit Logs

### Events yang di-audit:

| Kategori | Event | Severity |
|----------|-------|----------|
| **AUTH** | LOGIN_SUCCESS | INFO |
| **AUTH** | LOGIN_FAILED | WARN |
| **AUTH** | TOKEN_REFRESH | INFO |
| **AUTH** | LOGOUT | INFO |
| **AUTH** | PASSWORD_RESET | INFO |
| **AUTH** | ACCOUNT_LOCKED | HIGH |
| **ADMIN** | USER_CREATED | INFO |
| **ADMIN** | USER_DELETED | HIGH |
| **ADMIN** | ROLE_CHANGED | HIGH |
| **ADMIN** | SETTINGS_CHANGED | MEDIUM |
| **SYSTEM** | BACKUP_STARTED | INFO |
| **SYSTEM** | BACKUP_FAILED | HIGH |
| **SYSTEM** | MIGRATION_RUN | INFO |

### Format audit log:

```typescript
interface AuditLog {
  id: string;
  timestamp: Date;
  event: string;
  category: 'AUTH' | 'ADMIN' | 'SYSTEM';
  severity: 'INFO' | 'WARN' | 'HIGH' | 'CRITICAL';
  userId?: string;
  email?: string;
  ip?: string;
  userAgent?: string;
  metadata: Record<string, unknown>;
}
```

### Search via admin panel:

```
GET /api/admin/audit-logs?page=1&limit=50
GET /api/admin/audit-logs?category=AUTH&severity=WARN
GET /api/admin/audit-logs?userId=user_123
GET /api/admin/audit-logs?from=2026-06-01&to=2026-06-24
```

### Retention audit logs:

| Storage | Retention | Note |
|---------|-----------|------|
| Database table | 90 hari | `audit_logs` table |
| Archived (JSON) | 1 tahun | Compressed, downloadable |
| Deleted | > 1 tahun | Optional backup |

---

## 4. Infrastructure Monitoring

### Metrics & Alerts

| Metric | Tool / Command | Threshold | Alert Action |
|--------|---------------|-----------|--------------|
| **CPU** | `docker stats` | > 80% for 5 min | Auto-scale / restart |
| **Memory** | `docker stats` | > 90% | Restart container |
| **Disk** | `df -h` | > 85% | Cleanup / resize volume |
| **Uptime** | Health endpoint | Down (503) | Auto-restart (Docker) |
| **Network** | `netstat -i` | Packet loss > 1% | Notify admin |
| **Load** | `uptime` | Load > #CPU cores | Investigate |
| **Swap** | `free -m` | Swap > 50% used | Add RAM |

### Monitoring commands

```bash
# === REAL-TIME MONITORING ===

# CPU & Memory per container
docker stats --no-stream

# Semua container status
docker ps -a --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# Disk usage
df -h / /backup /var/lib/docker

# System load
uptime

# Memory
free -h

# Network connections
netstat -tulpn | grep -E ':80|:443|:3000|:3306|:6379'

# Docker disk usage
docker system df
```

### Automated health check script

Buat file `/opt/nexai/scripts/health-check.sh`:

```bash
#!/bin/bash
# Health check — jalankan via cron setiap 5 menit

ALERT_EMAIL="admin@nexai.app"
HEALTH_URL="http://localhost:80/api/health/live"

# Check health
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${HEALTH_URL}" 2>/dev/null)

if [ "${HTTP_CODE}" != "200" ]; then
    echo "[$(date)] Health check FAILED (HTTP ${HTTP_CODE})" | \
        mail -s "🚨 NEXAI: Health check FAILED" "${ALERT_EMAIL}"
    
    # Auto-restart
    docker restart nexai-nextjs
    echo "[$(date)] Container restarted"
fi

# Check disk
DISK_USAGE=$(df -h / | tail -1 | awk '{print $5}' | tr -d '%')
if [ "${DISK_USAGE}" -gt 85 ]; then
    echo "[$(date)] Disk >85%: ${DISK_USAGE}%" | \
        mail -s "⚠️ NEXAI: Disk almost full" "${ALERT_EMAIL}"
fi
```

### Cron untuk health check:

```bash
# Every 5 minutes
*/5 * * * * /opt/nexai/scripts/health-check.sh >> /var/log/nexai-health.log 2>&1
```

---

## 5. Recommended Tools (Future)

Untuk monitoring yang lebih komprehensif, implementasi tools berikut secara bertahap:

| Tool | Fungsi | Priority | Biaya |
|------|--------|----------|-------|
| **Prometheus + Grafana** | Metrics collection & dashboard | High | Free (self-hosted) |
| **Sentry** | Error tracking & performance | High | Free tier available |
| **Uptime Robot** | External uptime monitoring | Medium | Free (5 monitors) |
| **Better Uptime** | 24/7 ping + status page | Medium | Paid (starts $20/mo) |
| **HetrixTools** | Uptime + blacklist monitoring | Medium | Free tier available |
| **Loki + Promtail** | Log aggregation | Low | Free (self-hosted) |
| **PagerDuty** | Incident alerting | Low | Paid |

### Recommended stack:

```
Current:    Docker logs + Health endpoint + Cron
├── Phase 1: Prometheus + Grafana (metrics)
├── Phase 2: Sentry (error tracking)
├── Phase 3: Uptime Robot (external)
└── Phase 4: Loki (log aggregation)
```

### Prometheus config example:

```yaml
# /opt/nexai/monitoring/prometheus.yml
scrape_configs:
  - job_name: 'nexai'
    metrics_path: '/api/health'
    static_configs:
      - targets: ['localhost:80']
```

### Grafana dashboard:

Recommendation dashboard panels:
1. **Uptime** — Health check status (green/red)
2. **CPU/Memory** — Container resource usage
3. **Request Rate** — Requests per minute
4. **Error Rate** — 5xx errors per minute
5. **Response Time** — P50/P95/P99 latency
6. **Disk Usage** — Storage trend
7. **Audit Events** — Critical events timeline

---

## 6. Alert Response Playbook

| Alert | Severity | Response |
|-------|----------|----------|
| Container down | **CRITICAL** | Check logs, restart, notify team |
| CPU > 80% | **HIGH** | Check for runaway process, consider scaling |
| Disk > 85% | **HIGH** | Clean docker cache, resize volume |
| Memory > 90% | **HIGH** | Restart container, check for memory leak |
| Health check 503 | **CRITICAL** | Investigate DB/Redis connection |
| SSL cert expiring | **MEDIUM** | Check certbot renewal, run `certbot renew` |
| Backup failed | **HIGH** | Check disk space, check MySQL container |
| Rate limit hit | **LOW** | Check for abuse, adjust limit |

---

## 7. Monitoring Dashboard (CLI)

Quick dashboard menggunakan bash:

```bash
#!/bin/bash
# nexai-status.sh — Quick monitoring dashboard

echo "===== NEXAI STATUS ====="
echo "Time: $(date)"
echo ""

echo "--- Containers ---"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo ""
echo "--- Health ---"
curl -s http://localhost:80/api/health | python3 -m json.tool

echo ""
echo "--- System ---"
echo "CPU: $(top -bn1 | grep 'Cpu(s)' | awk '{print $2}')%"
echo "Memory: $(free -h | grep Mem | awk '{print $3 "/" $2}')"
echo "Disk: $(df -h / | tail -1 | awk '{print $3 "/" $2 " (" $5 ")"}')"

echo ""
echo "--- Recent Errors ---"
docker logs nexai-nextjs --tail 10 2>&1 | grep -i error || echo "No recent errors"
```

---

## Checklist Monitoring

- [ ] Health check endpoints berfungsi (200 OK)
- [ ] Docker HEALTHCHECK terkonfigurasi
- [ ] Error monitoring capture all ERROR level
- [ ] Audit log untuk AUTH & PERMISSION events
- [ ] Disk usage monitoring (cron atau tool)
- [ ] Alert untuk container down
- [ ] Alert untuk disk > 85%
- [ ] Alert untuk backup failure
- [ ] Incident response playbook tersedia
- [ ] Team knows how to access logs
