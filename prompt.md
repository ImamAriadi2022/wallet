# NEXT MISSION

# NEXAI v15

## Real VPS Deployment & Go-Live Validation

---

# OBJECTIVE

Semua fase development telah selesai.

Semua fase integrasi telah selesai.

Semua fase technical debt elimination telah selesai.

Docker build berhasil.

Prisma migration berhasil.

Database validation berhasil.

Nginx validation berhasil.

---

Namun seluruh validasi sebelumnya masih dilakukan secara lokal.

Target fase ini:

Melakukan deployment sungguhan ke VPS.

---

# VERY IMPORTANT

WAJIB MEMBACA:

AGENTS.md

agent.md

README.md

seluruh dokumentasi dalam:

docs-backend/

terutama:

progress-log-backend-0014.md

vps-deployment-validation-v1.md

deployment-verification-report-v1.md

production-health-check-v1.md

---

# CRITICAL RULE

Jangan membuat fitur baru.

Jangan membuat endpoint baru.

Jangan membuat entity baru.

Jangan mengubah business logic.

Jangan refactor architecture.

Jangan mengubah database schema kecuali deployment benar-benar gagal karena migration issue.

---

Fokus hanya:

Deployment nyata ke VPS.

Validation nyata di VPS.

Go-Live Readiness.

---

# VPS ENVIRONMENT

Ubuntu 22.04

Docker Engine

Docker Compose

Nginx Native

MySQL Docker

Next.js Docker

RAM:
1 GB

Swap:
2 GB

CPU:
1 Core

---

# MODULE 1

## Repository Deployment

Verifikasi:

Repository berhasil di-clone ke VPS.

Branch benar.

Commit terbaru benar.

---

# MODULE 2

## Production Environment Setup

Verifikasi:

.env.production

DATABASE_URL

JWT_SECRET

JWT_REFRESH_SECRET

NEXT_PUBLIC_APP_URL

dan seluruh variable production.

---

Pastikan tidak ada variable yang hilang.

---

# MODULE 3

## Docker Deployment

Jalankan:

docker compose -f docker-compose.production.yml build

docker compose -f docker-compose.production.yml up -d

---

Verifikasi:

docker ps

docker logs

---

Target:

Semua container healthy.

---

# MODULE 4

## Database Deployment

Jalankan:

Prisma Generate

Prisma Migrate Deploy

Prisma Seed

---

Verifikasi:

Database benar-benar terbuat di VPS.

---

# MODULE 5

## Application Validation

Verifikasi:

Home

Features

Philosophy

Developer

Contact

Download

Admin

API

---

Melalui:

localhost

IP VPS

---

Pastikan seluruh route merespon.

---

# MODULE 6

## Authentication Validation

Uji langsung:

Register

Login

Logout

Refresh Token

Profile

Trusted Device

---

Pastikan data masuk ke MySQL VPS.

---

# MODULE 7

## Domain Validation

Uji langsung:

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

Minimal:

Create

Read

Update

Delete

---

Pastikan data benar-benar tersimpan.

---

# MODULE 8

## Nginx Validation

Verifikasi:

Reverse Proxy

Health Endpoint

Security Headers

Compression

PWA Support

---

Target:

Aplikasi dapat diakses melalui Nginx Native.

---

# MODULE 9

## Resource Validation

Audit:

RAM Usage

CPU Usage

Docker Usage

MySQL Usage

---

Target:

Layak untuk VPS 1GB RAM.

---

# MODULE 10

## Deployment Verdict

Agent harus menghasilkan:

READY FOR DOMAIN SETUP

atau

DEPLOYMENT FAILED

---
# ADDITIONAL REQUIREMENT

## Domain Documentation Generation

Setelah seluruh deployment validation selesai, WAJIB membuat folder baru pada root project:

```text
/domain
```

dan membuat file:

```text
/domain/domain.md
```

---

# OBJECTIVE

Dokumen ini ditujukan untuk pemilik domain NEXAI.

Tujuannya agar setelah deployment selesai, pemilik domain cukup membuka:

```text
/domain/domain.md
```

untuk mengetahui:

* DNS apa yang harus dibuat
* Nameserver apa yang harus digunakan
* Record apa yang harus diisi
* SSL apa yang harus dipasang
* Domain apa saja yang digunakan sistem

Tanpa harus membaca source code.

---

# IMPORTANT

Jangan menggunakan placeholder generik.

Agent harus menganalisis:

* Arsitektur frontend
* Arsitektur backend
* Routing Next.js
* API structure
* Admin routes
* Deployment architecture
* Nginx configuration

Kemudian menentukan domain structure yang paling tepat untuk NEXAI.

---

# DOMAIN DOCUMENTATION CONTENT

## 1. Domain Architecture

Jelaskan rekomendasi:

Contoh:

* nexai.com
* [www.nexai.com](http://www.nexai.com)
* api.nexai.com
* admin.nexai.com

atau arsitektur lain yang dianggap lebih tepat.

Jelaskan alasan teknisnya.

---

## 2. DNS Records

Buat tabel DNS lengkap yang siap digunakan.

Contoh:

| Type | Host  | Value  | Purpose      |
| ---- | ----- | ------ | ------------ |
| A    | @     | VPS_IP | Main Website |
| A    | www   | VPS_IP | WWW Redirect |
| A    | api   | VPS_IP | API          |
| A    | admin | VPS_IP | Admin        |

Gunakan format yang mudah dicopy.

---

## 3. Nameserver Configuration

Buat dua skenario:

### Direct DNS

Jika domain tidak menggunakan Cloudflare.

### Cloudflare DNS

Jika domain menggunakan Cloudflare.

Jelaskan:

* Nameserver
* DNS Records
* Proxy Status
* SSL Mode

---

## 4. Nginx Domain Mapping

Jelaskan:

Domain
↓
Nginx
↓
Application

Mapping seluruh domain ke service yang tepat.

---

## 5. SSL Configuration

Dokumentasikan:

* Certbot Commands
* SSL Renewal
* SSL Verification

---

## 6. Go Live Checklist

Checklist yang harus dilakukan sebelum domain diarahkan.

---

## 7. Registrar Setup Guide

Buat panduan sederhana:

Jika membeli domain di:

* Niagahoster
* Rumahweb
* Cloudflare Registrar
* Namecheap

Bagian mana yang perlu diubah.

---

# OUTPUT

WAJIB menghasilkan:

```text
/domain/domain.md
```

---

# SUCCESS CRITERIA

✔ Folder /domain dibuat

✔ domain.md dibuat

✔ DNS terdokumentasi

✔ Nameserver terdokumentasi

✔ Cloudflare terdokumentasi

✔ SSL terdokumentasi

✔ Go Live Checklist tersedia

✔ Dokumentasi dapat digunakan langsung oleh pemilik domain tanpa membaca source code



# DOCUMENTATION

WAJIB MEMBUAT:

docs-backend/vps-real-deployment-report-v1.md

docs-backend/vps-auth-validation-v1.md

docs-backend/vps-domain-validation-v1.md

docs-backend/vps-health-check-v1.md

docs-backend/vps-resource-usage-v1.md

---

# PROGRESS REPORT

WAJIB MEMBUAT:

docs-backend/progress-log-backend-0014-1.md

---

Isi:

Commands Executed

Deployment Results

Container Status

Database Status

Authentication Status

Domain Status

Resource Usage

Known Issues

Final Verdict

---

# SUCCESS CRITERIA

✔ Repository berjalan di VPS

✔ Docker berjalan di VPS

✔ MySQL berjalan di VPS

✔ Prisma migrate berhasil

✔ Prisma seed berhasil

✔ Nginx berjalan

✔ Auth berjalan

✔ Domain CRUD berjalan

✔ Resource usage aman

✔ Dokumentasi dibuat

✔ Progress report dibuat

---

FINAL OUTPUT

Jika berhasil:

READY FOR DOMAIN & SSL SETUP

Jika gagal:

DEPLOYMENT FAILED

dengan root cause yang jelas dan langkah perbaikannya.