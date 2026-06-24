# NEXT MISSION

# NEXAI v14.1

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