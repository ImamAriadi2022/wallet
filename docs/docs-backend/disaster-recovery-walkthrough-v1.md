# Disaster Recovery Walkthrough — NEXAI Backend

> **Document Version:** v1.0  
> **Last Updated:** 24 Juni 2026  
> **Purpose:** Step-by-step disaster recovery procedures for production incidents

---

## Scenario 1: Database Corruption

### Symptoms
- Health check returns degraded/failing
- API errors: `ER_TABLEACCESS_DENIED_ERROR`, `Table doesn't exist`
- Prisma query errors in logs
- Application returns 500 for database-dependent routes

### Steps to Restore from Backup

```bash
# 1. Identify the backup to restore from
ls -la /backups/mysql/

# 2. Stop the application (prevent writes during restore)
docker compose stop nextjs nginx

# 3. Restore MySQL from backup
docker compose exec -T mysql mysql -u root -p root nexai < /backups/mysql/nexai_2026-06-24.sql

# 4. Verify database integrity
docker compose exec mysql mysqlcheck -u root -p root --all-databases

# 5. Restart the application
docker compose start nextjs nginx

# 6. Verify health check
curl http://localhost:3000/api/health
```

### Alternative: Docker Volume Restore

```bash
# If using physical backup, restore the docker volume
docker compose down
docker volume rm wallet_mysql-data
docker volume create wallet_mysql-data
# Copy backup to volume location
docker run --rm -v wallet_mysql-data:/var/lib/mysql -v /backups/mysql:/backup alpine \
  tar xzf /backup/mysql-data-2026-06-24.tar.gz -C /var/lib/mysql
docker compose up -d
```

---

## Scenario 2: Container Failure

### Symptoms
- `docker ps` shows container exited/restarting
- Health check fails
- Application inaccessible

### Docker Restart

```bash
# 1. Check container status
docker ps -a | grep nexai

# 2. View logs for error details
docker compose logs nextjs --tail 50

# 3. Restart single container
docker compose restart nextjs

# 4. If container doesn't start, recreate it
docker compose up -d --force-recreate nextjs

# 5. Verify health after restart
curl http://localhost:3000/api/health/live
curl http://localhost:3000/api/health/ready
```

### Docker Recreate (Full)

```bash
# 1. Take down all services
docker compose down

# 2. Rebuild images (if code changed)
docker compose build

# 3. Start fresh
docker compose up -d

# 4. Verify all containers healthy
docker compose ps
```

---

## Scenario 3: Full Server Failure

### Symptoms
- Server unreachable (SSH fails)
- All services down
- VPS dashboard shows stopped instance

### Restore on New VPS

```bash
# 1. Provision new VPS (same specs or better)
# 2. Install dependencies
apt update && apt install -y docker.io docker-compose git

# 3. Clone repository
git clone https://github.com/yourorg/wallet.git /opt/nexai
cd /opt/nexai

# 4. Copy environment file from backup
scp user@old-server:/backups/env/.env.production .env.local

# 5. Restore MySQL from backup
docker compose up -d mysql
sleep 10
docker compose exec -T mysql mysql -u root -p root nexai < /backups/mysql/nexai_latest.sql

# 6. Start remaining services
docker compose up -d

# 7. Verify health
curl http://localhost:80/api/health
```

### Data Recovery Order

1. **Environment variables** — without these, nothing works
2. **Database dump** — all application data
3. **Docker volumes** — MySQL data directory (if no SQL dump)
4. **SSL certificates** — re-obtain from Let's Encrypt (or restore from backup)

---

## Scenario 4: Accidental Data Deletion

### Symptoms
- User reports missing data
- Admin reports accidental delete operation
- Audit log shows unexpected DELETE action

### Point-in-Time Recovery

```bash
# If you have periodic backups, restore to a point before the deletion:

# 1. Identify the deletion time from audit logs
# (check /api/admin/audit-logs for the DELETE action)

# 2. Restore the most recent backup BEFORE the deletion
docker compose exec -T mysql mysql -u root -p root nexai < /backups/mysql/nexai_pre_deletion.sql

# 3. Re-apply any legitimate changes that occurred AFTER the backup
# (this is why frequent backups are critical)
```

### If No Point-in-Time Backup Available

```bash
# 1. Stop the application
docker compose stop nextjs

# 2. Dump the current state (preserve evidence)
docker compose exec mysql mysqldump -u root -p root nexai > /backups/mysql/nexai_post_deletion.sql

# 3. Restore the latest full backup
docker compose exec -T mysql mysql -u root -p root nexai < /backups/mysql/nexai_latest_full.sql

# 4. Manually restore user data from application-level exports if available
# (e.g., user-exported data from /api/me/export)
```

---

## Validation Steps

### Verify Database Restore

```bash
# Check table counts match expected
docker compose exec mysql mysql -u root -p root nexai -e "
  SELECT COUNT(*) as users FROM User;
  SELECT COUNT(*) as transactions FROM Transaction;
  SELECT COUNT(*) as notifications FROM Notification;
"

# Verify specific user data
docker compose exec mysql mysql -u root -p root nexai -e "
  SELECT id, email, createdAt FROM User ORDER BY createdAt DESC LIMIT 5;
"
```

### Verify Application Health

```bash
# Full health check
curl http://localhost:80/api/health | jq .

# Should return:
# {
#   "status": "healthy",
#   "database": { "status": "connected" },
#   "memory": { ... },
#   "uptime": ...,
#   "version": "1.2"
# }

# Test a user-facing endpoint
curl -I http://localhost:80/api/auth/login
```

### Verify Nginx Config

```bash
# Check SSL (if configured)
curl -I https://nexai.app

# Check redirect
curl -I http://nexai.app  # Should get 301
```

---

## Recovery Time Objective (RTO)

| Scenario | Estimated RTO | Dependencies |
|----------|---------------|--------------|
| Database Corruption | 30 minutes | Backup availability |
| Container Failure | 5 minutes | Docker operational |
| Full Server Failure | 2 hours | VPS provisioning + DNS |
| Accidental Deletion | 1 hour | Point-in-time backup |

### Estimated: 30 minutes for DB restore

Typical database restore time assuming backup is accessible and database size is under 10GB.

---

## Recovery Point Objective (RPO)

| Backup Schedule | RPO | Data Loss on Failure |
|-----------------|-----|----------------------|
| Every 6 hours | 6 hours | Up to 6 hours of data |
| Every 12 hours | 12 hours | Up to 12 hours of data |
| Daily | 24 hours | Up to 24 hours of data |

> **RPO depends on backup schedule**. Configure backup frequency based on acceptable data loss tolerance.

### Current Recommendation
- **Critical data** (users, subscriptions, transactions): Every 6 hours
- **Activity data** (analytics, audit logs): Daily
- **Full backup**: Daily with 7-day retention
