# NEXT MISSION

# NEXAI v13.7

## Phase 13.7 — Technical Debt Elimination

---

# OBJECTIVE

STOP.

Jangan membuat fitur baru.

Jangan membuat endpoint baru.

Jangan membuat entity baru.

Jangan membuat modul baru.

Jangan membuat payment gateway.

Jangan membuat AI provider.

Jangan membuat websocket.

Jangan membuat redis.

Jangan membuat microservice.

---

Phase ini bukan feature development.

Phase ini adalah:

TECHNICAL DEBT ELIMINATION

---

Tujuan:

Menghilangkan seluruh hutang teknis yang ditemukan pada audit Phase 13.6 dan memastikan NEXAI benar-benar siap masuk ke deployment phase.

---

# VERY IMPORTANT

SEBELUM MENULIS KODE APAPUN

WAJIB MEMBACA:

1. AGENTS.md

2. agent.md

3. README.md

4. backend-nextai-vol-1.md

5. frontend-nextai-vol-1.md

6. blocker-resolution-report-v1.md

7. deployment-blocker-report-v1.md

8. appcontext-production-audit-v1.md

9. mock-data-final-audit-v1.md

10. json-removal-final-audit-v1.md

11. database-reality-audit-v1.md

12. environment-audit-v1.md

13. seluruh dokumen dalam:

docs-backend/

---

# CRITICAL RULE

Jangan membuat workaround.

Jangan membuat fallback dummy data.

Jangan membuat mock replacement baru.

Jangan membuat temporary fix.

Jangan membuat "TODO nanti".

---

Target:

Debt benar-benar dihapus.

---

# MODULE 1

## Mock Data Elimination

Audit seluruh project.

Hapus:

initialAccounts

initialTransactions

initialGoals

initialTrips

initialNotifications

initialTestimonials

initialCampaigns

initialSurveyCampaigns

initialAdminUsers

dan seluruh initial* lainnya.

---

Audit:

src/context

src/data

src/components

src/app

src/admin

---

Target:

Tidak ada mock data yang digunakan runtime.

---

# MODULE 2

## JSON Source Removal

Hapus seluruh JSON yang masih menjadi source of truth.

Audit:

tasks.json

projects.json

wishlist.json

activities.json

events.json

dan file JSON lain yang digunakan sebagai data source.

---

Ganti seluruh penggunaan menjadi:

API Call

↓

Database

---

Target:

Tidak ada business data berasal dari file JSON.

---

# MODULE 3

## AppContext Decomposition

Saat ini:

AppContext.tsx

~2956 lines

---

Refactor menjadi domain context.

Contoh:

AuthContext

FinanceContext

ProductivityContext

TravelContext

WishlistContext

CollaborationContext

AIContext

SubscriptionContext

NotificationContext

AdminContext

---

Tujuan:

Menghilangkan monolithic context.

---

Target:

Tidak ada AppContext raksasa.

---

# MODULE 4

## Database Source Of Truth Enforcement

Verifikasi seluruh domain:

Finance

Productivity

Travel

Wishlist

Collaboration

AI

Subscription

Notification

Analytics

Admin

---

Pastikan:

UI

↓

ApiClient

↓

Backend

↓

Prisma

↓

MySQL

---

Bukan:

UI

↓

JSON

atau

UI

↓

localStorage

---

Database harus menjadi:

Single Source Of Truth

---

# MODULE 5

## User Migration Audit

Audit Prisma migration.

Verifikasi:

User table benar-benar dibuat.

Role table dibuat.

Permission table dibuat.

Session table dibuat.

RefreshToken table dibuat.

TrustedDevice table dibuat.

---

Jika migration hilang:

buat migration resmi.

---

Target:

Fresh install database berhasil.

---

# MODULE 6

## Security Cleanup

Audit ulang:

JWT_SECRET

JWT_REFRESH_SECRET

AI API Keys

Gemini Keys

DeepSeek Keys

Grok Keys

OpenRouter Keys

Environment Variables

---

Pastikan:

Tidak ada hardcoded secret.

Tidak ada client-side API key.

Tidak ada fallback secret.

---

Target:

100% environment driven.

---

# MODULE 7

## Storage Cleanup

Audit:

localStorage

sessionStorage

storageService

Dexie

IndexedDB

---

Pastikan:

Business data tidak lagi menjadi source of truth.

---

Dexie hanya:

Cache Layer

Offline Layer

---

Target:

Database tetap menjadi sumber utama.

---

# MODULE 8

## Dead Code Elimination

Audit:

unused functions

unused imports

unused state

dead providers

dead hooks

duplicate methods

---

Target:

Semua dead code dihapus.

---

# MODULE 9

## Architecture Consistency Audit

Verifikasi:

Frontend

↓

ApiClient

↓

Route

↓

Controller

↓

Service

↓

Repository

↓

Prisma

↓

MySQL

---

Pastikan tidak ada shortcut:

Component → Prisma

Component → localStorage

Component → JSON

---

# MODULE 10

## Fresh Install Validation

Lakukan simulasi:

Fresh Clone

↓

npm install

↓

docker compose up

↓

prisma migrate deploy

↓

seed

↓

npm run build

↓

npm start

---

Target:

Project berjalan tanpa setup manual tambahan.

---

# MODULE 11

## Production Readiness Re-Audit

Audit ulang:

Mock Data

JSON

Security

Database

Docker

Migration

Context Architecture

Storage

Environment

---

Buat score baru.

---

# DOCUMENTATION

WAJIB MEMBUAT:

docs-backend/technical-debt-elimination-report-v1.md

docs-backend/mock-data-removal-final-v1.md

docs-backend/json-source-removal-final-v1.md

docs-backend/appcontext-decomposition-report-v1.md

docs-backend/database-source-of-truth-report-v1.md

docs-backend/user-migration-audit-v1.md

docs-backend/security-cleanup-report-v1.md

docs-backend/storage-cleanup-report-v1.md

docs-backend/dead-code-removal-report-v1.md

docs-backend/fresh-install-validation-v1.md

docs-backend/production-readiness-reaudit-v1.md

---

# README UPDATE

Perbarui:

README.md

AGENTS.md

agent.md

backend-nextai-vol-1.md

frontend-nextai-vol-1.md

---

# PROGRESS REPORT

WAJIB MEMBUAT:

docs-backend/progress-log-backend-0013-7.md

---

Isi:

Files Changed

Mock Data Removed

JSON Removed

Contexts Split

Security Fixes

Migration Fixes

Dead Code Removed

Validation Results

Remaining Technical Debt

Production Score

Go / No-Go

---

# SUCCESS CRITERIA

✔ Tidak ada mock data runtime

✔ Tidak ada JSON source of truth

✔ AppContext sudah dipecah

✔ User migration tervalidasi

✔ JWT secret aman

✔ AI keys aman

✔ Database menjadi single source of truth

✔ Dead code dibersihkan

✔ Fresh install berhasil

✔ Build berhasil

✔ Docker berhasil

✔ Dokumentasi diperbarui

✔ Progress report dibuat

---

TARGET AKHIR

Agent harus menghasilkan salah satu kesimpulan:

GO FOR VPS DEPLOYMENT

atau

NO-GO FOR VPS DEPLOYMENT

berdasarkan implementasi dan audit nyata, bukan asumsi.

Jika seluruh technical debt berhasil dihilangkan, maka NEXAI dapat masuk ke:

Phase 14 — VPS Deployment & Production Go-Live