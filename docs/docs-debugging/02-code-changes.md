# 02 — Code Changes & Hot Reload

## Hot Reload (Turbopack)

`npm run dev` menggunakan **Turbopack** (Next.js 15 bawaan). Semua perubahan kode langsung terlihat tanpa restart manual:

| Perubahan | Otomatis? | Catatan |
|-----------|-----------|---------|
| Komponen React (.tsx) | ✅ Langsung | HMR (Fast Refresh) |
| Halaman baru (app router) | ✅ Langsung | Route terdeteksi otomatis |
| CSS / Tailwind | ✅ Langsung | HMR |
| Utility functions | ✅ Langsung | Module replacement |
| API Routes | ✅ Langsung | Edge / Node runtime |
| `layout.tsx` / `loading.tsx` | ✅ Langsung | Layout hot-reload |
| `generateStaticParams` | ⚠ Restart | Perlu restart dev server |
| `next.config.ts` | ❌ Restart | Perlu restart dev server |

## Kapan Restart Dev Server?

Restart `npm run dev` jika:

1. **Mengubah `next.config.ts`** — konfigurasi Next.js
2. **Menambah/menghapus environment variable baru** — Next.js cache env saat startup
3. **Masalah HMR tidak bekerja** — kadang HMR stuck, restart solusi aman
4. **Mengubah Prisma schema** — lihat [03 — Database Changes](03-database-changes.md)

## Cara Restart

```bash
# Ctrl+C di terminal dev, lalu
npm run dev

# Atau jika pakai tmux/screen
pkill -f "next dev" && npm run dev
```

## Debugging dengan console.log

Semua `console.log` di kode frontend muncul di **Browser Console** (F12 → Console).

`console.log` di Server Components / API Routes muncul di **Terminal** tempat `npm run dev` jalan.

## TypeScript Checking

Dev server tetap menjalankan TypeScript checking. Error akan muncul di terminal dan browser.

Untuk check cepat tanpa dev server:

```bash
npx tsc --noEmit
```

## Tips

- Gunakan `'use client'` untuk komponen interaktif (state, effect, event handler)
- Server Components otomatis, tidak perlu `'use client'`
- API Routes di `src/app/api/` hot-reload untuk setiap request
