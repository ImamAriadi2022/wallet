# Build Bug Fixes

## Root Cause
Docker build (Alpine) gagal karena 3 masalah type-check + 1 missing system dep:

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

## Verified
- ✅ `npx next build` — 0 errors, 141 pages compiled
- ✅ Docker build seharusnya lolos (testing by user needed)
