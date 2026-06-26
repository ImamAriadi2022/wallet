# 01 — Setup Awal

Panduan lengkap setup lingkungan debugging dari awal.

## Prasyarat

- Node.js 20+ (sesuai Dockerfile)
- Docker & Docker Compose
- npm

## Langkah-langkah

### 1. Clone Repository

```bash
git clone <repo-url>
cd wallet
```

### 2. Setup Environment Variables

```bash
cp .env.debug .env.local
```

Ini akan mengaktifkan mode `development` dan mengarahkan DATABASE_URL ke `localhost:3306`.

### 3. Install Dependencies

```bash
npm install
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

Menghasilkan TypeScript types dari `prisma/schema.prisma`.

### 5. Start MySQL Container

```bash
docker compose -f docker-compose.debug.yml up -d
```

Cek status:

```bash
docker compose -f docker-compose.debug.yml ps
docker compose -f docker-compose.debug.yml logs -f mysql
```

Tunggu sampai health check lulus (30-60 detik pertama).

### 6. Jalankan Migrasi Database

```bash
npx prisma migrate deploy
```

### 7. Seed Data Awal

```bash
npx prisma db seed
```

### 8. Jalankan Dev Server

```bash
npm run dev
```

Buka http://localhost:3000

## Verifikasi Setup

```bash
# Cek koneksi database
npx prisma db execute --stdin <<< "SELECT 1"

# Cek tabel
npx prisma db execute --stdin <<< "SHOW TABLES;"
```

## Reset Database (jika perlu)

```bash
# Hapus semua data + migrasi
npx prisma migrate reset --force

# Atau drop container volume
docker compose -f docker-compose.debug.yml down -v
docker compose -f docker-compose.debug.yml up -d
```
