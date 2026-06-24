# Backup Automation Strategy — NEXAI Phase 12 (Release Candidate)

> Strategi backup otomatis untuk database, volume Docker, dan file aplikasi.  
> Target: Production VPS Ubuntu 22.04 / 24.04.

---

## 1. Database Backup (mysqldump)

### Script backup database

Buat file `/opt/nexai/scripts/backup-mysql.sh`:

```bash
#!/bin/bash
# MySQL Backup Script — NEXAI
# Usage: ./backup-mysql.sh

set -e

# === CONFIGURATION ===
CONTAINER_NAME="nexai-mysql"
MYSQL_USER="nexai"
MYSQL_DATABASE="nexai"
MYSQL_PASSWORD="${MYSQL_PASSWORD:-}"  # Set via environment / .env
BACKUP_DIR="/backup/mysql"
RETENTION_DAYS=7
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/nexai-${TIMESTAMP}.sql"

# === PREPARE ===
mkdir -p "${BACKUP_DIR}"

# === BACKUP ===
echo "[$(date)] Starting MySQL backup..."
docker exec "${CONTAINER_NAME}" mysqldump -u "${MYSQL_USER}" -p"${MYSQL_PASSWORD}" \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    "${MYSQL_DATABASE}" > "${BACKUP_FILE}"

# === COMPRESS ===
gzip "${BACKUP_FILE}"
echo "[$(date)] Backup created: ${BACKUP_FILE}.gz"

# === CLEANUP OLD ===
find "${BACKUP_DIR}" -name "nexai-*.sql.gz" -mtime +${RETENTION_DAYS} -delete
echo "[$(date)] Old backups cleaned (retention: ${RETENTION_DAYS} days)"

# === VERIFY ===
BACKUP_SIZE=$(stat -c%s "${BACKUP_FILE}.gz" 2>/dev/null || echo 0)
if [ "${BACKUP_SIZE}" -gt 1000 ]; then
    echo "[$(date)] Backup verified: ${BACKUP_SIZE} bytes"
else
    echo "[$(date)] WARNING: Backup file terlalu kecil! Mungkin ada error."
    exit 1
fi
```

Buat executable:

```bash
chmod +x /opt/nexai/scripts/backup-mysql.sh
```

---

## 2. Docker Volume Backup

### Script backup volume

Buat file `/opt/nexai/scripts/backup-volumes.sh`:

```bash
#!/bin/bash
# Docker Volume Backup Script — NEXAI
# Usage: ./backup-volumes.sh

set -e

# === CONFIGURATION ===
BACKUP_DIR="/backup/volumes"
RETENTION_DAYS=30
TIMESTAMP=$(date +%Y%m%d)
VOLUMES=("mysql-data" "redis-data" "uploads-data")

# === BACKUP ===
mkdir -p "${BACKUP_DIR}"

for VOLUME in "${VOLUMES[@]}"; do
    echo "[$(date)] Backing up volume: ${VOLUME}..."
    docker run --rm \
        -v "${VOLUME}:/data" \
        -v "${BACKUP_DIR}:/backup" \
        alpine \
        tar czf "/backup/${VOLUME}-${TIMESTAMP}.tar.gz" -C /data .
    echo "[$(date)] Volume backup created: ${VOLUME}-${TIMESTAMP}.tar.gz"
done

# === CLEANUP OLD ===
find "${BACKUP_DIR}" -name "*.tar.gz" -mtime +${RETENTION_DAYS} -delete
echo "[$(date)] Old volume backups cleaned (retention: ${RETENTION_DAYS} days)"
```

### List volume yang perlu di-backup:

| Volume | Container | Isi | Prioritas |
|--------|-----------|-----|-----------|
| `mysql-data` | nexai-mysql | Data database | **Critical** |
| `redis-data` | nexai-redis | Cache (opsional) | Medium |
| `uploads-data` | nexai-nextjs | File upload user | High |

---

## 3. Full Backup (All-in-One)

Buat file `/opt/nexai/scripts/backup-full.sh`:

```bash
#!/bin/bash
# Full Backup — NEXAI (menjalankan semua backup)
set -e

SCRIPT_DIR="/opt/nexai/scripts"

echo "===== NEXAI FULL BACKUP ====="
echo "Started: $(date)"
echo ""

# 1. Database backup
${SCRIPT_DIR}/backup-mysql.sh
echo ""

# 2. Volume backup  
${SCRIPT_DIR}/backup-volumes.sh
echo ""

# 3. Copy backup ke remote (optional)
# rsync -avz /backup/ user@backup-server:/backup/nexai/

echo "===== BACKUP COMPLETE ====="
echo "Finished: $(date)"
```

---

## 4. Backup Schedule (Cron)

Pasang cron jobs dengan `crontab -e`:

### Schedule configuration:

```bash
# === NEXAI BACKUP CRON ===

# Daily backup — setiap jam 02:00
0 2 * * * /opt/nexai/scripts/backup-mysql.sh >> /var/log/nexai-backup-daily.log 2>&1

# Weekly backup — setiap Minggu jam 03:00
0 3 * * 0 /opt/nexai/scripts/backup-volumes.sh >> /var/log/nexai-backup-weekly.log 2>&1

# Monthly full backup — tanggal 1 jam 04:00
0 4 1 * * /opt/nexai/scripts/backup-full.sh >> /var/log/nexai-backup-monthly.log 2>&1
```

### Penjelasan schedule:

| Frequency | Time | Script | Output |
|-----------|------|--------|--------|
| **Daily** | Every day 02:00 | `backup-mysql.sh` | Database dump compressed |
| **Weekly** | Sunday 03:00 | `backup-volumes.sh` | Volume tar.gz files |
| **Monthly** | 1st 04:00 | `backup-full.sh` | All backups + optional offsite |

### Manajemen cron:

```bash
# Lihat cron yang aktif
crontab -l

# Edit cron
crontab -e

# Cek log backup
tail -f /var/log/nexai-backup-daily.log
```

---

## 5. Retention Policy

| Backup Type | Retention | Jumlah Maks | Contoh File |
|-------------|-----------|-------------|-------------|
| **Daily** | 7 hari | 7 file | `nexai-20260624-020000.sql.gz` |
| **Weekly** | 4 minggu | 4 file | `mysql-data-20260621.tar.gz` |
| **Monthly** | 12 bulan | 12 file | `full-backup-20260601.tar.gz` |

### Alur retention:

```
/backup/
├── mysql/
│   ├── nexai-20260624.sql.gz    ← hari ini (keep)
│   ├── nexai-20260623.sql.gz    ← kemarin (keep)
│   ├── nexai-20260622.sql.gz    ← (keep)
│   ├── ... (total max 7)
│   └── nexai-20260617.sql.gz    ← otomatis dihapus setelah >7 hari
├── volumes/
│   ├── mysql-data-20260621.tar.gz  ← minggu ini (keep)
│   ├── mysql-data-20260614.tar.gz  ← (keep)
│   ├── mysql-data-20260607.tar.gz  ← (keep)
│   ├── mysql-data-20260531.tar.gz  ← (keep)
│   └── mysql-data-20260524.tar.gz  ← otomatis dihapus setelah >4 minggu
└── monthly/
    └── full-backup-20260601.tar.gz  ← keep 12 bulan
```

> **Recommendation:** Untuk retention lebih panjang, tambahkan backup ke object storage (S3 / Google Cloud Storage / B2) menggunakan `rclone` atau `aws s3 cp`.

---

## 6. Restore Procedure

### Database restore

```bash
# 1. Pilih backup file
BACKUP_FILE="/backup/mysql/nexai-20260624-020000.sql.gz"

# 2. Decompress
gunzip -c "${BACKUP_FILE}" > /tmp/nexai-restore.sql

# 3. Restore ke container MySQL
docker exec -i nexai-mysql mysql -u nexai -pYOUR_PASSWORD nexai < /tmp/nexai-restore.sql

# 4. Verifikasi
docker exec -i nexai-mysql mysql -u nexai -pYOUR_PASSWORD nexai -e "SELECT COUNT(*) FROM users;"

# 5. Bersihkan
rm /tmp/nexai-restore.sql
```

**Atau satu baris:**

```bash
gunzip -c /backup/mysql/nexai-20260624-020000.sql.gz | docker exec -i nexai-mysql mysql -u nexai -pYOUR_PASSWORD nexai
```

### Docker volume restore

```bash
# 1. Stop container yang pakai volume
docker stop nexai-mysql

# 2. Hapus volume lama (opsional — backup dulu!)
docker volume rm mysql-data

# 3. Buat volume baru
docker volume create mysql-data

# 4. Restore dari backup
docker run --rm \
    -v mysql-data:/data \
    -v /backup/volumes:/backup \
    alpine \
    tar xzf "/backup/mysql-data-20260621.tar.gz" -C /data

# 5. Start ulang container
docker start nexai-mysql

# 6. Verifikasi
docker logs nexai-mysql --tail 20
```

### Restore checklist:

| Step | Action | Verifikasi |
|------|--------|------------|
| 1 | Pilih backup file | File exists, size > 1KB |
| 2 | Backup data existing (optional) | `docker exec nexai-mysql mysqldump ...` |
| 3 | Hentikan service | `docker stop nexai-nextjs nexai-mysql` |
| 4 | Restore database | Success message |
| 5 | Start service | `docker start nexai-mysql nexai-nextjs` |
| 6 | Verifikasi data | Health check, data sample |
| 7 | Notifikasi team | ✅ |

---

## 7. Backup Monitoring

### Check backup file size

```bash
# Daily check
ls -lh /backup/mysql/ | tail -5

# Alert jika file terlalu kecil (indikasi error)
WARN_SIZE=1000  # bytes
for f in /backup/mysql/*.sql.gz; do
    size=$(stat -c%s "$f")
    if [ "$size" -lt "$WARN_SIZE" ]; then
        echo "WARNING: $f only ${size} bytes"
    fi
done
```

### Verify backup integrity

```bash
# Gzip integrity check
for f in /backup/mysql/*.sql.gz; do
    if gunzip -t "$f"; then
        echo "✅ $f — valid"
    else
        echo "❌ $f — CORRUPTED"
    fi
done
```

### Alert jika backup gagal

Buat script monitoring `/opt/nexai/scripts/check-backup.sh`:

```bash
#!/bin/bash
# Backup monitoring — jalan setiap jam via cron

BACKUP_DIR="/backup/mysql"
ALERT_EMAIL="admin@nexai.app"

# Cek backup terakhir
LAST_BACKUP=$(ls -t "${BACKUP_DIR}"/*.sql.gz 2>/dev/null | head -1)

if [ -z "${LAST_BACKUP}" ]; then
    echo "No backup found!" | mail -s "🚨 NEXAI: Backup FAILED" "${ALERT_EMAIL}"
    exit 1
fi

# Cek umur backup
LAST_TIME=$(stat -c%Y "${LAST_BACKUP}")
NOW=$(date +%s)
AGE=$(( (NOW - LAST_TIME) / 3600 ))

if [ "${AGE}" -gt 26 ]; then  # Lebih dari 26 jam (toleransi 2 jam dari schedule 24 jam)
    echo "Backup too old: ${AGE} hours" | mail -s "⚠️ NEXAI: Backup stale" "${ALERT_EMAIL}"
    exit 1
fi

echo "✅ Backup OK — Last: $(basename ${LAST_BACKUP}), Age: ${AGE}h"
```

### Monitoring dashboard (recommended):

| Metric | Tool | Check |
|--------|------|-------|
| Backup file size | `ls -lh` / Prometheus | Growth trend |
| Backup age | Script di atas | < 26 jam |
| Backup integrity | `gunzip -t` | Monthly verification |
| Disk usage | `df -h /backup` | < 85% |

---

## 8. Offsite Backup (Optional)

### Rsync ke server backup:

```bash
rsync -avz --delete /backup/ user@backup-server:/backup/nexai/
```

### Sync ke S3 (menggunakan `aws` CLI):

```bash
# Install AWS CLI
apt install -y awscli

# Konfigurasi
aws configure

# Sync backup
aws s3 sync /backup/ s3://nexai-backup/production/
```

### Sync ke Google Cloud Storage:

```bash
# Install gsutil
apt install -y google-cloud-sdk

# Copy backup
gsutil -m rsync -r /backup/ gs://nexai-backup/
```

---

## Script Directory Structure

```
/opt/nexai/scripts/
├── backup-mysql.sh         ← Daily database backup
├── backup-volumes.sh       ← Weekly volume backup
├── backup-full.sh          ← Monthly full backup
├── restore-mysql.sh        ← Database restore helper
├── check-backup.sh         ← Backup monitoring
└── cleanup-old-backups.sh  ← Manual cleanup jika perlu
```

---

## Quick Recovery (Emergency)

Jika database corrupt dan perlu restore cepat:

```bash
# 1. Stop Next.js (cegah request baru)
docker stop nexai-nextjs

# 2. Restore database terbaru
gunzip -c /backup/mysql/$(ls -t /backup/mysql/*.sql.gz | head -1) | \
    docker exec -i nexai-mysql mysql -u nexai -pYOUR_PASSWORD nexai

# 3. Start Next.js
docker start nexai-nextjs

# 4. Verifikasi
curl http://localhost:80/api/health
```

---

## Checklist Backup

- [ ] Backup scripts sudah dibuat dan executable
- [ ] Cron jobs terdaftar (`crontab -l`)
- [ ] Backup berjalan sukses (cek log)
- [ ] Retention policy sudah di-set
- [ ] Restore procedure sudah di-test
- [ ] Backup monitoring aktif
- [ ] Offsite backup (optional) sudah dikonfigurasi
- [ ] Tim tahu cara restore di emergency
