# Trust Center Audit — v1

## Overview

Dokumen ini memverifikasi bahwa sistem backend NEXAI mematuhi filosofi **Privacy First, AI Powered, User Owned Data**. Admin memiliki akses ke metadata dan statistik, tetapi TIDAK dapat membaca data pribadi pengguna.

## Data Admin Dapat Membaca

| Data | Justifikasi |
|------|-------------|
| User ID, Email, Username, Nama | Identitas pengguna, diperlukan untuk moderasi |
| Status Akun (ACTIVE/SUSPENDED) | Manajemen pengguna |
| Subscription Plan & Status | Administrasi billing |
| AI Usage Counts | Monitoring usage |
| Feedback & Testimonial Content | Publik/semi-publik, dikelola admin |
| Survey & Campaign Metadata | Manajemen konten |
| Audit Logs | Compliance & transparansi |
| Feature Flags | Konfigurasi sistem |
| Active Sessions (count) | Monitoring tanpa detail sesi |
| Revenue Summary | MRR/ARR tracking |

## Data Admin TIDAK Dapat Membaca

| Data | Alasan |
|------|--------|
| Task Content & Detail | Privasi pengguna |
| Goal Detail & Milestones | Data pribadi pengguna |
| Account Balances & Transactions | Data keuangan sensitif |
| Holdings & Investments | Data keuangan sensitif |
| Debt Records | Data keuangan sensitif |
| Travel Itinerary & Checklist | Data pribadi |
| Travel Research & Budget | Data pribadi |
| Wishlist Items | Data pribadi |
| AI Prompts & Responses (per-user) | Privasi AI |
| Private Notes & Settings | Data konfigurasi pribadi |

## Implementation Verification

### API Routes
Semua admin routes menggunakan `authGuard` + `adminGuard`. Query Prisma untuk data yang bersifat pribadi hanya mengembalikan metadata (counts, statistics) bukan isi data.

### Repository Pattern
Repository layer tidak mengekspos method untuk membaca data pribadi dari perspektif admin. AdminUserService hanya mengembalikan:
- User list dengan select field terbatas
- User detail dengan profile (tanpa private notes)
- Data subscription dan AI quota (tanpa detail transaksi)

### Audit Logging
Semua tindakan admin dicatat di AuditLog dengan detail:
- Siapa yang melakukan (userId)
- Tindakan apa (action)
- Resource apa yang diubah (resource + resourceId)
- Metadata perubahan (bukan data mentah)

## Compliance Rules

1. **Jangan pernah** meng-include data pribadi dalam response admin API
2. **Selalu** batasi select fields di Prisma queries untuk admin
3. **Catat** setiap tindakan admin ke AuditLog
4. **Jangan** expose endpoint admin yang membaca data pribadi tanpa filter Trust Center
5. **Gunakan** `adminGuard` di setiap admin route
6. **Gunakan** `superAdminGuard` untuk operasi sensitif
