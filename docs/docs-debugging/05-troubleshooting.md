# 05 — Troubleshooting

## Database

### MySQL container gagal start

```bash
# Cek log
docker compose -f docker-compose.debug.yml logs mysql

# Mungkin port 3306 sudah dipakai
sudo lsof -i :3306
# atau
netstat -tlnp | grep 3306

# Ganti port di docker-compose.debug.yml jika perlu
# ports: "3307:3306"
# Lalu update .env.local: DATABASE_URL="mysql://nexai:nexai@localhost:3307/nexai"
```

### Can't connect to MySQL

```bash
# Pastikan container running
docker compose -f docker-compose.debug.yml ps

# Test koneksi dari host
docker exec -it nexai-mysql-debug mysql -u nexai -pnexai -e "SELECT 1"

# Test koneksi dari Node.js
npx prisma db execute --stdin <<< "SELECT 1"
```

### Prisma Client errors

```bash
# Generate ulang
npx prisma generate

# Kalau masih error, hapus node_modules/.prisma
rm -rf node_modules/.prisma
npx prisma generate
```

### Migration error

```bash
# Cek status
npx prisma migrate status

# Reset (data hilang)
npx prisma migrate reset --force
```

## Dev Server

### Port 3000 sudah dipakai

```bash
# Cari proses
sudo lsof -i :3000
# atau
lsof -i :3000

# Kill
kill -9 <PID>

# Atau ganti port
npx next dev --turbopack -p 3001

# Update .env.local juga
NEXT_PUBLIC_APP_URL="http://localhost:3001"
```

### HMR tidak bekerja / Fast Refresh error

```bash
# 1. Refresh browser (hard refresh: Ctrl+Shift+R)
# 2. Restart dev server (Ctrl+C, then npm run dev)
# 3. Hapus .next cache
rm -rf .next
npm run dev
```

### Module not found

```bash
# Dependency baru? Install ulang
npm install

# Atau
rm -rf node_modules
npm install
```

### Build error saat development

```bash
# Cek error detail
npx tsc --noEmit

# Next.js dev server tetap jalan meski ada TS error
# Error muncul di terminal dan browser overlay
```

## Docker

### Docker tidak ada di sistem

Install Docker:

```bash
# Ubuntu/Debian
sudo apt install docker.io docker-compose-v2
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
# Logout & login kembali
```

### Permission denied (Docker socket)

```bash
sudo usermod -aG docker $USER
# Logout & login kembali, atau
newgrp docker
```

### Container restart terus

```bash
# Cek log
docker compose -f docker-compose.debug.yml logs --tail=50 mysql

# Health check gagal? Tunggu 30 detik (start_period)
# Atau resources kurang
```

## Environment

### Env tidak terbaca

```bash
# Pastikan .env.local ada
ls -la .env.local

# Hapus .env.local jika ingin pakai .env
# Next.js priority: .env.local > .env > .env.example
```

### JWT error / invalid signature

```bash
# Regenerate secret (hanya untuk debug)
# Update JWT_SECRET di .env.local
# Restart dev server
```

## Masih Error?

Cek log lengkap:

```bash
# Semua log container
docker compose -f docker-compose.debug.yml logs

# Log Next.js
npm run dev 2>&1 | tee /tmp/nextjs-dev.log

# Prisma debug
DATABASE_URL="mysql://nexai:nexai@localhost:3306/nexai" npx prisma db execute --stdin <<< "SELECT 1" --verbose
```
