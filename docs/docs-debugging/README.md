# NEXAI OS — Debugging Guide

Panduan lokal debugging untuk pengembangan NEXAI OS.

## Architecture (Debug Mode)

```
┌──────────────────────────────────────────────────┐
│  Host Machine                                     │
│                                                    │
│  ┌──────────────────┐     ┌──────────────────┐    │
│  │  Next.js Dev     │     │  Docker Container │    │
│  │  (npm run dev)   │────▶│  MySQL 8.0.36    │    │
│  │  Port 3000       │     │  Port 3306       │    │
│  │  Hot-reload ON   │     │  Persisten       │    │
│  └──────────────────┘     └──────────────────┘    │
│                                                    │
│  Browser: http://localhost:3000                     │
└──────────────────────────────────────────────────┘
```

## File Penting

| File | Fungsi |
|------|--------|
| `docker-compose.debug.yml` | MySQL container untuk debugging |
| `.env.debug` | Template env untuk debugging (copy ke `.env.local`) |
| `prisma/schema.prisma` | Semua model database |
| `prisma/seed.ts` | Data awal database |

## Quick Start

```bash
# 1. Setup environment
cp .env.debug .env.local

# 2. Install dependencies (pertama kali / setelah pull)
npm install

# 3. Generate Prisma Client
npx prisma generate

# 4. Start MySQL
docker compose -f docker-compose.debug.yml up -d

# 5. Jalankan migrasi database
npx prisma migrate deploy

# 6. Seed data awal
npx prisma db seed

# 7. Jalankan dev server
npm run dev
```

Buka http://localhost:3000

## Dokumen Lainnya

- [01 — Setup Awal](01-setup.md)
- [02 — Code Changes & Hot Reload](02-code-changes.md)
- [03 — Database Changes (Prisma Migration)](03-database-changes.md)
- [04 — Daily Dev Workflow](04-dev-workflow.md)
- [05 — Troubleshooting](05-troubleshooting.md)
