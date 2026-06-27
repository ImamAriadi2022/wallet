# Build Bug Fixes

## Root Cause
Docker build (Alpine) gagal karena 3 masalah type-check + 1 missing system dep.

## Fixes Applied

### 1. OpenSSL di Alpine (Dockerfile)
- Builder & runner stage: `RUN apk add --no-cache openssl`
- Prisma engine butuh OpenSSL, Alpine tidak punya secara default

### 2. Exclude `scripts/` & `prisma/` dari tsconfig
- `scripts/test-auth-flow.ts` import `../src/server/lib/prisma` (file tidak ada)
- `prisma/seed.ts` import `PrismaClient` — hanya untuk runtime seed, bukan build

### 3. `useFinance.ts` — literal type narrowing
- `const currentMonth = 6` → TypeScript infer sebagai literal `6`
- `currentMonth === 1` jadi "unintentional comparison" (6 dan 1 no overlap)
- Fix: `const currentMonth: number = 6`

### 4. `AppWrapper.tsx` — hoisting error
- `const isPublicRoute` declared setelah `useEffect` yang mereferensinya sebagai dependency
- Fix: pindahkan deklarasi ke sebelum useEffect

### 5. `admin.ts` — Prisma 7 adapter + connection
- Tambah `PrismaMariaDb` adapter (wajib di Prisma 7)
- Fix password hash konsisten dengan output (`Admin123!`)
- Tambah `npm run seed:admin:docker` — jalanin di dalam Docker network
- Mount `./admin.ts` dari host ke container (karena image migrate di GHCR mungkin outdated)

## Cara Pakai

### Local dev (MySQL exposed di localhost:3306)
```bash
npm run seed:admin
```

### VPS (MySQL di Docker, port 3306 gak暴露)
```bash
git pull origin main          # ambil admin.ts terbaru
npm run seed:admin:docker     # jalanin di Docker network
```
