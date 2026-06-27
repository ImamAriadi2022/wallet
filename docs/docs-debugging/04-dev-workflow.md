# 04 — Daily Dev Workflow

## Start Development (Setiap Hari)

```bash
# 1. Pastikan MySQL jalan
docker compose -f docker-compose.debug.yml ps

# Kalau belum jalan
docker compose -f docker-compose.debug.yml up -d

# 2. Jalankan dev server
npm run dev
```

Buka http://localhost:3000

## Stop Development

```bash
# Stop dev server: Ctrl+C di terminal
# MySQL bisa dibiarkan jalan (data tetap ada)

# Jika ingin stop MySQL juga
docker compose -f docker-compose.debug.yml down
```

## Typical Day Flow

```bash
# Pagi: start
docker compose -f docker-compose.debug.yml up -d   # (sudah jalan, skip)
npm run dev

# Coding... hot reload otomatis
# Ganti branch
git checkout feature/xyz
npm install                    # jika ada dependency baru
npx prisma generate            # jika ada perubahan schema di branch lain
npx prisma migrate deploy      # jalankan migrasi baru dari branch lain

# Sore: selesai
# Ctrl+C (stop dev server)
# docker compose -f docker-compose.debug.yml down   # optional
```

## Git Workflow

```bash
# Sebelum checkout branch lain
npm run build    # pastikan tidak error
npx tsc --noEmit # type check cepat

# Setelah checkout branch dengan perubahan Prisma schema
npx prisma generate
npx prisma migrate deploy
```

## Reset & Clean

```bash
# Bersihkan semua container + volume (data hilang)
docker compose -f docker-compose.debug.yml down -v

# Reset database Prisma
npx prisma migrate reset --force

# Bersihkan node_modules (jarang perlu)
rm -rf node_modules .next
npm install
```

## Kombinasi Perintah Cepat

```bash
# Full restart (database + dev server)
docker compose -f docker-compose.debug.yml down
docker compose -f docker-compose.debug.yml up -d
sleep 5
npm run dev
```

## Check Status

```bash
# Cek container MySQL
docker compose -f docker-compose.debug.yml ps

# Cek log MySQL
docker compose -f docker-compose.debug.yml logs mysql --tail=20

# Cek koneksi database
npx prisma db execute --stdin <<< "SELECT COUNT(*) as user_count FROM User;"
```
