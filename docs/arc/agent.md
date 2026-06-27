# AGENTS.md

# NEXAI

AI-Powered Personal Operating System

---

# PRODUCT OVERVIEW

NEXAI adalah evolusi dari sistem personal finance dan life tracking menjadi sebuah Personal Operating System.

NEXAI membantu pengguna mengelola:

* Tugas
* Proyek
* Tim
* Produktivitas
* Keuangan
* Wishlist
* Target Finansial
* Perjalanan
* Hubungan Sosial
* Aktivitas Harian

dalam satu platform terintegrasi.

Tujuan utama NEXAI adalah membantu pengguna berpindah dari:

Idea → Plan → Execute → Achieve

---

# PRODUCT PHILOSOPHY

## Principle 1

Everything Is Connected.

Task dapat terhubung dengan:

* Goals
* Projects
* Finance
* Travel
* Wishlist

Tidak ada data yang berdiri sendiri.

---

## Principle 2

AI Should Accelerate Execution.

AI tidak hanya menjawab pertanyaan.

AI harus membantu pengguna:

* membuat rencana
* memecah pekerjaan
* menyusun langkah kerja
* menyusun target

---

## Principle 3

Personal First, Team Ready.

Semua fitur harus dapat digunakan sendiri.

Namun arsitektur harus siap berkembang menjadi sistem kolaborasi tim.

---

## Principle 4

Finance Is Part Of Life.

Keuangan bukan modul terpisah.

Keuangan harus dapat mendukung:

* Goals
* Wishlist
* Travel
* Projects
* Social Activities

---

# CORE ECOSYSTEM


# AUTHENTICATION MODULE

NEXAI menggunakan sistem autentikasi tunggal.

Tidak ada halaman login terpisah untuk:

- Admin
- User
- Owner

Semua pengguna login melalui halaman yang sama.

Role ditentukan oleh backend setelah autentikasi berhasil.

---

Flow:

Email / Username
+
Password

↓

Backend Validation

↓

Role Detection

↓

Redirect

Admin → Admin Dashboard

User → User Workspace

Owner → Owner Dashboard


# QUICK UNLOCK SYSTEM

Setelah login pertama berhasil:

Pengguna dapat mengaktifkan:

☑ PIN Unlock

☑ Biometric Unlock

☑ Device Unlock

---

PIN Unlock

4 Digit
6 Digit

---

Biometric Unlock

- Fingerprint
- Face ID
- Windows Hello

Menggunakan WebAuthn

---

Remember Device

Pengguna dapat memilih:

☑ Keep Me Signed In

Session disimpan secara aman.

Saat aplikasi dibuka kembali:

Tidak perlu login ulang.

Cukup:

PIN
atau
Biometric Authentication


# ACCOUNT RECOVERY

Pengguna harus dapat:

- Change Password
- Reset Password
- Recovery Email

---

Untuk data terenkripsi:

Recovery Key harus tersedia.

Contoh:

Recovery Code

ABCD-EFGH-IJKL-MNOP

Pengguna diminta menyimpan kode ini.

Administrator tidak dapat melihat recovery code.


# ADMIN MODULE

Admin Dashboard terpisah secara penuh dari User Workspace. Admin tidak menggunakan fitur user sehari-hari. Admin fokus pada pengelolaan produk, konfigurasi sistem, audit, serta manajemen subscription.

## Admin Console Architecture

Admin Console v3.0 didesain sebagai **Product Operating Center** (Pusat Pengendali Produk) yang terisolasi dari area kerja pengguna. Konsol ini terbagi menjadi 8 komponen operasi utama:
1. Dashboard Hub
2. Feature Flags Manager
3. Subscription Directory
4. AI Cost & Registry
5. Monetization Center
6. Public Share Moderation
7. Product Configuration
8. Admin Audit Logs

---

## Feature Flags

Feature Flags digunakan untuk mengontrol perilisan fitur global secara real-time. Modul yang diatur meliputi: Goals, Travel, Wishlist, Teams, AI Features, Billing, Notifications, Public Sharing, Activity Feed, dan Social Module. Setiap modul dapat diatur ke salah satu status berikut:
* **ENABLED**: Fitur aktif penuh untuk seluruh pengguna.
* **BETA**: Fitur aktif untuk fase pengujian awal.
* **DEPRECATED**: Fitur berstatus usang dan direncanakan dihapus.
* **DISABLED**: Fitur mati total di tingkat sistem.

---

## Subscription Architecture

Subscription merupakan fondasi monetisasi platform. Platform ini menyediakan 4 tier rencana berlangganan:
* **FREE**: Akses basic, daily AI quota: 3 req/day, storage limit: 50 MB, team limit: 2 members, share limit: 5.
* **PRO**: Akses menengah, daily AI quota: 50 req/day, storage limit: 2 GB, team limit: 10 members, share limit: 20.
* **LIFETIME**: Akses penuh seumur hidup, daily AI quota: 100 req/day, storage limit: 20 GB, team limit: 50 members, share limit: 100.
* **ENTERPRISE**: Akses tanpa batas, daily AI quota: Unlimited, storage limit: 100 GB, team limit: Unlimited, share limit: Unlimited.

---

## Plan Management

Melalui **Subscription Directory**, administrator dapat:
* Menyetel paket plan user secara manual (Assign Plan).
* Melakukan tindakan Upgrade/Downgrade tier user.
* Memperpanjang masa aktif keanggotaan (Extend Subscription).
* Mengaktifkan paket seumur hidup (Activate Lifetime).
* Menghentikan langganan sementara (Suspend Subscription) atau memulihkannya (Restore Subscription).

---

## AI Quota System & AI Cost Center

* **Daily Quota Verification**: Setiap pemicu asisten AI (seperti Task Breakdown, Goal Roadmap, Travel Planner, Wishlist Planner, dan Project Milestone Generator) diwajibkan melewati filter kuota.
* **Daily Quota Reset**: Setiap kali aplikasi diinisialisasi pada hari baru, used quota disetel ulang ke 0 secara client-side tanpa scheduler backend.
* **AI Cost Center**: Melacak metrik total request harian/bulanan, distribusi engine model (Gemini, Claude, OpenAI), estimated cost komputasi, dan log feedback umpan balik perbaikan dari user (AI Learning logs).

---

## Prompt Registry

Prompt Registry mengumpulkan seluruh instruksi pemicu model AI ke dalam satu konfigurasi terpusat. Admin dapat mengubah instruksi utama untuk:
* Goal Roadmap Prompt
* Task Breakdown Prompt
* Travel Planner Prompt
* Wishlist Planner Prompt
* Project Milestone Prompt
tanpa melakukan hardcoding pada berkas source code.

---

## Monetization Center & Payment Gateway Roadmap

* **Revenue Dashboard**: Visualisasi pendapatan bulanan (MRR), tahunan (ARR), conversion rate paid subscribers, dan bagan persebaran tier.
* **Coupon Manager**: Menambah dan menghapus kupon diskon promosi (e.g. discount %, expiry date).
* **Invoices Log**: Rekaman detail transaksi pembayaran tier user.
* **Payment Gateway Roadmap**: Pengaturan status integrasi API Sandbox Stripe, Midtrans, dan Xendit (`OFF`, `COMING_SOON`, `PLANNED`, `ACTIVE`) untuk persiapan integrasi backend.

---

## Product Configuration

Menyediakan sakelar global di tingkat sistem untuk:
* **Maintenance Mode**: Mengunci workspace user dari aktivitas jika ada rilis pemeliharaan.
* **Registration Enabled**: Mengatur izin pendaftaran user baru.
* **Billing Enabled**: Mengaktifkan menu pembayaran billing.
* **AI Enabled**: Mengatur izin pemanggilan asisten AI.
* **Public Sharing Enabled**: Mengatur izin publikasi data.
* **Teams, Travel, Goals Enabled**: Mengatur hak modul global.

---

## Admin Audit Logs

Seluruh tindakan operasi administrator (Feature Flag Update, User Subscription Upgrade, Prompt Updated, Payment Gateway Configured, Coupon Created) secara otomatis dicatat ke dalam **Audit Logs Timeline** demi kepatuhan kepatuhan compliance dan transparansi perubahan konfigurasi sistem.

---

## User Journey Analytics

Analisis produk NEXAI OS yang memetakan aktivitas total platform secara dinamis:
* Goals Created & Completed
* Trips Created & Completed
* Wishlist Items Created & Purchased
* Projects Created
* Tasks Completed
* AI Total Request Logs
* Public Share Count

## Workspace

Halaman utama aplikasi.

Menampilkan:

* Today's Tasks
* Active Goals
* Upcoming Deadlines
* Financial Snapshot
* Recent Activities
* AI Suggestions

Workspace adalah command center pengguna.

---

# AI MODULE

## AI Planner

Fitur utama NEXAI.

User dapat menulis:

"Bangun aplikasi ParkFinder"

AI menghasilkan:

* Milestones
* Tasks
* Subtasks
* Checklist
* Timeline

---

## AI Goal Advisor

Membantu pengguna menentukan:

* target realistis
* estimasi waktu
* strategi pencapaian

---

## AI Financial Advisor

Membantu:

* analisis pengeluaran
* simulasi tabungan
* strategi mencapai target

---

# TASK MANAGEMENT

Task memiliki:

* title
* description
* status
* priority
* due date
* labels
* assignee
* attachments
* checklist

Status:

* Backlog
* Todo
* In Progress
* Review
* Done

Task dapat terhubung ke:

* Goals
* Projects
* Wishlist
* Finance Records

---

# PROJECT MANAGEMENT

Project memiliki:

* title
* description
* owner
* members
* status
* progress

Setiap project memiliki:

* Tasks
* Files
* Comments
* Timeline
* Activity Log

---

# TEAM COLLABORATION

Role:

* Owner
* Admin
* Member
* Viewer

Fitur:

* Team Workspace
* Shared Projects
* Shared Goals
* Shared Tasks
* Mentions
* Comments
* Notifications

---

# GOALS MODULE

Goals tidak terbatas pada finansial.

Jenis Goals:

* Financial Goal
* Career Goal
* Education Goal
* Project Goal
* Life Goal

Goal memiliki:

* Target
* Progress
* Deadline
* Milestones

---

# WISHLIST MODULE

Wishlist adalah daftar hal yang ingin dicapai atau dimiliki.

Contoh:

* Laptop
* Steam Deck
* Kamera
* Rumah
* Mobil
* Liburan

Wishlist memiliki:

* Name
* Description
* Estimated Price
* Current Price
* Priority
* Notes

---

## Marketplace Integration

Wishlist dapat menyimpan:

* Tokopedia Link
* Shopee Link
* Blibli Link
* Official Store Link

---

## Offline Store

Wishlist dapat menyimpan:

* Store Name
* Location
* Contact
* Notes

---

# FINANCE MODULE

Modul finance adalah warisan utama dari sistem sebelumnya dan tetap menjadi bagian penting NEXAI.

---

## Accounts

Jenis akun:

* Cash Fisik
* Saldo Digital
* Tabungan
* Investasi
* Custom Account

---

## Income

Pencatatan pemasukan.

---

## Expense

Pencatatan pengeluaran.

---

## Reports

Laporan:

* Harian
* Mingguan
* Bulanan
* Tahunan

---

## Analytics

Analisis:

* Cashflow
* Spending Trend
* Savings Trend
* Category Breakdown

---

## Investments

Jenis investasi:

* Crypto
* Saham Indonesia
* Saham US
* Reksa Dana
* Emas

---

# SOCIAL MODULE

Modul khas Indonesia yang menjadi pembeda NEXAI.

---

## Kondangan

Pencatatan:

* Pernikahan
* Khitanan
* Syukuran
* Wisuda
* Ulang Tahun
* Acara Lainnya

Data:

* Nama Acara
* Penerima
* Lokasi
* Nominal
* Catatan

---

## Kenangan

Catatan personal dari setiap aktivitas sosial.

Dapat berisi:

* cerita
* foto
* pengalaman

---

## Harga Pertemanan

Analitik sosial.

Menampilkan:

* Total biaya sosial
* Acara terbanyak
* Kota terbanyak
* Rata-rata amplop
* Tren hubungan sosial

---

# TRAVEL PLANNING SYSTEM

Travel merupakan modul perencanaan perjalanan yang membantu pengguna:
* merencanakan perjalanan
* melakukan riset biaya
* menyusun kebutuhan perjalanan
* membuat simulasi budget
* menabung
* mencatat pengeluaran aktual
* mengevaluasi hasil perjalanan

Travel bukan hanya pencatatan pengeluaran.
Travel mencakup seluruh siklus perjalanan.

---

## TRAVEL WORKFLOW

Travel Idea
↓
Travel Planning
↓
Travel Research
↓
Budget Simulation
↓
Saving Phase
↓
Ready To Go
↓
Trip Active
↓
Trip Completed
↓
Trip Review

---

## TRAVEL PHASES

Status resmi perjalanan:
* Planning
* Saving
* Ready
* Active
* Completed
* Archived

---

## TRAVEL CHECKLIST

Setiap perjalanan dapat memiliki checklist.
Kategori:
* Transport
* Accommodation
* Equipment
* Documents
* Activities
* Souvenir
* Other

Setiap item checklist memiliki:
* Name
* Category
* Estimated Cost
* Status
* Notes
* Reference Links

---

## TRAVEL RESEARCH

Setiap perjalanan dapat memiliki riset biaya.
Kategori:
* Transport
* Hotel
* Food
* Tourism
* Rental Vehicle
* Emergency

Setiap riset memiliki:
* Vendor
* Price
* Research Date
* Reference URL
* Notes

---

## BUDGET BREAKDOWN

Travel wajib menggunakan budget breakdown. Bukan hanya satu angka total.
Kategori minimum:
* Transport
* Accommodation
* Food
* Tourism
* Shopping
* Emergency Fund
* Other

---

## EMERGENCY FUND POLICY

Setiap perjalanan harus memiliki dana darurat.
Travel Advisor harus menghitung: Emergency Fund Percentage.

Risk Categories:
* <5% (High Risk)
* 5%-15% (Moderate)
* 15%-30% (Safe)
* > 30% (Very Safe)

---

## SAVING INTEGRATION

Travel harus terhubung dengan:
* Finance
* Goals
* Wishlist
* Activity Feed
* Notifications

Ketika pengguna menabung:
Cash
↓
Travel Saving
↓
Finance Ledger
Harus tercatat otomatis.

---

## EXPENSE PROTECTION

Saat mencatat pengeluaran:
Sistem wajib melakukan validasi budget.
Status:
* Safe
* Warning
* Exceeded

Jika melebihi budget: Tampilkan konfirmasi eksplisit.

---

## TRIP REVIEW

Setelah perjalanan selesai:
Generate:
* Trip Summary
* Budget vs Actual
* Cost Efficiency
* Biggest Expense Category
* Travel Notes
* Lessons Learned

---

## TRAVEL KNOWLEDGE BASE

Pengguna dapat menyimpan:
* Hotel Review
* Transport Review
* Food Notes
* Tourism Notes
* Personal Experience

Tujuan: Setiap perjalanan menjadi sumber pembelajaran untuk perjalanan berikutnya.

---

## TRAVEL SIDEBAR NAVIGATION

Untuk mengoptimalkan ruang vertikal terutama pada tampilan mobile/responsive:
*   Daftar rencana perjalanan pada sidebar dikelompokkan ke dalam tab tersegmentasi dengan 4 opsi:
    *   **Berjalan** (`berjalan`): Trip dengan status `Active` (Sedang Berjalan).
    *   **Terdekat** (`terdekat`): Trip dengan status `Saving` / `Ready` (Menabung/Siap Berangkat).
    *   **Rencana** (`rencana`): Trip dengan status `Planning` (Ide & Perencanaan).
    *   **Riwayat** (`riwayat`): Trip dengan status `Completed` / `Archived` (Riwayat Selesai).
*   Sistem secara otomatis menyesuaikan tab sidebar yang aktif berdasarkan trip terpilih (`selectedTripId`).

---

## AI INTEGRATION

AI bukan modul terpisah. AI adalah capability.
Travel dapat menggunakan AI untuk:
* Budget Analysis
* Cost Simulation
* Trip Planning
* Travel Checklist Generation
* Expense Evaluation
* Travel Recommendations

Semua hasil AI:
* dapat diedit
* dapat disimpan
* dapat digunakan kembali

---

# ANALYTICS MODULE

Menampilkan insight dari seluruh sistem.

Contoh:

* Productivity Trend
* Goal Completion Rate
* Spending Trend
* Travel Spending
* Social Spending
* Team Performance

---

# DATABASE DOMAINS

users

teams
team_members

projects
project_members

tasks
subtasks
checklists

goals
goal_milestones

wishlists
wishlist_links

accounts
transactions

wedding_events
social_memories

travels
travel_expenses

attachments
comments

notifications

ai_conversations
ai_generations

activity_logs

---

# TECH STACK

Frontend

* Next.js 15
* React 19
* TypeScript
* TailwindCSS
* Framer Motion
* Shadcn UI
* PWA

Backend

* NestJS
* TypeScript
* Prisma ORM
* MySQL 8

Authentication

* JWT
* Refresh Token
* RBAC

Storage

* MinIO
  atau
* Cloudflare R2

Realtime

* Socket.IO

Deployment

Frontend:

* Vercel

Backend:

* VPS Docker

Database:

* MySQL

---

# UI DIRECTION

Inspired By:

* Notion
* Linear
* ClickUp
* Arc Browser
* Apple Wallet
* Raycast

Style:

* Premium
* Modern
* Clean
* Fast
* Mobile First

---

# LONG TERM VISION

NEXAI adalah Personal Operating System yang menggabungkan:

* Productivity
* Collaboration
* Finance
* Social Life
* Travel
* Goals
* AI

ke dalam satu platform yang membantu pengguna mengubah ide menjadi pencapaian nyata.

Think.
Plan.
Execute.
Achieve.

# PRIVACY & TRUST PRINCIPLE

Trust is a Product Feature.

NEXAI harus dirancang dengan asumsi bahwa pengguna tidak ingin administrator, developer, atau pihak lain dapat membaca data pribadi mereka.

Privasi bukan fitur tambahan.

Privasi adalah bagian inti dari produk.

---

## User Data Ownership

Pengguna adalah pemilik penuh data mereka.

NEXAI hanya menyediakan alat untuk:

* menyimpan
* mengelola
* menganalisis

data tersebut.

---

## Privacy First

Data sensitif harus dianggap sebagai private by default.

Contoh data sensitif:

* Tasks
* Projects
* Goals
* Wishlist
* Financial Records
* Travel Records
* Kondangan Records
* Kenangan
* Notes
* AI Conversations

---

## Offline First

NEXAI harus tetap dapat digunakan tanpa koneksi internet.

Data utama harus dapat berjalan secara lokal menggunakan:

* IndexedDB
* Browser Storage
* Local Cache

Pengalaman offline adalah fitur inti.

Bukan fitur tambahan.

---

## Cloud Backup Optional

Sinkronisasi cloud adalah fitur opsional.

Pengguna dapat:

* menggunakan hanya perangkat lokal
* mengaktifkan backup cloud
* menonaktifkan backup kapan saja

---

## End-to-End Encryption Ready

Seluruh arsitektur harus dipersiapkan untuk mendukung:

Client-Side Encryption

dimana data dienkripsi sebelum meninggalkan perangkat pengguna.

Target jangka panjang:

Zero Knowledge Architecture

Server tidak dapat membaca isi data pengguna.

---

## What The Server Can Know

Server diperbolehkan mengetahui:

* User ID
* Email
* Profile Information
* Subscription Status
* Team Membership Metadata

---

## What The Server Should Not Know

Server tidak boleh dapat membaca:

* Task Content
* Goal Details
* Financial Records
* Wishlist Content
* Personal Notes
* Social Records
* Travel Records
* Memories

Data tersebut harus dapat dienkripsi sebelum disimpan.

---

## AI Access Policy

AI diperbolehkan membantu pengguna menganalisis data.

Namun:

AI hanya dapat mengakses data ketika pengguna secara eksplisit meminta analisis.

Contoh:

* Generate Task Breakdown
* Analyze Financial Goals
* Create Savings Plan
* Analyze Spending Habits
* Build Project Roadmap

Tidak boleh ada proses analisis tersembunyi.

Tidak boleh ada pengiriman data diam-diam.

---

## User Consent

Setiap penggunaan AI terhadap data pribadi harus berada dalam kendali pengguna.

Pengguna harus dapat:

* mengetahui data apa yang dikirim
* mengetahui tujuan pengiriman
* menonaktifkan fitur tersebut

kapan saja.

---

## Trust Dashboard

Di masa depan NEXAI harus memiliki halaman:

Privacy & Trust

yang menampilkan:

* Local Storage Status
* Encryption Status
* Backup Status
* Connected Devices
* AI Access History

Tujuannya adalah memberikan transparansi penuh kepada pengguna.

---

## Product Promise

NEXAI is built on trust.

Users should feel confident storing:

* goals
* finances
* projects
* personal memories
* life plans

because the system is designed to protect them from unnecessary exposure, including exposure to administrators.



# PRIVACY & TRUST CENTER

NEXAI harus memiliki halaman khusus:

Settings → Privacy & Trust

Halaman ini menjadi pusat kontrol privasi pengguna.

Tujuan:

* meningkatkan transparansi
* meningkatkan kepercayaan pengguna
* memberikan kontrol penuh atas data pribadi

---

## Privacy Controls

Pengguna dapat mengaktifkan atau menonaktifkan:

☑ Encrypt Personal Data

☑ Encrypt Financial Data

☑ Encrypt Social Data

☑ Encrypt Notes

☑ Encrypt Attachments

☑ Encrypt Travel Data

☑ Encrypt Goal Data

☑ Encrypt Wishlist Data

---

## AI Controls

☑ Allow AI To Analyze My Data

☑ Allow AI To Analyze Financial Records

☑ Allow AI To Analyze Goals

☑ Allow AI To Analyze Tasks

☑ Allow AI To Analyze Wishlist

☑ Allow AI To Analyze Social Records

☑ Allow AI To Analyze Travel Records

☑ Allow AI To Analyze Personal Notes

---

## AI Data Transparency

Ketika pengguna menggunakan fitur AI:

NEXAI harus menjelaskan:

* data apa yang akan digunakan
* tujuan penggunaan data
* AI provider yang digunakan

Contoh:

AI Analysis Request

Data Accessed:

* Goals
* Wishlist
* Financial Records

Purpose:

* Generate Saving Strategy

Provider:

* OpenAI GPT
* Gemini
* Claude

---

## Privacy Status Dashboard

Tampilkan status keamanan pengguna.

Contoh:

Encryption Status
🟢 Active

Cloud Backup
🟢 Enabled

AI Analysis
🟡 Limited Access

Offline Mode
🟢 Active

Last Backup
2026-06-21 22:15

Connected Devices
3 Devices

---

## Data Ownership

Halaman harus menjelaskan secara eksplisit:

Your Data Belongs To You

NEXAI administrators cannot directly read encrypted personal records when encryption is enabled.

---

## Backup Controls

Pengguna dapat memilih:

☑ Local Device Only

☑ Local + Cloud Backup

☑ Cloud Backup Only

☑ Manual Backup

☑ Automatic Backup

---

## Data Export

Pengguna dapat mengunduh seluruh data:

* JSON
* ZIP Archive

Data harus dapat dipindahkan ke perangkat lain.

---

## Data Import

Pengguna dapat mengembalikan data dari:

* JSON Backup
* ZIP Backup

---

## AI Access History

Tampilkan riwayat penggunaan AI.

Contoh:

21 Jun 2026

Financial Goal Analysis

Accessed:

* Goals
* Wishlist

---

20 Jun 2026

Task Breakdown

Accessed:

* Tasks
* Projects

---

## Long-Term Objective

NEXAI harus memberikan pengalaman dimana pengguna merasa aman menyimpan:

* target hidup
* data finansial
* catatan pribadi
* hubungan sosial
* rencana masa depan

karena mereka mengetahui dengan jelas:

* siapa yang memiliki akses
* data apa yang digunakan
* kapan data digunakan
* bagaimana data diamankan

---

# DESIGN SYSTEM

## Theme Architecture
Arsitektur tema NEXAI dirancang terpusat di `src/styles/` dengan pembagian modul stylesheet berikut:
* `src/styles/tokens.css` - Menyimpan token ukuran font, radius, dan transisi dasar.
* `src/styles/theme-light.css` - Menyimpan variabel warna dan kontras untuk Light Mode.
* `src/styles/theme-dark.css` - Menyimpan variabel warna premium untuk Dark Mode.
* `src/styles/components.css` - Deklarasi class component standar sistem (.nx-*).
* `src/styles/utilities.css` - Helper styling utilities global.
* `src/styles/accessibility.css` - Pengaturan accessibility (focus states, prefers-contrast, prefers-reduced-motion).

## Design Tokens
Seluruh warna dan token gaya dikontrol melalui CSS Variables yang dideklarasikan pada `:root` dan `[data-theme]`.
Contoh token utama:
* `--background` - Warna latar belakang dasar halaman.
* `--surface` / `--surface-elevated` - Latar belakang card dan dropdown.
* `--foreground` / `--foreground-muted` - Warna teks utama dan teks redup/sekunder.
* `--primary` / `--primary-hover` - Warna brand utama (violet) beserta state hover.
* `--success` / `--warning` / `--danger` - Warna aksen status/sistem.
* `--border` - Pemisah border kontras.
* `--focus-ring` - Warna outline navigasi keyboard.

## Component Classes
Daftar class standar prefix `.nx-*` yang wajib digunakan di seluruh aplikasi:
* `.nx-card` / `.nx-card-hover` - Komponen kartu dan interaksi hover.
* `.nx-input` / `.nx-select` / `.nx-textarea` - Kontrol form input.
* `.nx-modal` / `.nx-dialog` - Overlay dialog popup.
* `.nx-button-primary` / `.nx-button-secondary` / `.nx-button-danger` - Aksi tombol standar.
* `.nx-badge` - Lencana status/kategori.
* `.nx-navbar` / `.nx-sidebar` - Panel navigasi atas dan samping.
* `.nx-dropdown` - Menu pilihan layang.
* `.nx-table` - Penyajian data tabular terstandarisasi.
* `.nx-progress` - Indikator bar kemajuan.

## Accessibility Rules
Sistem wajib mematuhi standar WCAG AA Compliance:
* **Focus Ring**: Seluruh elemen interaktif wajib menampilkan focus ring kontras (`*:focus-visible`) dan menonaktifkan focus default browser (`*:focus:not(:focus-visible)`).
* **Reduced Motion**: Jika pengguna mengaktifkan "prefers-reduced-motion" di OS, seluruh durasi animasi dan transisi diatur ke `0.01ms` (instan).
* **High Contrast**: Kontras border dan foreground otomatis ditingkatkan di bawah media query `prefers-contrast: high`.

## Dark Mode Rules
* Diaktifkan melalui class `.dark` pada tag `<html>` (untuk integrasi Tailwind) serta atribut `data-theme="dark"` (untuk pemetaan CSS Variables).
* Memakai warna dasar gelap premium (`#09090b`) dengan teks terang (`#f4f4f5`) dan aksen primary ungu cerah (`#a78bfa`) untuk keterbacaan tinggi.

## Light Mode Rules
* Diaktifkan secara sistem atau manual melalui penghapusan class `.dark` dan penambahan atribut `data-theme="light"`.
* Warna latar belakang putih abu-abu (`#fafafa`) dengan teks abu-abu tua/hitam (`#09090b`) dan aksen primary ungu tua kontras (`#6d28d9`) agar lulus pengujian kontras WCAG AA.

## Developer Guidelines
* **Dilarang keras** menggunakan utility class warna hardcoded (seperti `bg-white`, `text-black`, `bg-zinc-900`) langsung di file component halaman. Gunakan class `.nx-*` atau variable CSS `--*`.
* Komponen yang menggunakan `useSearchParams()` wajib dibungkus dengan `<React.Suspense>` boundary untuk mencegah bailout statis Next.js.
* Selalu uji tampilan tema dan accessibility melalui halaman QA Environment di `/dev/design-system`.

# TESTIMONIAL & SOCIAL PROOF SYSTEM

Testimonial berbeda dengan Feedback. Testimonial bersifat publik untuk social proof, Feedback internal untuk pengembangan produk.

## Status Workflow

DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED → REJECTED → PUBLISHED → ARCHIVED

## Testimonial Form (User)

Form testimonial user di `/testimoni` mencakup:
- Rating (1-5)
- Kategori (Finance, Goals, Travel, Tasks, Projects, Wishlist, Teams, General Experience)
- Judul Testimoni
- Isi Testimoni
- Social Media (Optional): Instagram, LinkedIn, GitHub, X, TikTok, Website, Portfolio
- Privacy Settings: showFullName, showUsernameOnly, hideSocialMedia, showProfilePhoto, allowPublicDisplay

Anti-spam: 1 testimonial per user.

## Testimonial Center (Admin)

Admin memiliki 6 sub-tab manajemen:
1. **Overview** - Stat cards (Total, Published, Pending, Avg Rating, Rejected) + latest testimonials
2. **Pending Review** - Approve/Reject, Moderate with note, Feature, Mark Success Story, Delete
3. **Published** - Archive, Moderate, Feature, Success Story, Delete
4. **Featured** - Unfeature, Moderate, Archive, Delete
5. **Analytics** - Rating Distribution, Module Mentions, Sentiment Analysis (mock), Admin Insights
6. **Success Stories** - Unmark, Moderate, Feature, Archive, Delete

## Public Testimonial Wall

Halaman publik di `/testimonials` menampilkan:
- Success Stories highlight grid (top 3)
- Featured Carousel with navigation
- Category filter buttons
- Testimonial card grid (responsive columns)

## Module Flags

Testimonial dikontrol via `moduleFlags.testimonials`:
- **ENABLED**: Fitur aktif
- **DISABLED**: User melihat pesan "Testimonial Tidak Aktif"

Admin dapat menonaktifkan kapan saja via Admin Feature Flags.

## Key Files

- `src/types/index.ts` — Testimonial, TestimonialStatus, TestimonialCategory, SocialMediaProfile, IdentityPreferences
- `src/context/AppContext.tsx` — testimonials state, seed data (6 testimonials), CRUD, localStorage sync
- `src/components/admin/TestimonialCenter.tsx` — Admin 6-sub-tab management
- `src/app/testimoni/page.tsx` — User testimonial submission (2-step form → preview → submit)
- `src/app/testimonials/page.tsx` — Public testimonial wall

## Seed Data

- 6 testimonials: 1 SUBMITTED, 1 UNDER_REVIEW, 2 PUBLISHED, 1 REJECTED, 1 ARCHIVED
- Includes featured, success story, and social media profiles
- Ratings: 5, 4, 5, 3, 2, 5 (avg ~4.0)
- Categories: Finance (2), Goals, Travel, General Experience, Tasks

---

# NEXAI OS v3.4 — Feedback & Testimonial Engagement Campaign System

## Overview
Sistem engagement campaign yang mengundang pengguna untuk berpartisipasi dalam feedback survey, testimonial, dan roadmap voting. Admin mengaktifkan campaign, sistem menampilkan popup undangan yang ramah dan tidak mengganggu, serta mengingat pilihan pengguna.

## Architecture
- **State**: All campaign data in AppContext (persisted to localStorage keys `nexai_campaigns`, `nexai_campaign_analytics`, `nexai_user_campaign_interactions`)
- **Types**: `Campaign`, `CampaignType`, `CampaignStatus`, `CampaignPriority`, `CampaignAudience`, `CampaignFrequency`, `PopupDismissStatus`, `CampaignAnalytics`, `UserCampaignInteraction`
- **Admin UI**: `src/components/admin/CampaignManager.tsx` rendered in `/admin?tab=campaigns`
- **User Popup**: `src/components/EngagementPopup.tsx` — global overlay in AppWrapper
- **User Banner**: `src/components/CampaignBanner.tsx` — top banner in workspace
- **User Center**: `src/app/campaigns/page.tsx` — Participation Center

## Campaign Model
- Properties: id, type, title, description, status, priority (1-4), audience, frequency, customDays?, startsAt, endsAt, link, createdAt, updatedAt
- Types: FEEDBACK, TESTIMONIAL, ROADMAP_VOTING, FUTURE
- Statuses: DRAFT, ACTIVE, SCHEDULED, COMPLETED, ARCHIVED
- Priority: 1 = Feedback, 2 = Testimonial, 3 = Roadmap Voting, 4 = Future

## Smart Timing Rules
- Popup tidak muncul saat login, unlock screen, PIN setup, atau biometric setup
- Popup hanya muncul setelah workspace berhasil dimuat, dengan minimal delay 5 detik
- Jika user memilih "Mungkin Nanti": simpan status REMIND_LATER, popup muncul kembali setelah frequency (3/7/14 hari, diatur Admin)
- Jika user memilih "Jangan tampilkan lagi": simpan status DISMISSED
- Jika user sudah submit feedback/testimonial/vote: popup tidak ditampilkan
- Hanya satu popup dalam satu waktu (prioritas tertinggi yang ditampilkan)

## Admin CampaignManager — 4 Sub-tabs
1. **Active Campaigns** — List campaign aktif, actions: Complete, Archive, Delete. Tombol "New Campaign".
2. **Scheduled Campaigns** — Campaign terjadwal, actions: Activate, Archive, Delete.
3. **Completed Campaigns** — Campaign selesai/diarchived, actions: Reactivate, Unarchive, Delete.
4. **Campaign Analytics** — Stat cards (Total Views/Started/Completed), per-campaign analytics dengan completion rate bar.

## User Engagement Popup
- Centered overlay modal dengan backdrop blur
- Icon + emoji sesuai campaign type
- Tombol: action (Isi Sekarang/Beri Testimoni/Vote Sekarang) + Mungkin Nanti + Dismiss
- Muncul 5 detik setelah workspace termuat, tidak di halaman admin
- Hanya satu popup dalam satu waktu berdasarkan prioritas

## Campaign Status Banner
- Top banner kecil di workspace (non-admin), warna sesuai campaign type
- Link langsung ke campaign, tombol dismiss (X)
- Tidak muncul jika campaign sudah dikerjakan atau didismiss

## Participation Center (`/campaigns`)
- 3 tabs: Aktif, Ditunda, Selesai
- Each campaign: title, description, date range, link to action
- Status indicator: submitted/not submitted

## Key Files
- `src/types/index.ts` — Campaign types
- `src/context/AppContext.tsx` — campaigns state, seed data (3 campaigns), CRUD, user interactions, localStorage
- `src/components/admin/CampaignManager.tsx` — Admin 4-sub-tab campaign management
- `src/components/EngagementPopup.tsx` — Global campaign engagement popup
- `src/components/CampaignBanner.tsx` — Workspace campaign status banner
- `src/app/campaigns/page.tsx` — User Participation Center
- `src/components/AppWrapper.tsx` — Popup + banner integration
- `src/app/admin/page.tsx` — Admin sidebar Campaigns link
- `src/components/Navbar.tsx` — User sidebar + mobile nav Campaigns link
- `src/components/TopNavbar.tsx` — Route title

## Seed Data
- 3 campaigns: FEEDBACK (ACTIVE, Priority 1), TESTIMONIAL (ACTIVE, Priority 2), ROADMAP_VOTING (SCHEDULED, Priority 3)
- Campaign analytics with mock view/started/completed/dismissed counts

---

# NEXAI OS v3.4.1 — Smart Testimonial Campaign Eligibility System

## Overview
Menambahkan sistem eligibility dan participation tracking untuk testimonial campaign. User yang sudah memberikan testimonial tidak akan menerima popup testimonial lagi. Setiap user hanya memiliki satu testimonial, dapat mengeditnya, dan admin memiliki kontrol penuh.

## Module 1: Testimonial Participation Tracking
- **Status**: NEVER_SUBMITTED, SUBMITTED, PUBLISHED, ARCHIVED, REJECTED
- Tracked via `userTestimonialStatuses` state in AppContext (persisted to `nexai_user_testimonial_statuses`)
- Updated automatically when testimonial is added or status changes

## Module 2-3: Eligibility Rules & Engine
- Before showing popup: validate `Campaign Active AND User Eligible AND Never Submitted`
- `getNextCampaignForUser()` now checks:
  1. Audience eligibility (`isUserEligibleForCampaign`)
  2. Whether user already submitted (`hasUserSubmittedForCampaign`)
  3. Interaction history (dismissal/remind later timing)
- `hasUserSubmittedForCampaign()` for TESTIMONIAL type uses `getUserTestimonialStatus()` instead of raw testimonials array

## Module 4: Participation Badge
- Profile page shows badge based on testimonial status:
  - `PUBLISHED` → "⭐ Kontributor NEXAI" with star icon
  - `SUBMITTED`/`ARCHIVED` → "📝 Testimoni Terkirim"
  - `REJECTED` → "Testimoni Ditolak"

## Module 5: Admin Analytics Update
- Testimonial Center Overview now includes "Participation Overview" section:
  - Total User (mock: 8)
  - Sudah Testimoni (unique users with non-archived testimonials)
  - Eligible (never submitted)
  - Partisipasi (percentage)

## Module 6: Testimonial Resubmission Policy
- Default: 1 User = 1 Testimonial
- User sees "My Testimonial" view with existing testimonial card
- "Edit Testimoni" button switches to form pre-filled with existing data
- Edit flow uses `resubmitTestimonial()` which updates existing testimonial and sets status back to SUBMITTED
- After resubmit, testimonial re-enters review queue

## Module 7: Admin Override
- Campaign `resubmissionPolicy` field: `DISABLED` | `ALLOWED` | `FORCED`
- Shown in create campaign form only for TESTIMONIAL type
- Default: `DISABLED`

## Module 8: Future Campaign Support
- `isUserEligibleForCampaign()` is a general-purpose function reusable for any campaign type
- Each campaign type defines its own participation/completion check via `hasUserSubmittedForCampaign()`
- Architecture designed for Feedback, Roadmap Voting, Beta Testing, Feature Validation

## Module 9: Campaign Targeting Improvement
- New audience: `USERS_WITHOUT_TESTIMONIAL`
- `isUserEligibleForCampaign()` checks all audience types:
  - FREE_USERS/PRO_USERS: based on `currentUser.plan`
  - USERS_WITH_GOALS: `goals.length > 0`
  - USERS_WITH_TRAVEL: `trips.length > 0`
  - USERS_WITH_AI_USAGE: `aiUsage.used > 0`
  - USERS_WITHOUT_TESTIMONIAL: `getUserTestimonialStatus() === NEVER_SUBMITTED`

## Key Files Changed
- `src/types/index.ts` — New types: `TestimonialParticipationStatus`, `UserTestimonialStatus`, `ResubmissionPolicy`, `CampaignAudience` expanded
- `src/context/AppContext.tsx` — `userTestimonialStatuses` state, `getUserTestimonialStatus`, `resubmitTestimonial`, `isUserEligibleForCampaign`, eligibility logic in `getNextCampaignForUser`
- `src/app/testimoni/page.tsx` — Edit flow with `resubmitTestimonial`, Edit Testimoni button, `Edit3` icon
- `src/components/admin/TestimonialCenter.tsx` — Participation Overview stats in Overview tab
- `src/components/admin/CampaignManager.tsx` — USERS_WITHOUT_TESTIMONIAL audience option, resubmission policy selector
- `src/app/profile/page.tsx` — Participation badge in profile card

## Success Criteria
- ✔ User yang belum pernah memberikan testimonial menerima popup
- ✔ User yang sudah pernah memberikan testimonial tidak menerima popup lagi
- ✔ User dapat mengedit testimonial yang sudah ada (resubmit)
- ✔ Admin dapat melihat statistik partisipasi
- ✔ Admin dapat memilih audience "Only Users Without Testimonial"
- ✔ Sistem siap digunakan kembali untuk campaign lain di masa depan

---

# NEXAI OS v3.4.2 — Scheduled Feedback & Testimonial Reminder Engine

## Overview
Menambahkan sistem reminder terjadwal agar pengguna yang belum berpartisipasi dalam feedback atau testimonial campaign mendapatkan pengingat otomatis pada jam 12:00 dan 21:00 waktu lokal. Reminder hanya muncul kepada pengguna eligible yang belum menyelesaikan campaign.

## Reminder Schedule
- **Default schedule**: 12:00 Siang dan 21:00 Malam (waktu lokal pengguna)
- Admin dapat mengubah jam reminder dan menonaktifkan/mengaktifkan reminder
- Cek jadwal dilakukan setiap 1 menit via `setInterval`

## Eligibility Check
Reminder hanya muncul jika semua kondisi terpenuhi:
1. Campaign Active (masih dalam periode startsAt-endsAt)
2. User Eligible (audience matching, termasuk USERS_WITHOUT_TESTIMONIAL)
3. User Not Completed (belum pernah submit)
4. Popup belum ditampilkan di sesi ini (session protection)

## Session Protection
- Dalam satu sesi aplikasi, maksimal 1 campaign popup ditampilkan
- Jika user sudah melihat popup (termasuk initial 5s popup), jangan tampilkan reminder terjadwal
- Jika user klik "Mungkin Nanti", popup tidak muncul lagi di sesi yang sama
- Tunggu sesi berikutnya (buka ulang aplikasi) pada jadwal reminder

## Missed Reminder Handling
- Jika aplikasi tidak dibuka pada jam 12:00 atau 21:00, reminder yang terlewat tidak ditampilkan
- Tunggu jadwal berikutnya

## Priority System
- Feedback (Priority 1) > Testimonial (Priority 2) > Future (Priority 3)
- Hanya satu campaign dengan prioritas tertinggi yang ditampilkan

## Admin Settings
- **Enable Scheduled Reminder**: toggle on/off per campaign
- **Reminder Time 1**: default 12:00 (bisa diubah)
- **Reminder Time 2**: default 21:00 (bisa diubah)

## Reminder Analytics
- **Reminder Sent**: total reminder yang dikirim
- **Reminder Viewed**: popup yang dilihat user
- **Reminder Clicked**: user mengklik tombol aksi
- Tracked via `reminderLogs` (persisted to `nexai_reminder_logs`)

## Key Files Changed
- `src/types/index.ts` — `reminderEnabled`, `reminderTime1`, `reminderTime2` on Campaign; `ReminderLog` type; `CampaignAnalytics` extended
- `src/context/AppContext.tsx` — `reminderLogs` state, `logReminderAction`, default reminder analytics in `addCampaign`
- `src/components/AppWrapper.tsx` — schedule checker (setInterval 60s), session protection (useRef), initial 5s popup with session guard
- `src/components/EngagementPopup.tsx` — `logReminderAction("VIEWED")` on mount, `logReminderAction("CLICKED")` on action click
- `src/components/admin/CampaignManager.tsx` — reminder settings toggle + time pickers in create form, reminder stat cards + per-campaign breakdown

## Success Criteria
- ✔ Feedback dan Testimonial Campaign memiliki reminder otomatis pada 12:00 Siang dan 21:00 Malam
- ✔ Reminder hanya muncul kepada pengguna yang masih memenuhi syarat dan belum berpartisipasi
- ✔ Sistem menghentikan reminder otomatis setelah pengguna menyelesaikan feedback/testimonial
- ✔ Session protection: maksimal 1 popup per sesi aplikasi
- ✔ Missed reminder handling: tidak menampilkan reminder yang terlewat
- ✔ Admin dapat mengatur jadwal reminder dan menonaktifkannya
- ✔ Reminder analytics: Sent, Viewed, Clicked per campaign

---

# v4.0 — Product Stabilization & Persistence Layer

## Dexie.js + StorageService

### Installed
- `dexie@4.4.4` — IndexedDB wrapper

### New Files
- `src/lib/db.ts` — Dexie database (`NEXAIDatabase` with `store` table)
- `src/lib/storageService.ts` — StorageService abstraction (dual-write localStorage + Dexie)

### Modified Files
- `src/context/AppContext.tsx` — All 38 localStorage calls → storageService; added `storageService.init()` on mount
- `src/components/AppWrapper.tsx` — `nexai_registered_users` via storageService
- `src/types/index.ts` — Added `BaseEntity`, `SyncStatus`

### Architecture
- **Dual-write**: Writes go to localStorage (sync) + Dexie/IndexedDB (async)
- **Init**: `storageService.init()` migrates all `nexai_*` keys → Dexie on first load
- **Cache**: In-memory Map for fast synchronous reads
- **Key principle**: Dexie tidak pernah diakses langsung dari UI — selalu via StorageService

---

## Docker Infrastructure

### New Files
- `Dockerfile` — Multi-stage Node.js 20 Alpine build
- `nginx.conf` — Reverse proxy with gzip, WebSocket support
- `docker-compose.yml` — `nextjs` + `nginx` services
- `.dockerignore` — node_modules, .git, .next, etc.
- `scripts/docker-helper.ps1` — PowerShell helper (build, start, stop, clean, rebuild)

### Modified Files
- `next.config.ts` — Added `output: "standalone"` for self-contained Docker build

---

## Build Status (v4.0)
- ✅ Build sukses (0 errors, only pre-existing warnings)
- ✅ Standalone output compatible with Dexie, next-pwa, all components

---

# v4.1 — Marketing Website & Landing Experience

## Overview
Membangun 6 landing pages yang menjelaskan NEXAI kepada pengunjung baru. Seluruh konten dikelola via Admin CMS.

## New Types (`src/types/index.ts`)
- `LandingHero`, `LandingFeature`, `LandingPhilosophy`, `LandingDeveloper`
- `LandingDownload`, `LandingContact`, `LandingFAQ`, `LandingSEO`
- `LandingTestimonialHighlight`, `LandingContent`

## Seed Data (`src/data/landing.ts`)
Full marketing content: hero, 14 features (5 categories), 5 philosophies, developer profile, 5 download guides, 6 FAQs, 3 testimonial highlights.

## New Components

### `src/components/landing/LandingNavbar.tsx`
Fixed navbar with links to all 6 pages, CTA Install & Masuk, mobile hamburger menu.

### `src/components/admin/CMSPage.tsx`
Admin CMS panel with 8 tabs: Hero, Features, Philosophy, Developer, Download, Contact, FAQ, Testimonials. CRUD for Features & FAQ. Editable fields for all sections.

## Landing Pages (6)
| Route | Content |
|-------|---------|
| `/landing` | Hero, 6 benefits, testimonials, trust section, final CTA |
| `/landing/features` | 14 features in 5 categories with benefits lists |
| `/landing/philosophy` | 5 principles with icons + detailed descriptions |
| `/landing/developer` | Founder profile, vision, story, roadmap |
| `/landing/download` | Auto-detect device, platform tabs, PWA install guides |
| `/landing/contact` | 5 contact channels, mock contact form |

## Modified Files
- `src/components/AppWrapper.tsx` — Added `/landing` to `isPublicRoute`
- `src/app/admin/page.tsx` — Added "Marketing" → "Landing Page CMS" sidebar tab
- `src/context/AppContext.tsx` — Added `landingContent` state + 12 CRUD functions
- `src/types/index.ts` — Added all landing content interfaces

## Design
- Dark mode first, premium SaaS
- Glassmorphism, violet/indigo gradients
- Mobile-first responsive
- Framer Motion scroll animations

## Routing Fix (After Initial Implementation)
- **`/`** → redirect ke `/landing` (bukan `/workspace` lagi)
- **"Masuk"** di LandingNavbar → `/login` (bukan `/`)
- **After login success** → `router.push("/workspace")` atau `"/admin"`
- **`/workspace`** hanya dapat diakses setelah login (dashboard PWA)
- Landing pages tetap public (`/landing`, `/landing/features`, dll)

## Routes
| Route | Auth | Type |
| `/landing` | No | Marketing Home |
| `/landing/features` | No | Features |
| `/landing/philosophy` | No | Philosophy |
| `/landing/developer` | No | Developer |
| `/landing/download` | No | Download |
| `/landing/contact` | No | Contact |
| `/admin?tab=cms` | Admin | CMS Management |

## Build Status (v4.1)

## Phase 14 — Deployment Validation

Local production validation passed for Docker build, MySQL migration/seed, Next.js health endpoints, and native Nginx proxy routes. The stack is not yet deployed to the target Ubuntu VPS; public go-live remains `DEPLOYMENT FAILED` until VPS, DNS/TLS, authentication, and full CRUD evidence is recorded. See `docs-backend/progress-log-backend-0014.md`.
- ✅ 53 pages (was 47, +6 new)
- ✅ 0 errors
- ✅ All content editable from Admin CMS
- ✅ Public access without login
