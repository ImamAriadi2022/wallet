# Phase 2.5 — Build Stabilization & Lint Cleanup

## Objective

Lakukan audit dan refactor menyeluruh terhadap seluruh project agar:

- Docker Build berhasil tanpa error.
- `npm run build` berhasil.
- ESLint tidak menghasilkan error.
- TypeScript tidak menghasilkan error.
- Warning dibersihkan secara aman.
- Tidak mengubah business logic.
- Tidak mengubah UI.
- Tidak mengubah API.
- Tidak mengubah database.

Target utama adalah membuat project benar-benar production-ready.

---

# Current Status

Saat ini project gagal pada tahap:

```
next build
↓
ESLint
↓
Type Checking
↓
Build Failed
```

Fokus utama adalah menghilangkan penyebab build gagal.

Bukan sekadar menghilangkan warning.

---

# Priority Order

Lakukan pekerjaan sesuai urutan berikut.

## Phase A

Perbaiki seluruh ERROR yang menghentikan build.

Contohnya:

react/no-unescaped-entities

prefer-const

Type Error

Import Error

Module Error

Hook Error

React Error

Hydration Error

Server Component Error

Client Component Error

App Router Error

Jangan melanjutkan ke tahap berikutnya sebelum seluruh ERROR selesai.

---

## Phase B

Audit seluruh WARNING.

Kelompokkan menjadi:

Safe Cleanup

Needs Manual Review

Potential Bug

False Positive

Jangan langsung menghapus warning.

---

# Safe Cleanup Rules

AI hanya boleh memperbaiki warning jika dipastikan:

Tidak mengubah perilaku aplikasi.

Tidak mengubah business logic.

Tidak mengubah data.

Tidak mengubah API.

Tidak mengubah state.

Tidak mengubah routing.

---

# Unused Import

Hapus hanya jika:

Import benar-benar tidak digunakan.

Tidak digunakan oleh:

dynamic()

reflection

future extension

type inference

Jangan menghapus import yang masih diperlukan.

---

# Unused Variable

Periksa terlebih dahulu.

Jika variabel benar-benar tidak digunakan:

hapus.

Jika variabel disiapkan untuk feature berikutnya:

beri komentar:

```
Reserved for future feature
```

atau gunakan prefix:

```
_unusedVariable
```

sesuai standar project.

Jangan menghapus kode tanpa analisis.

---

# Prefer Const

Cari seluruh:

```
let
```

yang tidak pernah berubah.

Ubah menjadi:

```
const
```

Hanya jika benar-benar immutable.

---

# React Hooks

Audit:

useEffect

useMemo

useCallback

Pastikan dependency array benar.

Jangan hanya mengikuti ESLint.

Analisis apakah dependency memang harus ditambahkan.

Jika penambahan dependency menyebabkan infinite loop,

gunakan solusi yang benar.

---

# Image Optimization

Cari seluruh:

```
<img>
```

Evaluasi satu per satu.

Jika gambar berasal dari:

assets lokal

static image

public folder

ganti menjadi:

```
next/image
```

Jika memang tidak cocok menggunakan Image,

beri komentar alasan.

Jangan asal mengganti semuanya.

---

# Typography Warning

Cari:

unused typography

unused shadows

unused radius

unused spacing

unused colors

Pastikan:

memang tidak digunakan.

Jika benar:

hapus import.

Jangan menghapus file Design System.

---

# Icons

Cari seluruh:

Lucide Icon

Hero Icon

React Icon

yang tidak digunakan.

Hapus import saja.

Jangan menghapus icon library.

---

# Context Audit

Cari:

unused context

unused provider

unused hook

Pastikan bukan dipakai secara dynamic.

Jika benar tidak digunakan,

hapus.

---

# Dead Code Audit

Cari:

Component

Hook

Function

Utility

Service

Repository

Context

yang tidak pernah digunakan.

Kelompokkan menjadi:

Safe to Delete

Needs Review

Do not delete

Jangan menghapus otomatis.

---

# Duplicate Import

Gabungkan import yang sama.

Hilangkan duplicate import.

---

# TypeScript Cleanup

Hilangkan:

```
any

unknown

as any

as unknown
```

Jika memungkinkan,

gunakan type yang benar.

Jangan memaksa casting.

---

# Lint Rules

Jangan menonaktifkan rule ESLint.

Jangan menggunakan:

```
eslint-disable

eslint-ignore

@ts-ignore
```

kecuali benar-benar tidak ada solusi lain.

Jika terpaksa,

berikan komentar alasan teknis.

---

# Build Verification

Setelah seluruh refactor selesai,

pastikan secara statis bahwa:

```
npm run build
```

diperkirakan berhasil.

Jangan menjalankan build.

Hanya pastikan seluruh penyebab build failure telah dihilangkan.

---

# Documentation

Buat:

```
docs-audit/build-stabilization.md
```

Berisi:

- Ringkasan seluruh error yang diperbaiki.
- Daftar warning yang diperbaiki.
- Warning yang sengaja dipertahankan beserta alasannya.
- Dead code yang ditemukan.
- Duplicate import yang dibersihkan.
- React Hook yang diperbaiki.
- Image optimization yang dilakukan.
- File yang diubah.
- Risiko perubahan.
- Rekomendasi cleanup berikutnya.

---

# Output

Kelompokkan hasil menjadi:

## Build Error Fixed

Daftar seluruh error yang menghentikan build.

---

## Warning Cleaned

Daftar warning yang aman diperbaiki.

---

## Warning Preserved

Warning yang sengaja tidak diperbaiki.

Berikan alasan.

---

## Potential Refactor

Kode yang sebaiknya direfactor tetapi tidak diubah pada fase ini.

---

## Risk Analysis

Analisis apakah perubahan memiliki risiko terhadap:

Frontend

Backend

API

Database

Authentication

Authorization

State

Routing

---

# Important Rules

Jangan menjalankan Docker.

Jangan menjalankan Build.

Jangan menjalankan Prisma Migration.

Jangan mengubah API.

Jangan mengubah Database.

Jangan mengubah Prisma Schema.

Jangan mengubah DTO.

Jangan mengubah Business Logic.

Jangan mengubah UI.

Jangan mengubah Design System.

Jangan mengubah struktur folder.

Target utama adalah menghasilkan source code yang dapat lolos proses build production tanpa error, dengan warning seminimal mungkin, sambil memastikan perilaku aplikasi tetap identik dengan sebelum refactor.