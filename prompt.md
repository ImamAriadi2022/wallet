# NexAI Mobile & Tablet UX Redesign — Category Based Navigation

## Objective

Redesain total pengalaman pengguna (UX) untuk platform:

- Mobile PWA
- Tablet PWA

Desktop TIDAK ikut diubah.

Fokus redesign hanya pada:

- Mobile
- Tablet

Desktop tetap menggunakan layout saat ini.

---

# Goal

Mengurangi kepadatan menu pada Bottom Navigation.

Saat ini terlalu banyak fitur yang langsung muncul sehingga pengguna sulit menemukan fitur yang dicari.

Redesign harus menggunakan pendekatan Category First.

Inspirasi UX:

- Google Workspace
- Microsoft 365
- Notion
- ClickUp Mobile
- Apple Home
- Samsung One UI

Jangan meniru desain visualnya.

Hanya gunakan pola navigasinya.

---

# Main Navigation

Home bukan lagi Dashboard.

Home berubah menjadi:

Application Launcher

atau

Category Launcher.

Saat aplikasi dibuka, pengguna akan melihat kumpulan kategori besar.

Contoh:

────────────────────────

Finance

💰 Keuangan pribadi

────────────────────────

Productivity

✅ Task
📝 Notes
🎯 Goals

────────────────────────

Collaboration

👥 Team
💬 Workspace
📁 Shared

────────────────────────

Privacy

🔒 Vault
🔑 Password
📄 Secure Notes

────────────────────────

Travel

✈ Trip
🧳 Planning
📍 Maps

────────────────────────

Wishlist

🛍 Wishlist
❤️ Favorite

────────────────────────

Agenda

📅 Calendar

🕒 Timeline

🔔 Reminder

(Feature Baru)

────────────────────────

Setiap kategori dibuat dalam bentuk Card.

Gunakan icon besar.

Deskripsi singkat.

Modern.

Mudah disentuh menggunakan satu tangan.

---

# Category Flow

Ketika user memilih kategori

misalnya:

Finance

Maka aplikasi masuk ke:

Finance Workspace.

Baru setelah masuk workspace,

Bottom Navigation berubah menjadi khusus Finance.

Contoh:

Finance

Bottom Navigation

Home

Accounts

Transactions

Reports

Settings

Bukan lagi semua menu aplikasi.

---

Jika masuk Productivity

Bottom Navigation berubah menjadi

Home

Task

Goals

Notes

Settings

---

Jika masuk Travel

Bottom Navigation menjadi

Home

Trips

Budget

Places

Settings

---

Jika masuk Wishlist

Bottom Navigation menjadi

Home

Wishlist

Collections

History

Settings

---

Jika masuk Privacy

Bottom Navigation menjadi

Home

Vault

Passwords

Secure Notes

Settings

---

Jika masuk Collaboration

Bottom Navigation menjadi

Home

Workspace

Members

Activity

Settings

---

Jika masuk Agenda

Bottom Navigation menjadi

Home

Calendar

Timeline

Reminder

Settings

---

Dengan demikian

Bottom Navigation bersifat Dynamic.

Tidak lagi Global.

---

# Device Separation

Implementasikan layout terpisah untuk:

src/

device/

mobile/

tablet/

Desktop tidak perlu diubah.

Semua redesign hanya berlaku untuk

device/mobile

device/tablet

Jangan mencampurkan komponen mobile dengan tablet.

Tablet memiliki layout sendiri.

---

# Folder Structure

Contoh

src/

device/

mobile/

home/

HomePage.tsx

CategoryCard.tsx

CategoryGrid.tsx

BottomNavigation.tsx

finance/

travel/

wishlist/

agenda/

privacy/

productivity/

collaboration/

tablet/

home/

finance/

travel/

wishlist/

agenda/

privacy/

productivity/

collaboration/

Setiap device memiliki implementasi sendiri.

---

# Responsive Rules

Mobile

1 column

Card besar

Touch friendly

Bottom navigation

Tablet

2–3 column

Sidebar ringan bila memungkinkan

Bottom Navigation tetap ada

Layout lebih luas

Desktop

Tidak diubah.

---

# Home Page

Home sekarang hanya berisi:

Greeting

Search

Quick Search

Recent Activity

Kategori

Tidak ada lagi puluhan shortcut.

---

# Category Card

Setiap card memiliki:

Icon besar

Nama kategori

Deskripsi

Jumlah item

Badge bila ada notifikasi

Contoh

Finance

12 Accounts

4 Reminder

Travel

2 Upcoming Trips

Agenda

Today's Schedule

Wishlist

15 Saved Items

---

# Motion

Tambahkan animasi ringan

Hover

Press

Transition antar kategori

Tidak berlebihan.

Gunakan Framer Motion bila project sudah menggunakannya.

---

# State Preservation

Saat user kembali ke Home,

kategori terakhir tetap diingat.

Misalnya terakhir membuka:

Finance

Ketika kembali lagi,

Finance dapat muncul pada bagian

"Continue Working"

---

# Bottom Navigation

Bottom Navigation menjadi Context Aware.

Menu berubah sesuai kategori.

Tidak boleh lebih dari:

5 item.

Gunakan Icon + Label.

---

# Design System

Gunakan Design System yang sudah ada.

Jangan membuat warna baru.

Jangan hardcode spacing.

Jangan hardcode typography.

Semua mengambil dari:

Theme

Spacing

Typography

Color Token

---

# Existing Features

Seluruh fitur yang sudah ada

HARUS tetap berjalan.

Tidak boleh menghapus business logic.

Tidak boleh mengubah API.

Tidak boleh mengubah database.

Hanya memindahkan entry point UI.

---

# Documentation

Buat dokumentasi:

docs-frontend/mobile-redesign.md

Berisi:

- UX Flow baru
- Navigation Flow
- Folder Structure
- Dynamic Bottom Navigation
- Category Architecture
- Mobile vs Tablet
- Migration Summary
- Diagram Navigasi
- Future Scalability

---

# Important Rules

Jangan menjalankan build.

Jangan mengubah backend.

Jangan mengubah API.

Jangan mengubah Prisma.

Jangan mengubah database.

Jangan menghapus fitur.

Pastikan seluruh fitur lama tetap dapat diakses melalui struktur navigasi baru.

Hasil akhir harus memberikan pengalaman yang jauh lebih sederhana, modern, scalable, dan nyaman digunakan pada perangkat mobile maupun tablet.