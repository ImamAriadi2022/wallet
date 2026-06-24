# NEXT MISSION

# NEXAI v14.2

## Production-Wide Frontend Recovery & Contract Synchronization


INGAT ANDA SEDANG CODING DI VPS DAN ANDA SEDANG DI LINGKUNGAN VPS
---

# OBJECTIVE

Deployment berhasil.

Docker berhasil.

Database berhasil.

API berhasil.

Namun ditemukan indikasi kuat bahwa:

Frontend dan Backend tidak sepenuhnya sinkron.

Masalah yang ditemukan pada Login kemungkinan juga terjadi pada domain lain.

---

# CRITICAL RULE

JANGAN HANYA AUDIT.

JANGAN HANYA MEMBUAT LAPORAN.

JANGAN BERHENTI SETELAH MENEMUKAN ROOT CAUSE.

TEMUKAN.

PERBAIKI.

VALIDASI.

DEPLOY ULANG.

VERIFIKASI ULANG.

---

# DATABASE PROTECTION RULE

DILARANG:

* Mengubah schema Prisma
* Mengubah model Prisma
* Membuat migration baru
* Mengubah migration lama
* Drop database
* Reset database
* Menghapus data production

Asumsikan database dan Prisma sudah benar.

Perbaikan harus dilakukan pada:

Frontend

API Client

Context

Provider

DTO

Response Mapping

Validation Layer

State Management

Route Handling

Form Handling

---

# GLOBAL AUDIT SCOPE

JANGAN HANYA AUDIT LOGIN.

Audit SELURUH aplikasi.

---

# MODULE 1

## Route Discovery

Temukan seluruh halaman aplikasi.

Audit seluruh route.

Contoh:

Landing

Authentication

Dashboard

Finance

Productivity

Travel

Wishlist

Collaboration

AI

Subscription

Notifications

Analytics

Admin

Settings

Profile

Trust

Download

PWA

Semua route yang ada.

---

# MODULE 2

## Frontend Runtime Audit

Cari seluruh:

undefined access

null access

optional chaining missing

state initialization issue

hydration issue

context issue

provider issue

startup issue

---

Temukan seluruh potensi:

Cannot read properties of undefined

Cannot read properties of null

---

Perbaiki semuanya.

---

# MODULE 3

## API Contract Validation

Bandingkan:

Frontend DTO

vs

Backend DTO

---

Bandingkan:

Frontend Request

vs

Backend Zod Validation

---

Bandingkan:

Frontend Response Parsing

vs

Backend Response Structure

---

Perbaiki seluruh mismatch.

---

# MODULE 4

## Form Validation Audit

Audit seluruh form:

Register

Login

Profile

Settings

Finance

Tasks

Goals

Projects

Trips

Wishlist

Feedback

Admin

Subscription

dan seluruh form lain.

---

Pastikan:

Payload sesuai schema backend.

---

# MODULE 5

## Auth & Session Audit

Audit:

AuthContext

SessionContext

Refresh Token Flow

Protected Routes

Role Guards

Admin Guards

---

Pastikan:

Tidak ada 401 yang tidak ditangani.

Tidak ada startup crash.

---

# MODULE 6

## Domain Validation

Audit seluruh domain:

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

Untuk setiap domain:

Create

Read

Update

Delete

List

Search

Filter

Pagination

---

Pastikan seluruh flow UI berjalan.

---

# MODULE 7

## Browser Validation

Lakukan validasi nyata melalui browser.

Bukan hanya:

curl

health endpoint

API test script

---

Gunakan UI aplikasi.

---

Verifikasi:

Login

Register

Dashboard

Navigation

CRUD

Download

Settings

Admin

Logout

Refresh

---

# MODULE 8

## Production Error Audit

Cari seluruh:

Console Error

Network Error

Runtime Error

Unhandled Promise

Hydration Warning

React Warning

Zod Validation Error

---

Perbaiki semuanya.

---

# MODULE 9

## Redeploy & Revalidate

Setelah seluruh perbaikan:

Build ulang.

Deploy ulang.

Verifikasi ulang pada VPS.

---

Target:

Tidak ada runtime crash.

Tidak ada halaman blank.

Tidak ada error console kritis.

---

# DOCUMENTATION

WAJIB MEMBUAT:

docs-backend/production-wide-audit-v1.md

docs-backend/frontend-backend-contract-audit-v1.md

docs-backend/runtime-error-fix-v1.md

docs-backend/domain-validation-fix-v1.md

docs-backend/browser-validation-v1.md

---

# PROGRESS REPORT

WAJIB MEMBUAT:

docs-backend/progress-log-backend-0014-2.md

---

Isi:

Routes Audited

Errors Found

Files Changed

Contracts Fixed

UI Fixes

Runtime Fixes

Browser Validation Results

Remaining Risks

---

# SUCCESS CRITERIA

✔ Tidak ada runtime crash

✔ Tidak ada blank page

✔ Tidak ada undefined access

✔ Tidak ada contract mismatch

✔ Tidak ada form mismatch

✔ Tidak ada refresh token failure

✔ Tidak ada critical browser error

✔ Semua halaman tervalidasi

✔ Seluruh domain tervalidasi

✔ Dokumentasi diperbarui

---

FINAL GOAL

NEXAI harus dapat digunakan secara penuh melalui browser production tanpa bergantung pada hasil test script, curl, atau health endpoint saja.
