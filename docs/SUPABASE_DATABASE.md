# Dokumentasi Database Supabase — NexAi OS

Dokumentasi ini menjelaskan arsitektur database **Supabase PostgreSQL**, isolasi schema karena berbagi 1 project Supabase dengan aplikasi lain, struktur **Supabase Storage (`nexai`)**, serta panduan operasional dan migrasi.

---

## 1. Arsitektur & Isolasi Schema

Database ini berjalan di **Supabase PostgreSQL** dan **berbagi 1 project Supabase dengan project lain**.

Untuk mencegah bentrok nama tabel (mis. `User`, `Account`, `Session`, `Profile`) dan mencegah Prisma menyentuh atau menghapus tabel project lain:

```text
Supabase PostgreSQL Database (postgres)
├── public.*   ← Milik project lain (TIDAK BOLEH disentuh oleh NexAi OS)
└── nexai.*    ← Seluruh 57 tabel milik NexAi OS (nexai."User", nexai."Account", dll.)
```

### Bagaimana Isolasi Diterapkan di Kode
- **`.env` / Vercel Env Vars:**
  - `DATABASE_URL` menggunakan **Transaction Pooler (port `6543`)** dengan parameter `pgbouncer=true&schema=nexai`.
  - `DIRECT_URL` menggunakan **Direct / Session Connection (port `5432`)** dengan parameter `schema=nexai`.
- **`src/server/shared/database/Prisma.ts`:** `PrismaPg` diarahkan eksplisit ke schema `nexai` (`new PrismaPg(pool, { schema: 'nexai' })`).
- **`prisma.config.ts`:** Prisma CLI membaca `DIRECT_URL` agar migrasi tidak terhambat PgBouncer.

---

## 2. Daftar Tabel (57 Model) — Schema `nexai`

Seluruh tabel berikut berada di dalam namespace **`nexai.*`**:

### A. Auth, Akun & Preferensi (11 Tabel)
| Tabel | Deskripsi |
|---|---|
| `User` | Data akun utama, kredensial, status, PIN, WebAuthn |
| `Role` | Daftar role (`USER`, `ADMIN`, `SUPER_ADMIN`) |
| `Permission` | Daftar izin granular RBAC |
| `Session` | Sesi aktif pengguna |
| `RefreshToken` | Token refresh JWT |
| `TrustedDevice` | Perangkat tepercaya pengguna |
| `PasswordResetToken` | Token reset password |
| `Profile` | Profil lengkap (`fullName`, `bio`, `avatar` path storage, dll.) |
| `UserSettings` | Bahasa, mata uang, timezone, format tanggal |
| `NotificationPreference` | Preferensi notifikasi per kategori & reminder |
| `PrivacyPreference` | Preferensi privasi & analitik pengguna |

### B. Keuangan & Sosial (6 Tabel)
| Tabel | Deskripsi |
|---|---|
| `Category` | Kategori pemasukan/pengeluaran kustom pengguna |
| `Account` | Dompet, rekening bank, e-wallet, cash fisik |
| `Transaction` | Catatan pemasukan, pengeluaran, dan transfer |
| `Holding` | Aset investasi (crypto, saham US, emas) |
| `Debt` | Catatan hutang & piutang |
| `WeddingEvent` | Pencatatan acara & kontribusi kondangan |

### C. Produktivitas, Target & Perjalanan (13 Tabel)
| Tabel | Deskripsi |
|---|---|
| `Project` | Proyek & progres |
| `TaskLabel` | Label/tag untuk tugas |
| `Task` | Tugas harian, status kanban, prioritas, assignee |
| `TaskChecklistItem` | Sub-item checklist di dalam tugas |
| `Goal` | Target pencapaian finansial maupun non-finansial |
| `GoalMilestone` | Tahapan milestone tiap goal |
| `Trip` | Rencana perjalanan & budget |
| `TripChecklist` | Checklist barang & kebutuhan trip |
| `TripResearch` | Riset vendor/hotel/tiket trip |
| `TripAgenda` | Agenda harian itinerary trip |
| `TripReview` | Catatan & evaluasi setelah trip selesai |
| `Wishlist` | Daftar keinginan & target tabungan |
| `WishlistLink` | Tautan toko/referensi harga wishlist |

### D. Kolaborasi & Komunitas (9 Tabel)
| Tabel | Deskripsi |
|---|---|
| `Team` | Workspace tim |
| `TeamMember` | Keanggotaan & role tim |
| `TeamFile` | Lampiran file di dalam tim |
| `Feedback` | Masukan & bug report pengguna |
| `Survey` | Kampanye survei |
| `SurveyQuestion` | Pertanyaan survei |
| `SurveyResponse` | Jawaban survei pengguna |
| `Testimonial` | Testimoni pengguna |
| `SharedContent` | Moderasi konten publik (`GOAL` / `TRIP`) |

### E. Billing & Langganan (4 Tabel)
| Tabel | Deskripsi |
|---|---|
| `Plan` | Paket berlangganan (`FREE`, `PRO`, `LIFETIME`, `ENTERPRISE`) & limit fitur |
| `Subscription` | Langganan aktif pengguna |
| `Coupon` | Kode kupon diskon |
| `Invoice` | Riwayat tagihan & status pembayaran |

### F. Sistem, CMS, Notifikasi & Audit (14 Tabel)
| Tabel | Deskripsi |
|---|---|
| `FeatureFlag` | Saklar rollout fitur |
| `ApiIntegrationSetting` | Konfigurasi integrasi API eksternal |
| `ProductConfigSetting` | Pengaturan global produk |
| `AuditLog` | Log audit aktivitas sistem & admin |
| `Notification` | Notifikasi pengguna |
| `NotificationTemplate` | Template notifikasi |
| `NotificationDelivery` | Status pengiriman notifikasi |
| `Announcement` | Pengumuman sistem |
| `AnnouncementRead` | Status baca pengumuman per user |
| `UserReminder` | Pengingat terjadwal pengguna |
| `Campaign` | Kampanye engagement |
| `UserCampaignInteraction` | Log interaksi user terhadap kampanye |
| `AnalyticsEvent` | Event analitik platform |
| `LandingContent` | Konten dinamis halaman landing (CMS) |

---

## 3. Supabase Storage — Bucket `nexai` (Private)

Bucket **`nexai`** dikonfigurasi sebagai **Private**. Semua file diakses menggunakan **Signed URL** yang dihasilkan di sisi server melalui `StorageService` (`src/server/shared/lib/StorageService.ts`).

### Struktur Folder
```text
nexai/
├── avatars/{userId}/{timestamp}-{uuid}.{ext}              ← Foto profil (max 5 MB, webp/png/jpg)
├── receipts/{userId}/{yyyy-mm}/{timestamp}-{uuid}.{ext}   ← Struk belanja / OCR (max 10 MB, webp/png/jpg/pdf)
├── activities/{userId}/{entity}/{id}/{ts}-{uuid}.{ext}    ← Dokumentasi kegiatan (max 10 MB, webp/png/jpg)
└── attachments/{userId}/{timestamp}-{uuid}.{ext}          ← Lampiran umum (max 15 MB, webp/png/jpg/pdf)
```

### API Endpoint Terkait
- **`POST /api/profile/avatar`** — unggah foto profil baru ke `nexai/avatars/{userId}/`, simpan canonical path di DB, hapus file lama otomatis, dan kembalikan Signed URL 7 hari.
- **`GET /api/me`** — otomatis me-resolve path `avatars/...` menjadi Signed URL segar.
- **`POST /api/storage/signed-url`** — menghasilkan Signed URL sementara untuk file milik user (`receipts/`, `activities/`, `attachments/`) setelah validasi kepemilikan (`authGuard` + `StorageService.isOwnedByUser`).

---

## 4. Environment Variables (Vercel & Lokal)

| Variabel | Wajib | Keterangan |
|---|---|---|
| `DATABASE_URL` | Ya | Supabase **Transaction Pooler** (port `6543`, `?pgbouncer=true&schema=nexai`) |
| `DIRECT_URL` | Ya (CLI) | Supabase **Direct/Session Pooler** (port `5432`, `?schema=nexai`) |
| `SUPABASE_URL` | Ya (Storage) | URL project Supabase (`https://<ref>.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya (Storage) | Secret key server-side (jangan pakai prefix `NEXT_PUBLIC_`) |
| `SUPABASE_STORAGE_BUCKET` | Opsional | Default `'nexai'` |
| `JWT_SECRET` | Ya | Secret JWT access token (disarankan ≥ 32 karakter acak) |
| `JWT_REFRESH_SECRET` | Ya | Secret JWT refresh token (disarankan ≥ 32 karakter acak) |
| `APP_URL` / `NEXT_PUBLIC_APP_URL` | Ya | Domain production Vercel |
| `APP_ENV` | Opsional | `production` |

---

## 5. Perintah Operasional & Maintenance

```powershell
# Generate Prisma client setelah ubah schema.prisma
npx prisma generate

# Sinkronisasi perubahan schema ke Supabase (hanya schema 'nexai', aman untuk 'public')
npx prisma db push

# Seed akun admin awal
npm run seed:admin

# Verifikasi koneksi & health endpoint
# Buka: https://<domain-vercel-anda>/api/health
```

> [!WARNING]
> Jangan pernah menjalankan `prisma migrate reset` atau `prisma db push --force-reset` pada database shared ini.

---

## 6. Arsip Migrasi Lama
Migrasi SQL MySQL lama dari era VPS disimpan di `prisma/migrations-mysql-archive/` hanya sebagai referensi historis. Tidak lagi digunakan pada Supabase PostgreSQL.
