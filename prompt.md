# Phase 1 — Data Contract Refactor (Source of Truth)

## Objective

Lakukan refactor menyeluruh terhadap seluruh lapisan data aplikasi NexAI agar semua menggunakan **satu kontrak data (Single Source of Truth)**.

Fokus Phase 1 hanya pada:

- Payload
- DTO
- Zod
- Prisma
- Repository

Jangan mengubah UI.

Jangan mengubah Design System.

Jangan mengubah Layout.

Jangan mengubah Navigation.

Jangan melakukan Build.

Jangan menjalankan Docker.

Jangan menjalankan Prisma Migration.

Jangan mengubah business logic.

Target utama adalah menghilangkan seluruh mismatch antar layer.

---

# Current Problem

Saat ini ditemukan berbagai inkonsistensi:

Frontend

↓

Payload

↓

API

↓

DTO

↓

Zod Validator

↓

Repository

↓

Prisma

↓

Database

Setiap layer memiliki penamaan field sendiri sehingga muncul:

- ZodError
- Enum mismatch
- UUID mismatch
- Optional mismatch
- Duplicate mapping
- Repository translation layer yang terlalu kompleks

Target refactor adalah menghilangkan inkonsistensi tersebut.

---

# Source of Truth

Gunakan urutan berikut sebagai acuan:

Prisma Schema

↓

DTO

↓

Zod

↓

Repository

↓

API

↓

Frontend

Prisma adalah sumber kebenaran utama.

Seluruh layer lain harus mengikuti Prisma.

Jangan membuat definisi field sendiri.

---

# Payload Audit

Audit seluruh request dan response.

Bandingkan:

Frontend Payload

↓

DTO

↓

Zod

↓

Repository

↓

Prisma

Pastikan:

- Nama field identik
- Tipe identik
- Nullable identik
- Optional identik
- Default value identik

Hilangkan seluruh mapping yang tidak perlu.

---

# DTO Refactor

Buat DTO sebagai kontrak resmi.

Pisahkan:

Create DTO

Update DTO

Response DTO

Filter DTO

Search DTO

Jangan gunakan Prisma Model langsung sebagai Response.

Repository hanya boleh mengembalikan DTO.

---

# Zod Refactor

Pastikan setiap DTO memiliki validator sendiri.

Contoh:

CreateTransactionDTO

↓

CreateTransactionSchema

UpdateTransactionDTO

↓

UpdateTransactionSchema

ResponseTransactionDTO

↓

ResponseTransactionSchema

Jangan menggunakan validator yang menerima banyak bentuk payload sekaligus.

Hilangkan validator seperti:

```

name | title

description | title

targetAmount | targetValue

```

Gunakan hanya satu nama field.

---

# Prisma Refactor

Prisma menjadi Source of Truth.

Jika terdapat field yang dipaksa disimpan sebagai JSON blob seperti:

description

notes

metadata

Padahal memiliki struktur sendiri,

rekomendasikan perubahan schema.

Jangan lagi menggunakan:

description:

{

color,

icon,

progress

}

Tetapi gunakan kolom terpisah.

---

# Repository Refactor

Repository tidak boleh lagi menjadi translator.

Repository hanya bertugas:

Prisma

↓

Domain Object

Tidak boleh melakukan:

rename field

convert enum

translate property

mapping JSON

mapping date

mapping UUID

Semua transformasi dilakukan sebelum Repository.

---

# Enum Refactor

Cari seluruh enum.

Pastikan:

Frontend

DTO

Zod

Prisma

memiliki nilai yang identik.

Tidak boleh ada:

```

PHYSICAL_CASH

↓

CASH

```

atau

```

HUTANG

↓

DEBT

```

atau

```

Planning

↓

PLANNING

```

Gunakan satu enum.

Jika perlu,

buat folder:

```

src/shared/enums

```

Seluruh project wajib menggunakan enum tersebut.

---

# UUID Audit

Pastikan:

Semua field UUID

menggunakan:

z.uuid()

Semua foreign key berasal dari UUID.

Jangan memvalidasi UUID pada field yang sebenarnya integer.

Jangan menggunakan:

string

untuk field UUID.

---

# Date Audit

Pastikan seluruh Date:

Frontend

↓

DTO

↓

Zod

↓

Repository

↓

Prisma

menggunakan format yang konsisten.

Seluruh transform Date dilakukan pada DTO Layer.

Repository menerima Date yang sudah valid.

---

# Money Audit

Seluruh nilai uang harus menggunakan:

number

atau

Decimal

secara konsisten.

Tidak boleh ada:

string

↓

number

↓

Decimal

↓

string

berulang kali.

---

# Repository Rules

Repository hanya berisi:

CRUD

Transaction

Pagination

Filtering

Sorting

Prisma Query

Repository tidak boleh berisi:

Business Logic

Permission

Validation

Transformation

UI Mapping

---

# Service Rules

Service bertugas:

Validation tambahan

Business Logic

Permission

Workflow

Repository Composition

Repository tetap tipis.

---

# API Rules

API hanya bertugas:

Request

↓

DTO

↓

Service

↓

Response DTO

Tidak boleh ada Business Logic.

---

# Response Standardization

Seluruh endpoint harus memiliki format yang sama.

```

{
success,
message,
data,
meta
}

```

Error:

```

{
success:false,
message,
errors:[]
}

```

Jangan ada response yang berbeda-beda.

---

# Type Safety

Hilangkan:

any

unknown

as any

as unknown

Object

Record<string, any>

Gunakan type yang eksplisit.

---

# Folder Structure

Target struktur:

```

src/

shared/

dto/

finance/

travel/

wishlist/

agenda/

...

validators/

finance/

travel/

wishlist/

...

enums/

constants/

types/

repositories/

services/

```

---

# Documentation

Buat:

docs-backend/data-contract.md

Berisi:

- Source of Truth Architecture
- DTO Flow
- Validation Flow
- Repository Flow
- Prisma Flow
- Enum Standard
- UUID Standard
- Date Standard
- Response Standard
- Mapping Diagram
- Before vs After
- Breaking Changes
- Migration Notes

---

# Important Rules

Jangan menjalankan Build.

Jangan menjalankan Docker.

Jangan menjalankan Prisma Migration.

Jangan mengubah Database.

Jangan menghapus fitur.

Jangan mengubah UI.

Jangan mengubah Design System.

Jangan mengubah Routing.

Fokus hanya pada penyatuan kontrak data agar seluruh layer menggunakan definisi yang sama, menghilangkan mapping yang tidak perlu, dan memastikan seluruh operasi CRUD berjalan tanpa mismatch antar Frontend, DTO, Zod, Repository, dan Prisma.