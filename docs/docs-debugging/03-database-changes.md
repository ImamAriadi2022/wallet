# 03 — Database Changes (Prisma Migration)

## Alur Perubahan Database

```
Edit schema.prisma
       │
       ▼
npx prisma migrate dev --name deskripsi_perubahan
       │
       ├── Membuat file migrasi baru di prisma/migrations/
       ├── Terapkan ke database lokal
       └── Regenerate Prisma Client
       │
       ▼
npx prisma generate   ← jika lupa, jalanin ini
       │
       ▼
npm run dev           ← lanjut coding
```

## Perintah Utama

### Membuat Migrasi Baru

Setelah mengubah `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name tambah_field_email_verified
```

- Membuat file SQL migrasi
- Terapkan ke MySQL lokal
- Generate ulang Prisma Client

### Cek Status Migrasi

```bash
npx prisma migrate status
```

### Lihat History

```bash
npx prisma migrate diff --from-empty --to-schema-datamodel
```

## Tanpa Migrasi (Prototype Cepat)

Untuk eksperimen cepat tanpa migrasi permanent:

```bash
npx prisma db push
```

Ini langsung mengubah schema database tanpa membuat file migrasi. Cocok untuk prototyping, tapi jangan push ke production.

## Seed Data

Setelah migrasi, seed ulang data:

```bash
npx prisma db seed
```

Hati-hati: seed saat ini menggunakan `upsert`, jadi aman dijalankan berulang.

## Melihat Data di Database

### Prisma Studio (GUI)

```bash
npx prisma studio
```

Buka http://localhost:5555

### MySQL Client (CLI)

```bash
docker exec -it nexai-mysql-debug mysql -u nexai -pnexai nexai
```

## Reset Database Total

```bash
# Hapus semua data + migrasi
npx prisma migrate reset --force
```

Ini akan:
1. Drop database
2. Buat ulang database
3. Jalankan semua migrasi dari awal
4. Jalankan seed

## Rollback Migrasi

```bash
# Rollback satu step
npx prisma migrate reset --force

# Atau gunakan Prisma secara manual
# 1. Hapus file migrasi terakhir di prisma/migrations/
# 2. npx prisma migrate dev
```

## Perubahan Schema yang Sering Dilakukan

### Menambah Field ke Model

```prisma
model User {
  // ... existing fields ...
  emailVerifiedAt DateTime?   // field baru (nullable, aman)
  phoneNumber     String?     // field baru
}
```

Lalu jalankan:

```bash
npx prisma migrate dev --name tambah_field_user
```

### Menambah Model Baru

```prisma
model AuditLog {
  id        String   @id @default(uuid())
  userId    String
  action    String
  createdAt DateTime @default(now())
  
  user      User     @relation(fields: [userId], references: [id])
}
```

### Mengubah Tipe Field

Beberapa perubahan tidak bisa dilakukan Prisma (breaking changes). Solusi:

1. Buat field baru dengan nama berbeda
2. Migrasi data lama ke field baru
3. Hapus field lama
