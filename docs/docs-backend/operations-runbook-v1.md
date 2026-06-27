# Operations Runbook — NEXAI Backend

> **Document Version:** v1.0  
> **Last Updated:** 24 Juni 2026  
> **Purpose:** Day-to-day operations procedures for production infrastructure

---

## Daily Operations

### Check Health Endpoint

```bash
# Full health check
curl http://localhost:80/api/health

# Expected response:
# {
#   "success": true,
#   "data": {
#     "status": "healthy",
#     "database": { "status": "connected", "responseTime": "2ms" },
#     "memory": { "heapUsed": 45000000, "heapTotal": 90000000 },
#     "uptime": 3600,
#     "version": "1.2"
#   }
# }
```

### Review Error Logs

```bash
# Application errors (last 50 lines)
docker compose logs nextjs --tail 50

# Nginx errors
docker compose logs nginx --tail 50

# MySQL errors
docker compose logs mysql --tail 50

# Error monitoring (via admin dashboard)
# GET /api/admin/system-health
```

### Liveness Check

```bash
curl http://localhost:80/api/health/live
# Expected: { "status": "alive" }
```

### Readiness Check

```bash
curl http://localhost:80/api/health/ready
# Expected: { "status": "ready" }
```

---

## Weekly Operations

### Check Analytics Retention Stats

```bash
curl http://localhost:3000/api/admin/analytics/retention \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Review Audit Logs

```bash
# Recent audit log entries
curl http://localhost:3000/api/admin/audit-logs?limit=20 \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Check for failed actions
curl "http://localhost:3000/api/admin/audit-logs?search=error&limit=20" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Verify Container Status

```bash
docker compose ps
# All three services should be "Up (healthy)"
```

### Check Disk Usage

```bash
df -h /var/lib/docker
du -sh /backups/mysql
```

---

## Monthly Operations

### Run Backup

```bash
# SQL dump
docker compose exec mysql mysqldump -u root -p root nexai \
  > /backups/mysql/nexai_$(date +%Y-%m-%d).sql

# Compress
gzip /backups/mysql/nexai_$(date +%Y-%m-%d).sql

# Keep last 30 days, remove older
find /backups/mysql -name "*.sql.gz" -mtime +30 -delete
```

### Verify Restore Procedure

Run a restore test in a staging or isolated environment:

```bash
# 1. Create test database
docker compose exec mysql mysql -u root -p root -e "CREATE DATABASE nexai_test;"

# 2. Restore backup to test database
docker compose exec -T mysql mysql -u root -p root nexai_test \
  < /backups/mysql/nexai_latest.sql

# 3. Verify data integrity
docker compose exec mysql mysql -u root -p root nexai_test -e "
  SELECT COUNT(*) as users FROM User;
  SELECT COUNT(*) as transactions FROM Transaction;
"

# 4. Drop test database
docker compose exec mysql mysql -u root -p root -e "DROP DATABASE nexai_test;"
```

### Review Performance

```bash
# Check response times via health endpoint
curl http://localhost:80/api/health | jq .data.database.responseTime

# Monitor container resource usage
docker stats --no-stream

# Check for slow queries (MySQL)
docker compose exec mysql mysql -u root -p root -e "
  SELECT * FROM performance_schema.events_statements_summary_by_digest
  ORDER BY SUM_TIMER_WAIT DESC LIMIT 10;
"
```

---

## Backup Validation

### Restore Test (Monthly)

```bash
# 1. Spin up staging environment
# 2. Restore latest backup
# 3. Run health checks
# 4. Verify critical data (user count, transaction count)
# 5. Run test suite
# 6. Document results
```

### Backup Size Check

```bash
ls -lh /backups/mysql/nexai_latest.sql.gz
```

If backup size is unexpectedly small → investigate (may indicate corrupted or empty backup).

### Backup Integrity

```bash
# Verify gzip integrity
gzip -t /backups/mysql/nexai_2026-06-24.sql.gz

# Verify SQL syntax (dry run)
zcat /backups/mysql/nexai_2026-06-24.sql.gz | head -100 | docker compose exec -T mysql mysql -u root -p root nexai --force
```

---

## Incident Handling

### Container Crash

```bash
# 1. Check which container failed
docker compose ps

# 2. View logs
docker compose logs --tail 50 <service>

# 3. Restart the container
docker compose restart <service>

# 4. If restart fails, recreate
docker compose up -d --force-recreate <service>

# 5. Verify health
curl http://localhost:80/api/health
```

### Database Down

```bash
# 1. Check MySQL container
docker compose ps mysql

# 2. View MySQL logs
docker compose logs mysql --tail 50

# 3. Try restarting MySQL
docker compose restart mysql

# 4. If MySQL won't start, check data volume
docker volume inspect wallet_mysql-data

# 5. Restore from backup if data corruption
# (see disaster-recovery-walkthrough-v1.md)
```

### High Memory Usage

```bash
# 1. Check current memory usage
docker stats --no-stream

# 2. Identify which container is consuming memory
# 3. Check application logs for memory leaks
docker compose logs nextjs --tail 100

# 4. Restart the affected service
docker compose restart nextjs

# 5. If recurring, investigate:
# - Database query patterns (missing indexes)
# - Memory leak in application code
# - Need for increased memory limits
```

---

## Container Management

### Restart

```bash
# Restart single service
docker compose restart nextjs

# Restart all services
docker compose restart

# Graceful restart with health check
docker compose restart nextjs && sleep 5 && curl http://localhost:80/api/health
```

### Logs

```bash
# Follow logs
docker compose logs -f nextjs

# Last N lines
docker compose logs --tail 100 nextjs

# Filter by time
docker compose logs --since 10m nextjs
```

### Exec

```bash
# Access container shell
docker compose exec nextjs sh

# Run Prisma commands
docker compose exec nextjs npx prisma studio

# MySQL client
docker compose exec mysql mysql -u root -p root nexai
```

---

## Healthcheck Troubleshooting

### Common Issues and Fixes

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| nextjs healthcheck failing | App not started within start_period | Increase `start_period` in docker-compose.yml |
| mysql healthcheck failing | MySQL not ready | Increase `interval` or `retries` |
| nginx healthcheck failing | nextjs not healthy yet | Check startup order dependencies |
| Intermittent health failures | Resource exhaustion | Check `docker stats`, adjust resource limits |
| Health endpoint returns wrong status | Database connection pool exhausted | Increase Prisma connection limit |
| nginx returns 502 Bad Gateway | nextjs crashed or unavailable | Check `docker compose ps nextjs` |
| Rate limit not working | Nginx config not reloaded | `docker compose exec nginx nginx -s reload` |
| SSL certificate expired | Auto-renewal failed | `certbot renew` manually, check cron |

### Health Check Endpoint Response Codes

| Status Code | Meaning |
|-------------|---------|
| 200 | Service is healthy |
| 503 | Service is unhealthy (maintenance mode or degraded) |
| 500 | Internal server error (malfunction) |

### Monitoring Recommendations

- Set up external uptime monitoring (e.g., UptimeRobot, Pingdom)
- Configure alert on health check failure (email, Slack, webhook)
- Log all health check failures to external monitoring service
- Set up PagerDuty or similar for on-call rotation
