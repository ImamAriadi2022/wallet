# VPS Deployment Guide — NEXAI Phase 12 (Release Candidate)

> Panduan langkah demi langkah untuk deploy NEXAI ke VPS production.  
> Target: **Ubuntu 22.04 / 24.04 LTS**

---

## 1. Persiapan VPS (Ubuntu 22.04/24.04)

SSH ke VPS:

```bash
ssh root@YOUR_VPS_IP
```

Update system packages:

```bash
apt update && apt upgrade -y
```

Install dependencies:

```bash
apt install -y docker.io docker-compose-v2 git curl wget
```

Pastikan Docker berjalan:

```bash
systemctl enable --now docker
docker --version
docker compose version
```

---

## 2. Clone Repository

```bash
git clone https://github.com/your-org/nexai.git /opt/nexai
cd /opt/nexai
```

> Ganti `your-org` dengan nama organisasi GitHub kamu.  
> Jika menggunakan SSH key: `git clone git@github.com:your-org/nexai.git /opt/nexai`

---

## 3. Setup Environment

Copy template environment file:

```bash
cp .env.production.example .env
nano .env
```

**Wajib diisi:**

| Variable | Deskripsi | Contoh |
|----------|-----------|--------|
| `DATABASE_URL` | MySQL connection string | `mysql://nexai:password@nexai-mysql:3306/nexai` |
| `JWT_SECRET` | Secret untuk access token | *(generate dengan `openssl rand -base64 32`)* |
| `JWT_REFRESH_SECRET` | Secret untuk refresh token | *(beda dengan JWT_SECRET)* |
| `APP_URL` | Public URL aplikasi | `https://nexai.app` |
| `NEXTAUTH_SECRET` | Secret untuk NextAuth | *(generate random)* |

Generate secrets:

```bash
openssl rand -base64 32
```

Jalankan 2–3 kali untuk mendapatkan nilai berbeda untuk masing-masing secret.

---

## 4. Build & Run Container

```bash
docker compose -f docker-compose.production.yml up -d --build
```

Perintah ini akan:
- Build image Next.js
- Pull image MySQL, Redis, Nginx
- Create dan start semua container
- Restart otomatis jika crash (kecuali dihentikan manual)

Verifikasi container berjalan:

```bash
docker ps
```

Pastikan semua service status `Up`.

---

## 5. Database Migration (first time only)

Jalankan migration SQL secara berurutan:

```bash
docker exec -i nexai-mysql mysql -u nexai -pYOUR_PASSWORD nexai < prisma/migrations/add_finance_domain/migration.sql
docker exec -i nexai-mysql mysql -u nexai -pYOUR_PASSWORD nexai < prisma/migrations/add_auth_tables/migration.sql
# ... repeat for all migration files in prisma/migrations/
```

> **Catatan:** Migration ini hanya perlu dijalankan sekali saat pertama deploy.  
> Untuk update selanjutnya, gunakan `npx prisma migrate deploy` via container.

---

## 6. Seed Database

```bash
docker exec nexai-nextjs npx prisma db seed
```

Perintah ini mengisi data awal seperti:
- Role dan permission default
- Admin user pertama
- Konfigurasi sistem

> Jika ada error "not found", pastikan container nexai-nextjs sudah siap:  
> `docker logs nexai-nextjs --tail 50`

---

## 7. Verify Health Check

Verifikasi bahwa aplikasi berjalan dengan benar:

```bash
curl http://localhost:80/api/health
```

**Expected response:**

```json
{
  "status": "ok",
  "timestamp": "2026-06-24T10:00:00.000Z",
  "uptime": 120
}
```

```bash
curl http://localhost:80/api/health/live
```

**Expected response:** `ok` (simple liveness check — ideal untuk load balancer)

```bash
curl http://localhost:80/api/health/ready
```

**Expected response:** `ok` (readiness check — memastikan DB dan Redis siap)

> Jika health check gagal, lihat [Troubleshooting](#Troubleshooting).

---

## 8. Setup Nginx & SSL

```bash
# Lihat panduan SSL terpisah
nano /opt/nexai/docs/ssl-deployment-v1.md
```

Inti dari setup Nginx:
- Reverse proxy ke `http://localhost:3000` (Next.js)
- Static file serving untuk uploads
- SSL termination dengan Certbot
- Rate limiting & security headers

> Lanjut ke: **[SSL Deployment Guide](./ssl-deployment-v1.md)**

---

## 9. Setup Backup

```bash
# Lihat panduan backup terpisah
nano /opt/nexai/docs/backup-automation-v1.md
```

Backup mencakup:
- Database MySQL daily
- Docker volume weekly
- File uploads monthly

> Lanjut ke: **[Backup Automation Strategy](./backup-automation-v1.md)**

---

## 10. Monitoring

```bash
# Lihat panduan monitoring terpisah
nano /opt/nexai/docs/monitoring-v1.md
```

Monitoring mencakup:
- Health check endpoints (liveness, readiness, full)
- Docker container stats
- Audit logs

> Lanjut ke: **[Monitoring Strategy](./monitoring-v1.md)**

---

## Troubleshooting

### Container crash loop

```bash
docker logs nexai-nextjs --tail 100
```

Penyebab umum:
- `DATABASE_URL` salah → koneksi MySQL gagal
- `JWT_SECRET` kosong → server tidak bisa start
- Port 80/443 sudah dipakai → stop service lain

### Database connection refused

```bash
# Cek apakah MySQL container running
docker ps | grep mysql

# Cek log MySQL
docker logs nexai-mysql --tail 50

# Jika perlu restart
docker restart nexai-mysql
```

### Permission denied saat akses volume

```bash
# Perbaiki permission
chown -R 1000:1000 /opt/nexai/data
# atau sesuai user UID container
```

### Port already in use

```bash
# Cek proses yang menggunakan port 80/443
netstat -tulpn | grep -E ':80|:443'

# Hentikan proses lain
systemctl stop nginx  # jika nginx terinstall sebelumnya
# atau
kill -9 <PID>
```

### Migration gagal

```bash
# Cek apakah tabel sudah ada
docker exec -i nexai-mysql mysql -u nexai -pYOUR_PASSWORD nexai -e "SHOW TABLES;"

# Rollback migration jika perlu
docker exec -i nexai-mysql mysql -u nexai -pYOUR_PASSWORD nexai < prisma/migrations/rollback/migration.sql
```

---

## Checklist Deploy

- [ ] VPS sudah di-update (`apt update && apt upgrade`)
- [ ] Docker & Docker Compose terinstall
- [ ] Repository sudah diclone
- [ ] File `.env` sudah diisi lengkap
- [ ] Secret values sudah di-generate
- [ ] Container build & running tanpa error
- [ ] Database migration sukses
- [ ] Seed data berhasil
- [ ] Health check semua endpoint `200 OK`
- [ ] Domain DNS sudah mengarah ke IP VPS
- [ ] SSL certificate valid
- [ ] Backup cron sudah terdaftar
- [ ] Monitoring berfungsi
