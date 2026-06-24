# Backup & Recovery — v1

## Database Backup

### mysqldump (Direct)
```bash
mysqldump -h localhost -u nexai -p nexai > backup_$(date +%F).sql
```

### Docker exec Approach
```bash
docker exec nexai-mysql mysqldump -u nexai -pnexai nexai > backup_$(date +%F).sql
```

Dengan kompresi:
```bash
docker exec nexai-mysql mysqldump -u nexai -pnexai nexai | gzip > backup_$(date +%F).sql.gz
```

### Cron Suggestion
```bash
# Daily 02:00 — backup dan simpan 7 hari terakhir
0 2 * * * docker exec nexai-mysql mysqldump -u nexai -pnexai nexai | gzip > /backups/daily/nexai_$(date +\%F).sql.gz && find /backups/daily -mtime +7 -delete

# Weekly 03:00 — backup full untuk archive (disimpan 30 hari)
0 3 * * 0 docker exec nexai-mysql mysqldump -u nexai -pnexai --all-databases | gzip > /backups/weekly/nexai_full_$(date +\%F).sql.gz && find /backups/weekly -mtime +30 -delete
```

## Database Restore

### mysql Command (Direct)
```bash
mysql -h localhost -u nexai -p nexai < backup_2026-06-24.sql
```

### Docker exec Approach
```bash
gunzip -c backup_2026-06-24.sql.gz | docker exec -i nexai-mysql mysql -u nexai -pnexai nexai
```

### Restore to Specific Container
```bash
docker cp backup.sql nexai-mysql:/tmp/
docker exec nexai-mysql mysql -u nexai -pnexai nexai < /tmp/backup.sql
```

## Docker Volume Backup

Backup named volume `mysql-data`:
```bash
# Stop container
docker stop nexai-mysql

# Backup volume ke archive
docker run --rm -v mysql-data:/source -v /backups/volumes:/dest alpine tar czf /dest/mysql-data_$(date +%F).tar.gz -C /source .

# Start container
docker start nexai-mysql
```

Restore volume:
```bash
docker stop nexai-mysql
docker run --rm -v mysql-data:/target -v /backups/volumes:/source alpine tar xzf /source/mysql-data_2026-06-24.tar.gz -C /target
docker start nexai-mysql
```

## Environment Recovery

### .env / .env.local
- Simpan salinan `.env.local` di vault terpisah (Bitwarden/1Password)
- Template disimpan di `.env.example` (committed ke repo)
- JANGAN commit `.env.local` atau `.env` ke git

### Secrets Management
| Secret | Source | Rotation |
|--------|--------|----------|
| JWT_SECRET | .env.local | 90 hari |
| JWT_REFRESH_SECRET | .env.local | 90 hari |
| DATABASE_URL | .env.local | Saat ganti DB |
| MYSQL_ROOT_PASSWORD | docker-compose.yml | 90 hari |

### Recovery Steps
```bash
# 1. Clone repo
git clone <repo> && cd wallet

# 2. Copy .env.example → .env.local
cp .env.example .env.local
# Edit values from vault

# 3. Start services
docker compose up -d

# 4. Restore database
gunzip -c backup.sql.gz | docker exec -i nexai-mysql mysql -u nexai -pnexai nexai

# 5. Build & run
npm install && npm run build && npm start
```

## Full System Recovery

Disaster recovery step-by-step:

1. **Prerequisites**: Docker, Node.js 20+, Git
2. **Clone**: `git clone <repo> && cd wallet`
3. **Environment**: Copy `.env.example` → `.env.local`, isi secrets dari vault
4. **Docker**: `docker compose up -d` (MySQL + Nginx + Next.js)
5. **Database Restore**: Gunakan mysql command di atas
6. **Prisma Sync**: `npx prisma generate && npx prisma migrate deploy`
7. **Verify**: `curl http://localhost:3000/api/health` → status `healthy`
8. **Nginx**: Pastikan SSL cert valid (Let's Encrypt / certbot)

**Estimated RTO**: 15–30 menit (depend on DB size)

## Backup Verification

Test yang harus dilakukan:

1. **Integrity Test**: `gunzip -t backup.sql.gz` — pastikan file tidak corrupt
2. **Restore Test**: Restore ke container staging, `SELECT COUNT(*) FROM User` — bandingkan dengan production
3. **Automation Check**: `docker exec nexai-mysql mysqlcheck -u nexai -pnexai --all-databases`
4. **Size Monitoring**: Backup file size harus wajar (alert jika > 2x dari baseline)

### Automated Verification Script
```bash
#!/bin/bash
# verify-backup.sh
BACKUP=$1
gunzip -t "$BACKUP" || { echo "FAIL: Corrupt backup"; exit 1; }
SIZE=$(stat -c%s "$BACKUP")
echo "PASS: Backup size $SIZE bytes"
```
