# NEXAI Frontend Architecture Documentation — Volume 1

> **Document Version:** v1.0  
> **Last Updated:** 23 Juni 2026  
> **Purpose:** Backend Developer Reference — Understand the Entire Frontend System Without Reading Source Code  
> **Target Audience:** Backend Engineers, Database Architects, API Developers, Infrastructure Engineers

---

## Table of Contents

1. [Product Overview](#section-1-product-overview)
2. [Current Product Scope](#section-2-current-product-scope)
3. [Frontend Architecture Overview](#section-3-frontend-architecture-overview)
4. [Routing Architecture](#section-4-routing-architecture)
5. [User Journey](#section-5-user-journey)
6. [Role Architecture](#section-6-role-architecture)
7. [Feature Breakdown](#section-7-feature-breakdown)
8. [Frontend Data Model](#section-8-frontend-data-model)
9. [Storage Architecture](#section-9-storage-architecture)
10. [Future Backend Requirements](#section-10-future-backend-requirements)
11. [Database Requirement Analysis](#section-11-database-requirement-analysis)
12. [AI Integration Analysis](#section-12-ai-integration-analysis)
13. [Subscription Architecture Analysis](#section-13-subscription-architecture-analysis)
14. [Security Architecture Analysis](#section-14-security-architecture-analysis)
15. [Landing Website Architecture](#section-15-landing-website-architecture)
16. [Deployment Architecture](#section-16-deployment-architecture)
17. [Technical Debt & Future Roadmap](#section-17-technical-debt--future-roadmap)

---

# Section 1: Product Overview

## What is NEXAI?

NEXAI is a **Progressive Web Application (PWA)** positioned as a **Personal Operating System (Personal OS)**. It is a client-side only, offline-capable application that consolidates personal finance tracking, task management, goal setting, travel planning, wishlist management, team collaboration, and AI-assisted productivity into a single, unified interface.

The application is built with **Next.js 15.5 (App Router)**, runs fully on the **client side** with no backend server, and stores all data in **IndexedDB** via **Dexie.js** with **localStorage** fallback. It is designed to be deployed via Docker with Nginx reverse proxy.

## Filosofi Produk

NEXAI dibangun dengan filosofi:

1. **Offline-First** — Semua data ada di perangkat pengguna. Tidak perlu koneksi internet untuk mengakses fitur inti.
2. **Privacy by Design** — Data tidak dikirim ke server kecuali diizinkan pengguna. AI hanya berjalan dengan consent eksplisit.
3. **Modular** — Setiap fitur adalah modul independen yang dapat diaktifkan/dinonaktifkan melalui feature flags.
4. **Progressive** — Dimulai sebagai website landing, kemudian menjadi PWA yang dapat diinstal, dengan potensi menjadi full-stack application.

## Mengapa Disebut Personal OS?

NEXAI disebut "Personal Operating System" karena menyediakan lingkungan terpadu untuk mengelola berbagai aspek kehidupan digital pengguna:

- **Finance Module** → OS untuk keuangan pribadi
- **Tasks & Projects** → OS untuk produktivitas
- **Goals** → OS untuk pencapaian hidup
- **Travel** → OS untuk perencanaan perjalanan
- **Teams** → OS untuk kolaborasi
- **AI Integration** → OS intelligence layer

## Masalah yang Ingin Diselesaikan

1. Data keuangan, tugas, goals, dan travel terpisah di banyak aplikasi berbeda
2. Aplikasi manajemen keuangan bersifat read-only (tidak bisa mencatat transaksi)
3. Aplikasi produktivitas tidak terintegrasi dengan kondisi finansial
4. AI terpisah dari konteks data pribadi pengguna
5. Aplikasi web membutuhkan koneksi internet terus-menerus
6. Biaya berlangganan banyak aplikasi terpisah lebih mahal daripada satu platform terpadu

## Target Pengguna

1. **User Individu** — Pekerja profesional, freelancer, mahasiswa yang ingin mengelola keuangan dan produktivitas
2. **Power Users** — Pengguna yang membutuhkan goal setting, travel planning, dan wishlist management
3. **Admin** — Developer/pemilik aplikasi yang mengelola konfigurasi sistem melalui Admin Console

## Value Proposition

| Aspek | Nilai |
|-------|-------|
| **Biaya** | Satu aplikasi untuk semua kebutuhan |
| **Privasi** | Data tetap di perangkat, tidak dikirim ke cloud |
| **Offline** | Bekerja tanpa koneksi internet |
| **AI** | Asisten AI yang paham konteks data pribadi |
| **Integrasi** | Finance, Tasks, Goals, Travel dalam satu ekosistem |
| **PWA** | Tidak perlu install dari App Store, update otomatis |

---

# Section 2: Current Product Scope

NEXAI saat ini memiliki **51 halaman route** yang terbagi dalam kategori berikut:

## Landing Website (6 Pages)
| Route | Purpose |
|-------|---------|
| `/landing` | Halaman utama marketing dengan hero, fitur, testimoni, CTA |
| `/landing/features` | Detail seluruh fitur NEXAI per kategori |
| `/landing/philosophy` | Filosofi produk: privasi, keamanan, enkripsi |
| `/landing/developer` | Profil developer, visi, roadmap |
| `/landing/download` | Panduan instalasi PWA untuk berbagai platform |
| `/landing/contact` | Halaman kontak dan form feedback |

## Auth Pages (4 Pages)
| Route | Purpose |
|-------|---------|
| `/login` | Placeholder halaman login |
| `/register` | Placeholder halaman registrasi |
| `/forgot-password` | Placeholder lupa password |
| `/unlock` | Placeholder unlock screen (implementasi ada di AppWrapper) |

## Main Application — Workspace
| Route | Purpose |
|-------|---------|
| `/workspace` | Dashboard utama setelah login. Menampilkan ringkasan tasks, wishlist, goals, finance, travel |

## Finance Module (12 Pages)
| Route | Purpose |
|-------|---------|
| `/finance` | Dashboard keuangan: net worth, income/expense, portfolio, goals, transaksi terbaru |
| `/pemasukan` | Manajemen pemasukan (income) |
| `/pengeluaran` | Manajemen pengeluaran (expense) dengan filter kategori |
| `/cash-fisik` | Manajemen uang tunai fisik (top up, tarik, transfer) |
| `/saldo-digital` | Manajemen saldo digital (DANA, GoPay, OVO, ShopeePay) |
| `/tabungan` | Manajemen tabungan (Seabank, Jago, Blu) |
| `/investasi` | Dashboard investasi (crypto, saham US, emas) |
| `/investasi/crypto` | Harga crypto real-time (Bitcoin, Ethereum, dll.) |
| `/investasi/saham-us` | Harga saham US real-time (Apple, dll.) |
| `/investasi/emas` | Harga emas (XAU) real-time |
| `/hutang-piutang` | Catatan hutang dan piutang |
| `/laporan` | Laporan keuangan dengan grafik dan ringkasan |
| `/statistik` | Statistik keuangan dengan berbagai metrik |
| `/billing` | Halaman billing/subscription plan |

## Social Module (3 Pages)
| Route | Purpose |
|-------|---------|
| `/kondangan` | Tracking undangan pernikahan dan amplop sosial |
| `/kenangan` | Catatan kenangan dan momen |
| `/harga-pertemanan` | Tracking harga/hadiah pertemanan |

## Productivity Module (5 Pages)
| Route | Purpose |
|-------|---------|
| `/tasks` | Manajemen tugas dengan board/list view, Pomodoro timer |
| `/goals` | Goal tracking dengan progress, milestones, AI roadmap |
| `/goals/share` | Halaman share goal secara publik |
| `/projects` | Manajemen project dengan progress bar |
| `/kalender` | Kalender aktivitas |

## Travel Module (2 Pages)
| Route | Purpose |
|-------|---------|
| `/travel` | Travel planner lengkap: budget, checklist, research, agenda, review, AI planner |
| `/travel/share` | Halaman share travel secara publik |

## Wishlist Module (1 Page)
| Route | Purpose |
|-------|---------|
| `/wishlist` | Wishlist dengan marketplace links, offline store, AI saving plan |

## Teams Module (2 Pages)
| Route | Purpose |
|-------|---------|
| `/teams` | Daftar team workspace |
| `/teams/[id]` | Detail team dengan members, projects, tasks |

## Collaboration & Sharing (1 Page)
| Route | Purpose |
|-------|---------|
| `/share/goal/[id]` | Halaman publik share goal (dynamic route) |

## Social Features (3 Pages)
| Route | Purpose |
|-------|---------|
| `/testimoni` | Submit testimonial pengguna |
| `/testimonials` | Lihat testimonial yang sudah dipublikasikan |
| `/campaigns` | Campaign engagement system |

## Settings & Profile (4 Pages)
| Route | Purpose |
|-------|---------|
| `/pengaturan` | Pengaturan umum, keamanan, privasi, feature flags, feedback survey |
| `/profile` | Profil pengguna: avatar, plan, statistik |
| `/notifications` | Notifikasi dengan filter kategori |
| `/trust` | Trust center: keamanan data, enkripsi, FAQ |

## Admin Console (1 Page)
| Route | Purpose |
|-------|---------|
| `/admin` | Admin console: 14 tab untuk mengelola sistem, API, users, konten landing, dll. |

## Others
| Route | Purpose |
|-------|---------|
| `/` | Redirect ke `/landing` |
| `/dev/design-system` | Design system showcase |
| `/ai` | Halaman AI assistant/advisor |
| `/activity` | Activity feed dan AI audit log |
| `/manifest.webmanifest` | PWA manifest (auto-generated) |

---

# Section 3: Frontend Architecture Overview

## Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│  React 19.1  │  Next.js 15.5 (App Router)  │  Tailwind v4  │
│  Framer Motion 12  │  Lucide React Icons  │  Recharts       │
├─────────────────────────────────────────────────────────────┤
│                    Business Logic Layer                      │
│  React Context (AppContext)  │  Custom Hooks  │  Utilities   │
│  Device Detector  │  Formatters  │  Analytics  │  DB Layer    │
├─────────────────────────────────────────────────────────────┤
│                    Storage Layer                             │
│  Dexie.js (IndexedDB)  │  localStorage  │  StorageService   │
│  In-Memory Cache  │  JSON Data Files  │                   │
├─────────────────────────────────────────────────────────────┤
│                    Build & Deploy Layer                      │
│  Turbopack  │  Docker  │  Nginx  │  PWA Service Worker     │
└─────────────────────────────────────────────────────────────┘
```

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `next` | 15.5.19 | Framework (App Router, SSR/SSG, PWA) |
| `react` / `react-dom` | 19.1.0 | UI Library |
| `@ducanh2912/next-pwa` | ^10.2.9 | PWA Service Worker (Workbox-based) |
| `dexie` | ^4.4.4 | IndexedDB wrapper untuk offline storage |
| `framer-motion` | ^12.40.0 | Animasi dan transisi |
| `lucide-react` | ^1.17.0 | Icon library |
| `recharts` | ^3.8.1 | Charting/diagram |
| `html-to-image` | ^1.11.13 | Screenshot/export (share card) |
| `tailwindcss` | ^4 | Utility-first CSS |
| `typescript` | ^5 | Type safety |

## Folder Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── admin/                    # Admin console (1 page, 14 tabs)
│   ├── finance/                  # Finance dashboard
│   ├── landing/                  # Marketing pages (6 sub-pages)
│   ├── tasks/                    # Task management
│   ├── goals/                    # Goal tracking
│   ├── travel/                   # Travel planner
│   ├── projects/                 # Project management
│   ├── wishlist/                 # Wishlist
│   ├── teams/                    # Teams workspace
│   ├── pengaturan/               # Settings
│   ├── hutang-piutang/           # Debt management
│   ├── investasi/                # Investment (crypto, stock, gold)
│   ├── ...                       # Other routes
│   ├── layout.tsx                # Root layout
│   ├── manifest.ts               # PWA manifest
│   └── global.css                # Global styles + Tailwind
│
├── components/                   # Shared components
│   ├── admin/                    # Admin-specific components
│   │   ├── CMSPage.tsx           # Landing page CMS editor
│   │   ├── CampaignManager.tsx   # Campaign management
│   │   ├── FeedbackCenter.tsx    # Feedback/survey admin
│   │   ├── TestimonialCenter.tsx # Testimonial moderation
│   │   └── AdminProfile.tsx      # Admin profile
│   ├── landing/                  # Landing page components
│   │   ├── InstallModal.tsx      # PWA install modal
│   │   └── LandingNavbar.tsx     # Landing page navbar
│   ├── AppWrapper.tsx            # App shell (auth, PIN, biometric)
│   ├── Navbar.tsx                # Main navigation sidebar
│   ├── TopNavbar.tsx             # Top navigation bar
│   ├── PWARegister.tsx           # PWA install + update prompt
│   ├── EngagementPopup.tsx       # Campaign engagement popup
│   └── CampaignBanner.tsx        # Campaign banner
│
├── context/                      # React Context
│   ├── AppContext.tsx             # Global state (~2442 lines)
│   └── ThemeContext.tsx           # Theme (light/dark)
│
├── types/                        # TypeScript type definitions
│   └── index.ts                  # ~80 exported types, ~742 lines
│
├── lib/                          # Utilities
│   ├── api/                      # API call wrappers
│   │   ├── crypto.ts             # CoinGecko API
│   │   ├── stock.ts              # Finnhub API
│   │   ├── gold.ts               # Metals API
│   │   └── exchange-rate.ts      # ExchangeRate API
│   ├── db.ts                     # Dexie database setup
│   ├── storageService.ts         # localStorage + IndexedDB service
│   ├── deviceDetector.ts         # Device/platform detection
│   └── formatter.ts              # Currency/date formatters
│
├── data/                         # Static/mock data
│   ├── tasks.json                # Initial tasks
│   ├── projects.json             # Initial projects
│   ├── wishlist.json             # Initial wishlist items
│   ├── activities.json           # Initial activity logs
│   └── landing.ts                # Initial landing page content
│
└── styles/                       # Design tokens
    ├── theme-dark.css
    ├── theme-light.css
    ├── components.css
    └── tokens.css
```

## Component Structure

### Component Hierarchy

```
RootLayout (server)
└── ThemeProvider (client)
    └── AppProvider (client — global state)
        └── ErrorTelemetry
            └── AppWrapper (client — auth, routing logic)
                ├── Onboarding Flow (step-based)
                ├── Login / Register / Forgot Password
                ├── PIN Setup
                ├── Biometric Setup
                ├── Main Application Shell
                │   ├── Navbar (left sidebar)
                │   ├── TopNavbar (top bar)
                │   ├── PWARegister (install banner)
                │   ├── EngagementPopup (campaigns)
                │   └── CampaignBanner
                └── Page Content (from App Router)
```

### Component Pattern

Semua halaman fitur mengikuti pola yang sama:

1. **Client Component** — Semua halaman menggunakan `"use client"` directive
2. **Context Access** — Menggunakan `useApp()` hook untuk membaca state dan memanggil fungsi
3. **Local State** — State UI lokal (modal, form, filter) menggunakan `useState`
4. **Framer Motion** — Animasi menggunakan `motion.div`, `AnimatePresence` untuk modal
5. **Glassmorphism** — Kartu menggunakan glass effect (`bg-white/50 dark:bg-zinc-900/50 border`)
6. **Modal Pattern** — Modal center overlay dengan backdrop blur, menggunakan `AnimatePresence`

## State Management

```
┌──────────────────────────────────────────────┐
│                AppContext                      │
│  (createContext + useContext + useState)       │
│                                                │
│  Core State:                                    │
│  ┌──────────────┐  ┌────────────┐              │
│  │ accounts      │  │ tasks      │              │
│  │ transactions  │  │ projects   │              │
│  │ goals         │  │ wishlist   │              │
│  │ holdings      │  │ activities │              │
│  │ trips         │  │ debts      │              │
│  │ weddingEvents │  │            │              │
│  └──────────────┘  └────────────┘              │
│                                                │
│  Auth State:                                    │
│  isLoggedIn, isUnlocked, currentUser            │
│                                                │
│  Admin State:                                   │
│  adminUsers, productConfig, moduleFlags, ...    │
│                                                │
│  v3.x States:                                   │
│  campaigns, testimonials, surveys, landing, ... │
└────────────────────────────────────────────────┘
          ▲                    │
          │     useApp()       │ useState setters
          │     hook           ▼
    ┌────────────┐    ┌──────────────────┐
    │ Page.tsx   │    │  StorageService   │
    │ Components │    │  (IndexedDB +     │
    │            │    │   localStorage)   │
    └────────────┘    └──────────────────┘
```

### State Pattern Detail

```typescript
// Semua state didefinisikan sebagai useState di AppProvider
const [state, setState] = useState<Type[]>(initialData)

// Fungsi CRUD didefinisikan inline
const addItem = (item: Type) => {
  setState((prev) => [item, ...prev])  // prepend untuk data baru
}

const updateItem = (id: string, updates: Partial<Type>) => {
  setState((prev) =>
    prev.map((i) => (i.id === id ? { ...i, ...updates } : i))
  )
}

const deleteItem = (id: string) => {
  setState((prev) => prev.filter((i) => i.id !== id))
}
```

### Theme Context

`ThemeContext` menyediakan state `theme` (`"light"` | `"dark"`) dan fungsi `toggleTheme()`. Tema disimpan di `localStorage` key `theme` dan diaplikasikan ke `<html>` element via class `dark`.

## Storage Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                    StorageService Singleton                   │
│                                                              │
│  getItem(key): string | null     setItem(key, value): void   │
│  removeItem(key): void           clear(): void               │
│                                                              │
│  Internal:                                                   │
│  ┌──────────────────────┐                                    │
│  │ In-Memory Map Cache  │  ← Fast reads, no async           │
│  ├──────────────────────┤                                    │
│  │ localStorage         │  ← Fallback read, dual-write      │
│  ├──────────────────────┤                                    │
│  │ IndexedDB (Dexie)    │  ← Primary persistence, migration │
│  └──────────────────────┘                                    │
│                                                              │
│  Init Process:                                               │
│  1. Scan localStorage for keys with prefix "nexai_"          │
│  2. Migrate to IndexedDB if not already there                │
│  3. Load all IndexedDB entries into memory cache             │
│  4. All reads from cache, writes to both storage + cache     │
└─────────────────────────────────────────────────────────────┘
```

## Persistence Strategy

| Data Category | Storage | Persistence | Key Pattern |
|--------------|---------|-------------|-------------|
| Core user data (tasks, goals, accounts, etc.) | useState only | **None** (reset on reload) | N/A |
| Admin data (config, users, campaigns) | localStorage + IndexedDB | **Persistent** via `useEffect` watchers | `nexai_<name>` |
| Theme preference | localStorage | Persistent | `theme` |
| AI feedback logs | localStorage + IndexedDB | Persistent via watcher | `nexai_ai_feedback_logs` |
| Landing CMS content | localStorage + IndexedDB | Persistent via watcher | `nexai_landing_content` |
| PWA Service Worker | Browser cache (Workbox) | Auto-managed | N/A |

> **Critical Note:** Core user data (tasks, goals, accounts, transactions, trips, wishlist, etc.) saat ini **TIDAK dipersist**. Data di-reset ke initial mock data setiap kali halaman di-reload. Ini adalah assumption yang harus diperbaiki di backend.

## Dexie Integration

Dexie digunakan hanya untuk menyimpan data admin yang dipersist. Database setup:

```typescript
// src/lib/db.ts
import Dexie, { type EntityTable } from "dexie"

interface StorageEntry {
  key: string
  value: string
  updatedAt: string
}

const db = new Dexie("NexaiDB") as Dexie & {
  store: EntityTable<StorageEntry, "key">
}

db.version(1).stores({
  store: "&key, updatedAt"
})

export { db }
```

Database hanya memiliki satu tabel `store` dengan struktur key-value sederhana untuk menyimpan data yang diprefiks `nexai_`.

## Repository Pattern

Tidak ada repository pattern yang formal. Semua akses data dilakukan langsung melalui:

1. **AppContext** — Membaca state dan memanggil fungsi mutasi
2. **storageService** — Untuk persist/load data admin dari localStorage/IndexedDB
3. **API Library (`src/lib/api/`)** — Untuk request HTTP ke API eksternal (CoinGecko, Finnhub, dll.)

## UI Layer

### Design Tokens

Terdapat file CSS terpisah untuk theming:

- `src/styles/tokens.css` — CSS custom properties dasar
- `src/styles/theme-dark.css` — Dark theme overrides
- `src/styles/theme-light.css` — Light theme overrides
- `src/styles/components.css` — Utility component classes

### CSS Architecture

```css
/* Global CSS Variables */
:root {
  --background: #ffffff;
  --foreground: #09090b;
  --primary: #818cf8;
  --primary-hover: #a5b4fc;
  --surface-elevated: #fafafa;
  --border: #e4e4e7;
  --radius-2xl: 16px;
  --transition-fast: 0.2s ease;
}

.dark {
  --background: #09090b;
  --foreground: #fafafa;
  --primary: #818cf8;
  --surface-elevated: #18181b;
  --border: #27272a;
}
```

### Glassmorphism Pattern

Kartu di seluruh aplikasi menggunakan pola:

```tsx
<div className="rounded-2xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800">
```

### Button Classes (Custom Utility)

- `nx-btn-primary` — Navy gradient primary button (#2B2F6B → #1A1F4D → #0D1233)
- `nx-btn-primary-glow` — Glow/shadow effect untuk primary button
- `nx-btn-primary-solid` — Solid navy button (#1A1F4D)

---

# Section 4: Routing Architecture

## Complete Route Table

| # | Route | Type | Purpose | Role Access | Data Used |
|---|-------|------|---------|-------------|-----------|
| 1 | `/` | Redirect | Redirect ke `/landing` | All | None |
| 2 | `/landing` | Static | Marketing homepage | Guest | `landingContent` |
| 3 | `/landing/features` | Static | Feature showcase | Guest | `landingContent.features` |
| 4 | `/landing/philosophy` | Static | Product philosophy | Guest | `landingContent.philosophies` |
| 5 | `/landing/developer` | Static | Developer profile | Guest | `landingContent.developer` |
| 6 | `/landing/download` | Static | PWA install guide | Guest | `landingContent.download` |
| 7 | `/landing/contact` | Static | Contact page | Guest | `landingContent.contact` |
| 8 | `/login` | Placeholder | Login page | Guest | None |
| 9 | `/register` | Placeholder | Register page | Guest | None |
| 10 | `/forgot-password` | Placeholder | Forgot password | Guest | None |
| 11 | `/unlock` | Placeholder | Lock screen | User | None |
| 12 | `/workspace` | Dashboard | Main dashboard | User | `tasks`, `goals`, `accounts`, `trips`, `wishlist` |
| 13 | `/finance` | Dashboard | Finance overview | User | `accounts`, `transactions`, `goals`, `holdings` |
| 14 | `/pemasukan` | CRUD | Income management | User | `accounts`, `transactions` |
| 15 | `/pengeluaran` | CRUD | Expense management | User | `accounts`, `transactions` |
| 16 | `/cash-fisik` | CRUD | Physical cash mgmt | User | `accounts`, `transactions` |
| 17 | `/saldo-digital` | CRUD | Digital balance mgmt | User | `accounts`, `transactions` |
| 18 | `/tabungan` | CRUD | Savings mgmt | User | `accounts`, `transactions` |
| 19 | `/investasi` | Dashboard | Investment overview | User | `accounts`, `holdings` |
| 20 | `/investasi/crypto` | Live Data | Crypto prices | User | API: CoinGecko |
| 21 | `/investasi/saham-us` | Live Data | US stock prices | User | API: Finnhub |
| 22 | `/investasi/emas` | Live Data | Gold prices | User | API: Metals |
| 23 | `/hutang-piutang` | CRUD | Debt management | User | `debts` (context) |
| 24 | `/laporan` | Dashboard | Financial reports | User | `transactions`, `accounts` |
| 25 | `/statistik` | Dashboard | Financial statistics | User | `transactions`, `accounts` |
| 26 | `/billing` | Dashboard | Subscription plans | User | `subscriptionPlans` |
| 27 | `/tasks` | CRUD | Task management | User | `tasks` |
| 28 | `/goals` | CRUD | Goal tracking | User | `goals`, `trips`, `wishlist` |
| 29 | `/goals/share` | Static | Shared goal view | Public | Goal data (rendered) |
| 30 | `/projects` | CRUD | Project management | User | `projects`, `tasks` |
| 31 | `/kalender` | Dashboard | Calendar view | User | Computed from modules |
| 32 | `/travel` | CRUD | Travel planning | User | `trips`, `accounts` |
| 33 | `/travel/share` | Static | Shared trip view | Public | Trip data (rendered) |
| 34 | `/wishlist` | CRUD | Wishlist | User | `wishlist` |
| 35 | `/teams` | CRUD | Teams listing | User | `teams` |
| 36 | `/teams/[id]` | CRUD | Team detail | User | `teams`, dynamic param |
| 37 | `/share/goal/[id]` | Static | Public goal share | Public | Goal data |
| 38 | `/activity` | Dashboard | Activity feed | User | `activities`, `aiAccessHistory` |
| 39 | `/profile` | Dashboard | User profile | User | `currentUser`, computed stats |
| 40 | `/pengaturan` | Settings | User settings | User | Multiple context states |
| 41 | `/notifications` | Dashboard | Notifications | User | Local state (mock) |
| 42 | `/trust` | Static | Trust center | All | None (static content) |
| 43 | `/kondangan` | CRUD | Wedding events | User | `weddingEvents` |
| 44 | `/kenangan` | Dashboard | Memories | User | Static/mock |
| 45 | `/harga-pertemanan` | Dashboard | Friend prices | User | Static/mock |
| 46 | `/testimoni` | CRUD | Submit testimonial | User | Testimonials context |
| 47 | `/testimonials` | Dashboard | View testimonials | All | Testimonials context |
| 48 | `/campaigns` | Dashboard | Campaigns | User | Campaigns context |
| 49 | `/admin` | Dashboard | Admin console | Admin | All admin states |
| 50 | `/ai` | Dashboard | AI assistant | User | AI context |
| 51 | `/dev/design-system` | Static | Design system | Dev | Local |

## Route Types

| Type | Description | Examples |
|------|-------------|---------|
| **Redirect** | Server-side redirect | `/` → `/landing` |
| **Placeholder** | Belum diimplementasi, tampilkan loading | `/login`, `/register` |
| **Static** | Konten statis atau dari context (read-only) | `/landing/*`, `/trust` |
| **Dashboard** | Read-only overview dengan data dari context | `/workspace`, `/finance` |
| **CRUD** | Create, Read, Update, Delete operations | `/tasks`, `/goals`, `/travel` |
| **Settings** | Konfigurasi pengguna | `/pengaturan` |
| **Live Data** | Data real-time dari API eksternal | `/investasi/crypto` |

## Route Guards

### Client-Side Guards (di AppWrapper)

```
AppWrapper Routing Logic:

┌──────────┐    ┌──────────┐    ┌──────────┐
│ Onboard  │ →  │   Auth   │ →  │   PIN    │
│ (step 1) │    │ (step 2) │    │ (step 3) │
└──────────┘    └──────────┘    └──────────┘
                                    │
                                    ▼
                              ┌──────────┐    ┌─────────────────────┐
                              │ Biometric │ →  │  Full Application   │
                              │ (step 4)  │    │  (isLoggedIn &&     │
                              └──────────┘    │   isUnlocked)        │
                                              └─────────────────────┘
                                                    │
                                              If !isUnlocked:
                                                    │
                                                    ▼
                                              ┌──────────────┐
                                              │ Lock Screen   │
                                              │ (PIN/Biometric)│
                                              └──────────────┘
```

### Admin Route Guard

```
Request /admin
    │
    ▼
currentUser.username === "admin"?
    │
    ├── YES → Render full Admin Console (14 tabs)
    │
    └── NO  → Render "Akses Ditolak" screen
               └── Button → redirect /workspace
```

**Filter rute berdasarkan role:**

- **Public routes:** `/landing/*`, `/login`, `/register`, `/forgot-password`, `/trust`, `/testimonials`, `/share/goal/[id]`, `/goals/share`, `/travel/share`
- **User routes:** Semua rute aplikasi kecuali admin, dengan syarat `isLoggedIn && isUnlocked`
- **Admin routes:** `/admin` — hanya jika `currentUser.username === "admin"`

---

# Section 5: User Journey

## Complete User Flow

```mermaid
flowchart TD
    A[New Visitor] --> B{Has Account?}
    B -->|No| C[Landing Page]
    B -->|Yes| D[Login]
    
    C --> E[Explore Features]
    C --> F[View Philosophy]
    C --> G[Read Developer Story]
    C --> H[Download/Install PWA]
    C --> I[Contact]
    
    E --> J{Ready to Start?}
    J -->|Yes| D
    J -->|No| C
    
    D --> K{First Time?}
    K -->|Yes| L[Onboarding Carousel]
    K -->|No| M[Login Form]
    
    L --> N[Create Account / Login]
    M --> N
    
    N --> O[Set PIN]
    O --> P[Setup Biometric]
    P --> Q{Admin?}
    
    Q -->|Yes| R[Redirect to /admin]
    Q -->|No| S[Redirect to /workspace]
    
    S --> T[Explore Dashboard]
    T --> U{Use Modules}
    
    U --> V[Finance Module]
    U --> W[Tasks Module]
    U --> X[Goals Module]
    U --> Y[Travel Module]
    U --> Z[Wishlist Module]
    U --> AA[Teams Module]
    U --> AB[Settings]
    
    V --> AC{Lock Screen?}
    W --> AC
    X --> AC
    Y --> AC
    Z --> AC
    AA --> AC
    AB --> AC
    
    AC -->|Inactive > 5min| AD[Lock Screen]
    AC -->|Active| T
    
    AD --> AE[Enter PIN / Biometric]
    AE --> T
    
    R --> AF[Admin Console]
    AF --> AG[Manage Users]
    AF --> AH[Configure APIs]
    AF --> AI[Manage Content]
    AF --> AJ[View Analytics]
    AF --> AK[Moderate Content]
    
    AG --> T
    AH --> T
    AI --> T
    AJ --> T
    AK --> T
```

## User Journey Detail

### Phase 1: Discovery (Guest)

1. **Visitor arrives** di `/` → redirect ke `/landing`
2. **Melihat hero section** dengan headline, subheadline, 2 CTA buttons
3. **Scroll ke features** — 6 kartu fitur dengan icon, judul, deskripsi
4. **Scroll ke testimonials** — Highlight testimonial dari pengguna
5. **Scroll ke philosophy** — Call-to-action untuk mempelajari filosofi
6. **Click CTA** → `/landing/download` atau `/landing/features`

### Phase 2: Install & Onboard

1. **Download page** mendeteksi device (Android/iOS/Desktop)
2. **Menampilkan modal instalasi PWA** dengan 3 mode:
   - **Install mode** (supported browser) → sebelum install prompt
   - **iOS wizard** (Safari) → panduan step-by-step
   - **Guide mode** (unsupported) → instruksi manual
3. **Install PWA** → aplikasi terinstal di home screen

### Phase 3: Registration

1. **Onboarding carousel** — 3-4 slide menjelaskan fitur utama
2. **Auth form** — Login / Register / Forgot Password (saat ini placeholder, simulated)
3. **Set PIN** — 6 digit PIN untuk lock screen
4. **Biometric setup** — Simulasi Face ID / Touch ID (WebAuthn simulation)

### Phase 4: Workspace (Logged In)

1. **Dashboard** melihat ringkasan:
   - Tasks aktif (top 5)
   - Wishlist pending (top 3)
   - Activity feed (last 5)
   - Net worth, income/expense
   - Social expenses (wedding)
   - Goals progress (top 3)
   - Upcoming travel (top 2)
2. **Navigasi ke modul** melalui sidebar kiri
3. **Setiap modul** menyediakan CRUD lengkap
4. **AI Assistance** tersedia di tasks, goals, travel, wishlist

### Phase 5: Session Management

1. **Lock screen** muncul setelah 5 menit tidak aktif
2. **Unlock** dengan PIN 6 digit atau biometric simulated
3. **Logout** dari dropdown profile di top navbar

---

# Section 6: Role Architecture

## Current Role System

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│    Guest     │    │    User      │    │    Admin     │
│              │    │              │    │              │
│ • Belum      │    │ • Sudah      │    │ • Username   │
│   login      │    │   login      │    │   = "admin"  │
│ • Hanya      │    │ • Sudah      │    │ • Akses ke   │
│   landing    │    │   unlock     │    │   /admin     │
│   pages      │    │ • Akses ke   │    │ • Manage     │
│              │    │   semua      │    │   system     │
│              │    │   modul      │    │ • Edit       │
│              │    │              │    │   landing    │
│              │    │              │    │ • API config │
└──────────────┘    └──────────────┘    └──────────────┘
```

## Role Determination

Saat ini, role ditentukan oleh **username comparison** sederhana:

```typescript
const isAdmin = currentUser.username === "admin"
```

Tidak ada RBAC formal. Tidak ada tabel roles/permissions.

## Access by Role

### Guest (Not Logged In)
- **Can access:** All `/landing/*` routes, `/trust`, `/testimonials`
- **Cannot access:** Semua route lain (ditangani oleh AppWrapper yang menampilkan auth flow)
- **Limitations:** Data landing content dari context (default values)

### User (Logged In)
- **Can access:** Semua route aplikasi kecuali `/admin`
- **Conditions:** `isLoggedIn === true && isUnlocked === true`
- **Data access:** Semua data dari context (milik user simulated)
- **AI access:** Dibatasi oleh `aiConsents` setting dan daily quota

### Admin (Username = "admin")
- **Can access:** Semua route termasuk `/admin`
- **Admin capabilities:**
  - Manage subscription users (CRUD)
  - Configure AI API keys (Gemini, Deepseek, Grok)
  - Configure Financial API keys (CoinGecko, Finnhub, ExchangeRate, Metals)
  - Manage feature flags
  - Manage AI prompts registry
  - Manage landing page content (CMS)
  - Manage feedback surveys & campaigns
  - Moderate testimonials
  - View audit logs
  - Manage coupons
  - Test API connections

## Future RBAC Requirements

Sistem backend harus mengimplementasikan:

1. **Role table** — Admin, User roles
2. **Permission table** — Granular permissions per module/action
3. **JWT-based auth** — Token dengan role claims
4. **Route protection middleware** — Backend-side route guard
5. **API key permissions** — Per-endpoint access control
6. **Admin scoping** — Super admin vs. limited admin
7. **Subscription-based feature access** — Free vs. Pro features

---

# Section 7: Feature Breakdown

## 7.1 Tasks

### Purpose
Task management dengan board view dan list view, mendukung drag-and-drop status perubahan, Pomodoro timer untuk fokus.

### Current Implementation (Client-side only)
- **Data Source:** `AppContext.tasks` (initial dari `@/data/tasks.json`)
- **CRUD:** `addTask`, `updateTask`, `updateTaskStatus`, `deleteTask`, `duplicateTask`, `convertTaskToProject`
- **UI:** Board view (kolom per status) + List view (tabel)
- **Statuses:** `Backlog → Todo → In Progress → Review → Done`
- **Priorities:** `HIGH`, `MEDIUM`, `LOW` (color-coded)
- **Pomodoro:** Timer 25:00 focus / 5:00 break dengan session tracking
- **AI Integration:** Task breakdown via AI
- **Sharing:** Export task sebagai image card via html-to-image

### Workflow
```
1. User opens /tasks
2. Sees board/list view toggle
3. Can click "Tambah Tugas" → modal with title, description, priority, status, due date, labels, project
4. Task appears in the appropriate column
5. User can drag task to different status column
6. User can click task → edit modal (update title, description, status)
7. User can complete task → status "Done"
8. AI: "Breakdown dengan AI" → generates subtasks from description
```

### CRUD Details

| Operation | Context Method | Parameters | Notes |
|-----------|---------------|------------|-------|
| Create | `addTask(task)` | `Task` object | Prepends to array |
| Read | `tasks` (state) | None | Filtered/sorted in component |
| Update | `updateTask(id, partial)` | `string`, `Partial<Task>` | Updates specific fields |
| Status | `updateTaskStatus(id, status)` | `string`, `Task["status"]` | Direct status set |
| Delete | `deleteTask(id)` | `string` | Filtered out |
| Duplicate | `duplicateTask(id)` | `string` | Clone with new ID |
| Convert | `convertTaskToProject(id)` | `string` | Creates project from task |

### Future Backend Requirements
- `POST /api/tasks` — Create task
- `GET /api/tasks` — List tasks (filter by user, status, project)
- `GET /api/tasks/:id` — Get task detail
- `PUT /api/tasks/:id` — Update task
- `DELETE /api/tasks/:id` — Delete task
- `POST /api/tasks/:id/duplicate` — Duplicate task
- `POST /api/tasks/:id/convert-to-project` — Convert to project
- `POST /api/tasks/:id/ai-breakdown` — AI breakdown generation

### Future Database Tables
- `tasks` — id, user_id, title, description, priority, status, due_date, project_id, created_at, updated_at
- `task_labels` — id, task_id, label

---

## 7.2 Projects

### Purpose
Project management dengan progress tracking, task linking, dan AI milestone generation.

### Current Implementation
- **Data Source:** `AppContext.projects` (initial dari `@/data/projects.json`)
- **CRUD:** `addProject`, `updateProjectProgress`
- **Statuses:** `PLANNING → ACTIVE → COMPLETED` (+ ON_HOLD)
- **AI Integration:** Generate 3 milestone tasks from project title

### Workflow
```
1. User opens /projects
2. Sees project cards with progress bars
3. Click "Tambah Project" → modal: title, description, status, color
4. Project appears with 0% progress
5. Click project → expand: see linked tasks
6. Edit progress slider
7. AI: "Buat Milestone AI" → generates 3 milestone tasks
```

### Future Backend Requirements
- `POST /api/projects` — Create project
- `GET /api/projects` — List projects
- `GET /api/projects/:id` — Project detail with tasks
- `PUT /api/projects/:id` — Update project
- `PATCH /api/projects/:id/progress` — Update progress
- `POST /api/projects/:id/ai-milestones` — AI milestone generation

### Future Database Tables
- `projects` — id, user_id, title, description, progress, status, color, created_at, updated_at

---

## 7.3 Goals

### Purpose
Goal tracking dengan milestones, progress bar, AI roadmap generation, dan sinkronisasi dengan akun/trip/wishlist.

### Current Implementation
- **Data Source:** `AppContext.goals` (initial mock data: 8 goals)
- **CRUD:** `addGoal`, `addGoalProgress`, `addGoalMilestone`, `toggleGoalMilestone`, `updateGoal`
- **Categories:** `FINANCIAL`, `CAREER`, `EDUCATION`, `PROJECT`, `LIFE`
- **Sync Types:** Can sync with `ACCOUNT`, `TRIP`, or `WISHLIST`
- **AI Integration:** Generate roadmap milestones + revision capability

### Workflow
```
1. User opens /goals
2. Sees goal cards sorted by category tabs
3. Click goal → expand with milestones, progress slider
4. Click "Tambah Tujuan" → modal: name, target amount, deadline, icon, color, category
5. Add progress inline via + button
6. AI: "Buat Roadmap AI" → generates milestone checklist
7. Goal synced with account: setiap top up ke goal, otomatis kurangi dari akun
```

### Future Backend Requirements
- `POST /api/goals` — Create goal
- `GET /api/goals` — List goals (filter by category, user)
- `GET /api/goals/:id` — Goal detail with milestones
- `PUT /api/goals/:id` — Update goal
- `PATCH /api/goals/:id/progress` — Add progress
- `POST /api/goals/:id/milestones` — Add milestone
- `PATCH /api/goals/:id/milestones/:mid` — Toggle milestone
- `POST /api/goals/:id/ai-roadmap` — AI roadmap generation

### Future Database Tables
- `goals` — id, user_id, name, target_amount, current_amount, deadline, icon, color, category, notes, sync_type, sync_id, image_url, created_at, updated_at
- `goal_milestones` — id, goal_id, title, completed, created_at

---

## 7.4 Travel

### Purpose
Full-featured travel planner dengan budget management, packing checklist, price research, daily itinerary, post-trip review, dan AI planning.

### Current Implementation
- **Data Source:** `AppContext.trips` (initial mock: 3 trips)
- **CRUD:** `addTrip`, `addTripExpense`, `addTripSaving`, `setTripStatus`, `updateTrip`
- **Statuses:** `Planning → Saving → Ready → Active → Completed → Archived`
- **Sub-features:** checklist, research, budget breakdown, agenda, review, knowledge base
- **AI Integration:** Generate checklist, budget allocation, itinerary, recommendations, evaluation

### Workflow
```
1. User opens /travel
2. Sidebar tabs: Berjalan (Active), Terdekat (Saving/Ready), Rencana (Planning), Riwayat (Completed/Archived)
3. Click trip → detail view with tabs:
   a. Overview: budget summary, progress, quick stats
   b. Checklist: packing list with categories (Pending/Done)
   c. Research: price comparison per vendor
   d. Budget: breakdown chart (transport, accommodation, food, etc.)
   e. Agenda: daily itinerary with time slots
   f. Review: post-trip summary (completed trips only)
   g. Knowledge: saved tips/recommendations
4. AI: Generate packing list, budget allocation, itinerary, recommendations, evaluation
5. Savings: Add saving from account → increase trip savings
6. Expense: Record expense → deduct from savings + create transaction
```

### Future Backend Requirements
- `POST /api/trips` — Create trip
- `GET /api/trips` — List trips (filter by user, status)
- `GET /api/trips/:id` — Trip detail with all sub-features
- `PUT /api/trips/:id` — Update trip
- `PATCH /api/trips/:id/status` — Update trip status
- `POST /api/trips/:id/expenses` — Add expense (also creates transaction)
- `POST /api/trips/:id/savings` — Add saving from account
- `POST /api/trips/:id/ai/checklist` — AI generate checklist
- `POST /api/trips/:id/ai/budget` — AI allocate budget
- `POST /api/trips/:id/ai/itinerary` — AI generate itinerary
- `POST /api/trips/:id/ai/recommendations` — AI recommendations
- `POST /api/trips/:id/ai/evaluation` — AI evaluate trip

### Future Database Tables
- `trips` — id, user_id, name, budget, spent, savings, status, start_date, end_date, destination, goal_id, created_at, updated_at
- `trip_checklist_items` — id, trip_id, name, category, estimated_cost, status, notes
- `trip_research_items` — id, trip_id, category, vendor, price, research_date, url, notes
- `trip_budget_breakdown` — id, trip_id, transport, accommodation, food, tourism, shopping, emergency_fund, other
- `trip_agenda_items` — id, trip_id, day, start_time, end_time, activity, location, notes
- `trip_reviews` — id, trip_id, summary, cost_efficiency, biggest_category, notes, lessons_learned
- `trip_knowledge_items` — id, trip_id, category, title, rating, notes

---

## 7.5 Wishlist

### Purpose
Shopping wishlist dengan marketplace price tracking, offline store info, dan AI saving plan.

### Current Implementation
- **Data Source:** `AppContext.wishlist` (initial dari `@/data/wishlist.json`)
- **CRUD:** `addWishlist`, `toggleWishlistPurchased`, `deleteWishlist`
- **Filters:** Category filter, Pending/Purchased filter
- **AI Integration:** Generate weekly saving plan to reach target price

### Workflow
```
1. User opens /wishlist
2. Sees items with current price vs estimated price (discount highlight)
3. Filters: by category, by status (ALL/PENDING/PURCHASED)
4. Click "Tambah" → modal: name, category, estimated price, current price, marketplace links, offline store
5. Click "Beli" → toggle isPurchased
6. AI: "Rencana Nabung" → calculates weekly saving amount and duration
```

### Future Backend Requirements
- `POST /api/wishlist` — Create item
- `GET /api/wishlist` — List items (filter by user, category, purchased)
- `PUT /api/wishlist/:id` — Update item
- `PATCH /api/wishlist/:id/purchased` — Toggle purchased
- `DELETE /api/wishlist/:id` — Delete item
- `POST /api/wishlist/:id/ai-saving-plan` — AI saving plan

### Future Database Tables
- `wishlist_items` — id, user_id, name, category, estimated_price, current_price, notes, is_purchased, created_at, updated_at
- `wishlist_marketplace_links` — id, item_id, name, url
- `wishlist_offline_stores` — id, item_id, name, location, contact, notes

---

## 7.6 Finance

### Purpose
Personal finance management: multiple account types, transaction tracking, investment portfolio, financial goals.

### Current Implementation
- **Data Source:** `AppContext.accounts`, `transactions`, `holdings`
- **Account Types:** PHYSICAL_CASH, DIGITAL_BALANCE, DIGITAL_SAVINGS, CRYPTO, US_STOCK
- **Transaction Types:** INCOME, EXPENSE, TRANSFER
- **CRUD (via sub-pages):**
  - `addTransaction` — Create transaction
  - `updateAccountBalance` — Update account balance
  - `addAccount` — Create account
  - `removeAccount` — Delete account
  - `addHolding` — Add investment holding
- **Sub-pages:** `/pemasukan`, `/pengeluaran`, `/cash-fisik`, `/saldo-digital`, `/tabungan`, `/investasi/*`, `/hutang-piutang`, `/laporan`, `/statistik`

### Finance Dashboard (`/finance`)
Menampilkan:
- Net worth (total all accounts)
- Per account type summary (cash fisik, saldo digital, tabungan, investasi)
- Monthly income vs expense with % change
- Portfolio summary (total investasi, P/L)
- Top 3 financial goals with progress bars
- Recent 5 transactions
- All accounts overview grid

### Workflow (Example: Pengeluaran)
```
1. User opens /pengeluaran
2. Sees summary cards (total tahun ini, bulan ini, rata-rata, jumlah transaksi)
3. Category filter pills (Makanan, Transportasi, Belanja, dll. — 14 categories)
4. Click "Tambah Pengeluaran" → modal: title, amount, category, date, account, notes
5. Transaction added to context + account balance decreased
6. Optional: "Scan Struk" → upload receipt image, simulated OCR
```

### Future Backend Requirements
- `POST /api/accounts` — Create account
- `GET /api/accounts` — List user accounts
- `PUT /api/accounts/:id` — Update account
- `DELETE /api/accounts/:id` — Delete account
- `PATCH /api/accounts/:id/balance` — Update balance
- `POST /api/transactions` — Create transaction
- `GET /api/transactions` — List transactions (filter by account, type, date range, category)
- `GET /api/transactions/:id` — Transaction detail
- `PUT /api/transactions/:id` — Update transaction
- `DELETE /api/transactions/:id` — Delete transaction
- `GET /api/finance/summary` — Dashboard summary data
- `GET /api/finance/reports` — Financial reports

### Future Database Tables
- `accounts` — id, user_id, name, type, balance, institution, color, icon, created_at
- `transactions` — id, user_id, account_id, category, title, amount, type, date, notes, created_at
- `holdings` — id, user_id, symbol, name, asset_type, quantity, avg_buy_price, current_price, created_at
- `debts` — id, user_id, type, name, amount, remaining_amount, description, date, due_date, paid_date, status, notes

---

## 7.7 Feedback System

### Purpose
Collect user feedback through surveys, roadmap voting, and AI feedback learning.

### Current Components
- **Survey Campaigns:** Admin creates surveys with multiple question types
- **Survey Submissions:** Users submit answers
- **Roadmap Features:** Users vote on proposed features
- **AI Feedback:** Every AI interaction logs prompt and revision for learning

### Question Types
- `rating` — 1-5 star rating
- `single_choice` — Pick one option
- `multiple_choice` — Pick multiple options
- `text` — Short text input
- `textarea` — Long text input
- `yes_no` — Yes/No toggle

### Future Backend Requirements
- `POST /api/surveys` — CRUD for survey campaigns
- `POST /api/surveys/:id/submit` — Submit survey response
- `GET /api/surveys` — List active surveys for user
- `POST /api/roadmap/vote` — Vote on roadmap feature
- `POST /api/ai-feedback` — Log AI feedback
- `GET /api/ai-feedback` — Export feedback dataset (admin)

### Future Database Tables
- `survey_campaigns` — id, title, description, status, start_date, end_date, created_at
- `survey_questions` — id, campaign_id, question, type, options, order
- `survey_submissions` — id, campaign_id, user_id, user_name, answers (JSON), submitted_at
- `roadmap_features` — id, title, description, status, votes (JSON), created_at
- `ai_feedback_logs` — id, user_id, prompt_type, original_output, revised_output, timestamp

---

## 7.8 Testimonials

### Purpose
User testimonials with moderation flow, identity preferences, and social media links.

### Current Implementation
- **Data Source:** `AppContext.testimonials` (initial mock data)
- **Status Flow:** `DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED → PUBLISHED` (or `REJECTED`)
- **Identity Options:** Show full name, username only, hide social media, show photo
- **Admin Moderation:** Approve/reject testimonials, manage featured status

### Future Backend Requirements
- `POST /api/testimonials` — Submit testimonial
- `GET /api/testimonials` — List published testimonials (public)
- `GET /api/testimonials/user/:userId` — User's testimonials
- `PUT /api/testimonials/:id` — Update testimonial (user)
- `PUT /api/testimonials/:id/status` — Update status (admin)
- `DELETE /api/testimonials/:id` — Delete testimonial (admin)

### Future Database Tables
- `testimonials` — id, user_id, display_name, username, avatar, title, content, rating, category, social_media (JSON), identity_prefs (JSON), status, is_featured, moderation_note, submitted_at, updated_at, published_at

---

## 7.9 Notifications

### Current Implementation
Saat ini menggunakan **local state mock data** (6 hardcoded notifications). AppContext memiliki full CRUD untuk notifikasi tapi halaman `/notifications` tidak menggunakannya.

### Categories
- `TASK` — Task assignments and updates
- `GOAL` — Goal progress milestones
- `TEAM` — Team activity updates
- `FINANCE` — Bill payments, transactions
- `AI` — AI recommendations and analysis
- `TRAVEL` — Trip reminders

### Future Backend Requirements
- `POST /api/notifications` — Create notification (internal)
- `GET /api/notifications` — List user notifications
- `PATCH /api/notifications/:id/read` — Mark as read
- `PATCH /api/notifications/read-all` — Mark all as read
- `DELETE /api/notifications/:id` — Delete notification
- `GET /api/notifications/unread-count` — Unread count

### Future Database Tables
- `notifications` — id, user_id, category, title, description, is_read, created_at

---

## 7.10 Profile

### Current Implementation
Read-only profile page menampilkan:
- Avatar, name, username, email, bio, plan badge
- Testimonial participation status
- Stats: completed tasks, goals, total savings
- Storage usage (mock)
- Trusted devices list
- Plan upgrade prompt

### Future Backend Requirements
- `GET /api/users/profile` — Get user profile
- `PUT /api/users/profile` — Update profile
- `PUT /api/users/avatar` — Upload avatar
- `GET /api/users/stats` — Get user statistics
- `GET /api/users/devices` — List trusted devices
- `DELETE /api/users/devices/:id` — Remove trusted device

### Future Database Tables
- `users` — id, name, email, username, password_hash, bio, avatar, plan, created_at, updated_at
- `user_devices` — id, user_id, device_name, location, last_active, is_current

---

## 7.11 Settings

### Current Implementation
5 tabs di `/pengaturan`:

1. **Umum** — Edit profile (name, username, bio), export/import data (JSON)
2. **Keamanan** — PIN setup, change PIN
3. **Privasi** — Encryption toggle (mock), AI consents per module
4. **Feature Flags** — Toggle individual features (ENABLE_BILLING, ENABLE_TEAMS, etc.)
5. **Feedback** — Submit survey feedback

### Future Backend Requirements
- `PUT /api/users/profile` — Update profile
- `PUT /api/users/pin` — Update PIN
- `PUT /api/users/consents` — Update AI consents
- `GET /api/users/export` — Export all user data
- `POST /api/users/import` — Import user data
- `GET /api/feature-flags` — Get feature flags
- `PUT /api/feature-flags` — Update feature flags (admin)

---

## 7.12 Teams

### Current Implementation
- **Data Source:** `AppContext.teams` (initial: 1 team, 3 members)
- **Feature-gated:** Requires `ENABLE_TEAMS` flag to be true
- **CRUD:** `addTeam`, `addTeamMember`
- **Member Roles:** `Owner`, `Admin`, `Member`, `Viewer`
- **Team Detail Page (`/teams/[id]`):** Shows members, linked projects, tasks

### Future Backend Requirements
- `POST /api/teams` — Create team
- `GET /api/teams` — List user teams
- `GET /api/teams/:id` — Team detail
- `PUT /api/teams/:id` — Update team
- `DELETE /api/teams/:id` — Delete team
- `POST /api/teams/:id/members` — Add member
- `DELETE /api/teams/:id/members/:userId` — Remove member
- `PATCH /api/teams/:id/members/:userId` — Update member role

### Future Database Tables
- `teams` — id, name, description, owner_id, created_at, updated_at
- `team_members` — id, team_id, user_id, role, joined_at

---

## 7.13 Activity Feed

### Current Implementation
Menampilkan gabungan dari `ActivityLog[]` (user operations) dan `AIAccessHistoryEntry[]` (AI audit trail).

### Activity Types
- `FINANCE` — Financial transactions
- `TASK` — Task operations
- `PROJECT` — Project updates
- `SOCIAL` — Social/wedding events
- `TRAVEL` — Travel operations
- `AI_ACCESS` — AI data access audit

### Future Backend Requirements
- `GET /api/activities` — List user activities (paginated)
- `GET /api/activities/ai-audit` — AI access audit trail
- `POST /api/activities` — Log activity (internal)

### Future Database Tables
- `activity_logs` — id, user_id, type, title, description, timestamp
- `ai_access_history` — id, user_id, action, accessed_data (JSON), timestamp

---

## 7.14 Admin Console

### Current Implementation
Single page (`/admin`) dengan 14 tabs yang diatur melalui query parameter `?tab=`:

| Tab | Purpose | Key Functions |
|-----|---------|---------------|
| Dashboard | Overview stats | View admin metrics, system logs |
| Feature Flags | Toggle features | Enable/disable modules |
| Users | Manage subscriptions | CRUD admin users, edit plan/status |
| AI Cost & Registry | Manage prompts | Edit AI prompt templates, export dataset |
| Monetization | Payment config | Manage payment gateways, coupons |
| Moderation | Share moderation | Hide/unhide/archive shared content |
| Product Settings | System config | Toggle system modes, configure AI API keys |
| API Management | Financial APIs | Configure CoinGecko, Finnhub, ExchangeRate, Metals |
| Audit Logs | View logs | Timeline of admin actions |
| Feedback Center | Survey management | Create/manage surveys (component) |
| Testimonial Center | Moderate testimonials | Approve/reject/publish (component) |
| Campaigns | Campaign manager | Create/manage engagement campaigns (component) |
| CMS | Landing content | Edit all landing page content (component) |
| Admin Profile | Profile | View admin profile (component) |

### Future Backend Requirements
- `GET /api/admin/dashboard` — Dashboard stats
- `GET /api/admin/users` — List all users
- `PUT /api/admin/users/:id` — Update user subscription
- `GET /api/admin/config` — Get system config
- `PUT /api/admin/config` — Update system config
- `GET /api/admin/audit-logs` — Get audit logs
- `PUT /api/admin/feature-flags` — Update feature flags
- `POST /api/admin/test-api` — Test API connection
- `POST /api/admin/prompts` — Update AI prompts

---

## 7.15 Trust Center

### Current Implementation
Static educational page dengan accordion FAQ dan section navigasi. Tidak ada data dari context.

### Sections
1. Overview — Privacy-first philosophy
2. How Your Data Works — Data flow explanation
3. Encryption — Encryption strategy
4. Admin Can See — Admin transparency
5. AI Access — How AI accesses data
6. Database Transparency — Storage transparency
7. Data Flow — Visual data flow diagram
8. Privacy Comparison — NEXAI vs competitors
9. AI Transparency — AI model transparency
10. FAQ — Common questions
11. Trust Score — Security metrics scores

### Future Backend Requirements
- `GET /api/trust/metrics` — Real trust metrics
- `GET /api/trust/status` — System security status
- `GET /api/trust/encryption` — Encryption details

---

# Section 8: Frontend Data Model

Dokumentasi lengkap semua interface TypeScript yang digunakan di frontend.

## Core Entities

### Account
```typescript
interface Account {
  id: string                // Unique identifier
  name: string              // Display name (e.g., "Cash Dompet", "DANA")
  type: AccountType         // PHYSICAL_CASH | DIGITAL_BALANCE | DIGITAL_SAVINGS | CRYPTO | US_STOCK
  balance: number           // Current balance in IDR
  institution?: string      // Bank/institution name
  color?: string            // Theme color (hex)
  icon?: string             // Icon identifier
}
```
- **Storage:** AppContext state (not persisted)
- **Future DB:** `accounts` table
- **Relations:** Has many transactions (via accountId)

### Transaction
```typescript
interface Transaction {
  id: string                // Unique identifier
  accountId: string         // FK to Account
  category?: string         // Category name
  title: string             // Transaction description
  amount: number            // Amount in IDR
  type: TransactionType     // INCOME | EXPENSE | TRANSFER
  date: string              // ISO date (YYYY-MM-DD)
  notes?: string            // Optional notes
}
```
- **Storage:** AppContext state (not persisted)
- **Future DB:** `transactions` table
- **Relations:** Belongs to Account (via accountId)

### Goal
```typescript
interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline?: string              // ISO date
  icon?: string                  // Icon identifier
  color?: string                 // Hex color
  category?: GoalCategory        // FINANCIAL | CAREER | EDUCATION | PROJECT | LIFE
  notes?: string
  milestones?: GoalMilestone[]   // Sub-goals
  relatedTasks?: string[]        // Task IDs
  relatedProjects?: string[]     // Project IDs
  syncType?: "ACCOUNT" | "TRIP" | "WISHLIST"  // Linked entity type
  syncId?: string                // Linked entity ID
  imageUrl?: string              // Cover image
  quote?: string                 // Motivational quote
}

interface GoalMilestone {
  id: string
  title: string
  completed: boolean
}
```
- **Storage:** AppContext state (not persisted)
- **Future DB:** `goals` + `goal_milestones` tables

### Trip
```typescript
interface Trip {
  id: string
  name: string
  budget: number
  spent: number
  savings: number
  status: "Planning" | "Saving" | "Ready" | "Active" | "Completed" | "Archived"
  startDate: string              // ISO date
  endDate: string                // ISO date
  destination: string
  goalId?: string                // FK to Goal
  checklist?: TravelChecklistItem[]
  research?: TravelResearchItem[]
  budgetBreakdown?: BudgetBreakdown
  review?: TravelReview
  knowledgeBase?: TravelKnowledgeItem[]
  agenda?: TravelAgendaItem[]
}
```
- **Storage:** AppContext state (not persisted)
- **Future DB:** Multiple tables (trips, trip_checklist_items, dll.)

### Task
```typescript
interface Task {
  id: string
  title: string
  description: string
  priority: "HIGH" | "MEDIUM" | "LOW"
  status: "Backlog" | "Todo" | "In Progress" | "Review" | "Done"
  dueDate: string
  labels: string[]
  projectId?: string         // FK to Project
}
```
- **Storage:** AppContext state (initial dari tasks.json, not persisted)
- **Future DB:** `tasks` + `task_labels` tables

### Project
```typescript
interface Project {
  id: string
  title: string
  description: string
  progress: number           // 0-100
  status: "PLANNING" | "ACTIVE" | "COMPLETED" | "ON_HOLD"
  color: string
}
```
- **Storage:** AppContext state (initial dari projects.json, not persisted)

### WishlistItem
```typescript
interface WishlistItem {
  id: string
  name: string
  category: string
  estimatedPrice: number
  currentPrice: number
  marketplaceLinks: { name: string; url: string }[]
  offlineStore?: OfflineStoreDetails
  notes?: string
  isPurchased: boolean
}
```
- **Storage:** AppContext state (initial dari wishlist.json, not persisted)

### Debt
```typescript
type DebtType = "HUTANG" | "PIUTANG"
type DebtStatus = "ACTIVE" | "PAID"

interface Debt {
  id: string
  type: DebtType
  name: string               // Person name
  amount: number
  remainingAmount: number
  description?: string
  date: string               // ISO date
  dueDate?: string
  paidDate?: string
  status: DebtStatus
  notes?: string
  accountId?: string         // FK to Account
}
```
- **Storage:** AppContext state + localStorage (`nexai_debts`)

### Holding (Investment)
```typescript
interface Holding {
  id: string
  symbol: string             // Ticker symbol (BTC, AAPL, etc.)
  name: string
  assetType: AssetType       // CRYPTO | US_STOCK | GOLD
  quantity: number
  averageBuyPrice: number
  currentPrice: number
  change24h?: number         // 24h change percentage
}
```
- **Storage:** AppContext state (not persisted)

### WeddingEvent (Social)
```typescript
interface WeddingEvent {
  id: string
  personName: string
  eventType: string
  eventDate: string
  location: string
  amount: number
  accountId: string          // FK to Account
  notes?: string
}
```
- **Storage:** AppContext state (not persisted)

## Auth & User Entities

### UserProfile
```typescript
interface UserProfile {
  name: string
  email: string
  username: string
  bio: string
  avatar: string             // Initials or emoji
  plan: "Free" | "Pro" | "Team" | "AI Premium"
}
```

### Team & TeamMember
```typescript
interface Team {
  id: string
  name: string
  description: string
  members: TeamMember[]
  projects: string[]         // Project IDs
  tasks: string[]            // Task IDs
}

interface TeamMember {
  id: string
  name: string
  avatar: string
  role: "Owner" | "Admin" | "Member" | "Viewer"
}
```

## Admin & System Entities

### ProductConfig (API Keys & Endpoints)
```typescript
interface ProductConfig {
  maintenanceMode: boolean
  registrationEnabled: boolean
  billingEnabled: boolean
  aiEnabled: boolean
  publicSharingEnabled: boolean
  teamsEnabled: boolean
  travelEnabled: boolean
  goalsEnabled: boolean
  // AI API Configuration
  aiGeminiEndpoint: string
  aiGeminiKey: string
  aiDeepseekEndpoint: string
  aiDeepseekKey: string
  aiGrokEndpoint: string
  aiGrokKey: string
  // Financial API Configuration
  apiCoinGeckoKey: string
  apiCoinGeckoEndpoint: string
  apiExchangeRateKey: string
  apiExchangeRateEndpoint: string
  apiFinnhubKey: string
  apiFinnhubEndpoint: string
  apiMetalsKey: string
  apiMetalsEndpoint: string
}
```

### FeatureFlags
```typescript
interface FeatureFlags {
  ENABLE_BILLING: boolean
  ENABLE_PAYMENT_GATEWAY: boolean
  ENABLE_PREMIUM_FEATURES: boolean
  ENABLE_TEAMS: boolean
  ENABLE_AI_PREMIUM: boolean
}
```

### ModuleFlags
```typescript
type FeatureStatus = "ENABLED" | "DISABLED" | "BETA" | "DEPRECATED"

interface ModuleFlags {
  goals: FeatureStatus
  travel: FeatureStatus
  wishlist: FeatureStatus
  teams: FeatureStatus
  aiFeatures: FeatureStatus
  billing: FeatureStatus
  notifications: FeatureStatus
  publicSharing: FeatureStatus
  activityFeed: FeatureStatus
  socialModule: FeatureStatus
  feedback: FeatureStatus
  testimonials: FeatureStatus
}
```

### SubscriptionPlan
```typescript
interface SubscriptionPlan {
  id: "FREE" | "PRO" | "LIFETIME" | "ENTERPRISE"
  name: string
  description: string
  dailyAiQuota: number
  storageLimit: string
  teamLimit: number
  shareLimit: number
  enabledFeatures: string[]
  priceMonthly: number
  priceYearly: number
  badgeColor: string
}
```

### AIConsents
```typescript
interface AIConsents {
  analyzeData: boolean
  analyzeFinance: boolean
  analyzeGoals: boolean
  analyzeTasks: boolean
  analyzeWishlist: boolean
}
```

---

# Section 9: Storage Architecture

## Storage Stack

```
┌─────────────────────────────────────────────────────────────┐
│                    AppContext (React State)                   │
│  • Core user data (in-memory only)                          │
│  • Re-initializes from mock data on reload                   │
├─────────────────────────────────────────────────────────────┤
│                    localStorage                               │
│  • Theme preference                                          │
│  • Legacy admin data (migrated to IndexedDB)                │
│  • Key prefix: "nexai_" + "theme"                           │
├─────────────────────────────────────────────────────────────┤
│                    IndexedDB (via Dexie)                      │
│  • Primary persistent storage                               │
│  • Database name: "NexaiDB"                                 │
│  • Table: "store" (key-value pair)                          │
├─────────────────────────────────────────────────────────────┤
│                    In-Memory Cache (StorageService)            │
│  • Fast reads: all getItem() reads from cache               │
│  • Populated on init from IndexedDB                         │
└─────────────────────────────────────────────────────────────┘
```

## Persisted Entities

| Entity | Storage Key | Storage Backend | Persistence Trigger | Lifecycle |
|--------|-------------|-----------------|-------------------|-----------|
| Debts | `nexai_debts` | localStorage + IndexedDB | `useEffect` watcher | Created in AppContext, persisted on every change |
| Admin Users | `nexai_admin_users` | localStorage + IndexedDB | `useEffect` watcher | Created by admin, managed in admin console |
| Module Flags | `nexai_module_flags` | localStorage + IndexedDB | `useEffect` watcher | Updated from admin console |
| Product Config | `nexai_product_config` | localStorage + IndexedDB | `useEffect` watcher | API keys, system toggles |
| Prompt Registry | `nexai_prompt_registry` | localStorage + IndexedDB | `useEffect` watcher | AI prompt templates |
| Shared Content | `nexai_shared_contents` | localStorage + IndexedDB | `useEffect` watcher | Public shared goals/trips |
| Payment Gateway | `nexai_payment_gateway_config` | localStorage + IndexedDB | `useEffect` watcher | Gateway status |
| Admin Activity Logs | `nexai_admin_activity_logs` | localStorage + IndexedDB | `useEffect` watcher | Admin audit trail |
| AI Usage | `nexai_ai_usage` | localStorage + IndexedDB | `useEffect` watcher | Daily AI quota counter |
| Coupons | `nexai_coupons` | localStorage + IndexedDB | `useEffect` watcher | Discount coupons |
| AI Feedback Logs | `nexai_ai_feedback_logs` | localStorage + IndexedDB | `useEffect` watcher | AI learning dataset |
| Survey Campaigns | `nexai_survey_campaigns` | localStorage + IndexedDB | `useEffect` watcher | Feedback surveys |
| Survey Submissions | `nexai_survey_submissions` | localStorage + IndexedDB | `useEffect` watcher | User survey answers |
| Roadmap Features | `nexai_roadmap_features` | localStorage + IndexedDB | `useEffect` watcher | Feature voting |
| Testimonials | `nexai_testimonials` | localStorage + IndexedDB | `useEffect` watcher | User testimonials |
| Campaigns | `nexai_campaigns` | localStorage + IndexedDB | `useEffect` watcher | Engagement campaigns |
| Campaign Analytics | `nexai_campaign_analytics` | localStorage + IndexedDB | `useEffect` watcher | Campaign metrics |
| User Interactions | `nexai_user_campaign_interactions` | localStorage + IndexedDB | `useEffect` watcher | Campaign tracking |
| Testimonial Statuses | `nexai_user_testimonial_statuses` | localStorage + IndexedDB | `useEffect` watcher | Participation tracking |
| Reminder Logs | `nexai_reminder_logs` | localStorage + IndexedDB | `useEffect` watcher | Scheduled reminders |
| Landing Content | `nexai_landing_content` | localStorage + IndexedDB | `useEffect` watcher | CMS content |

## Non-Persisted Entities (Critical Gap)

Entity berikut saat ini **tidak dipersist** — data hilang saat page refresh:

| Entity | Storage | Risk |
|--------|---------|------|
| Accounts | useState only | **High** — User kehilangan data akun |
| Transactions | useState only | **High** — User kehilangan semua transaksi |
| Goals | useState only | **High** — User kehilangan goals dan progress |
| Tasks | useState only | **High** — User kehilangan tugas |
| Projects | useState only | **Medium** — User kehilangan project |
| Trips | useState only | **Medium** — User kehilangan rencana perjalanan |
| Wishlist | useState only | **Medium** — User kehilangan wishlist |
| Holdings | useState only | **Low** — Data investasi (bisa di-refresh) |
| Wedding Events | useState only | **Low** — Data sosial |

## Dexie Database Schema

```typescript
const db = new Dexie("NexaiDB")

db.version(1).stores({
  store: "&key, updatedAt"   // key-value store
})

interface StorageEntry {
  key: string       // Primary key (e.g., "nexai_admin_users")
  value: string     // JSON-serialized data
  updatedAt: string  // ISO timestamp
}
```

## StorageService Initialization Flow

```
1. AppProvider mounts
2. useState lazy initializers check localStorage (via storageService.getItem)
3. useEffect fires on mount → storageService.init()
   a. Scan localStorage for "nexai_*" keys
   b. For each key not in IndexedDB, migrate to IndexedDB
   c. Load all IndexedDB entries into memory cache
4. Individual useEffect watchers sync state to storage on every change
```

## Future Sync Strategy

Backend harus mengimplementasikan:

1. **REST API** — Standard CRUD endpoints per entity
2. **JWT Auth** — Token-based authentication
3. **Conflict Resolution** — Last-write-wins or timestamp-based
4. **Offline Queue** — Queue mutations when offline, sync when online
5. **WebSocket** — Real-time updates for collaborative features
6. **Data Migration** — Migrate from client-side to server-side storage

---

# Section 10: Future Backend Requirements

## Module Endpoint Groups

### Authentication
```
POST   /api/auth/register          — Register new user
POST   /api/auth/login             — Login
POST   /api/auth/forgot-password   — Request password reset
POST   /api/auth/reset-password    — Reset password
POST   /api/auth/refresh           — Refresh JWT token
POST   /api/auth/logout            — Logout
GET    /api/auth/me                — Get current user
PUT    /api/auth/pin               — Set/update PIN
POST   /api/auth/biometric         — Register biometric key
```

### Users & Profile
```
GET    /api/users/profile          — Get profile
PUT    /api/users/profile          — Update profile
PUT    /api/users/avatar           — Upload avatar
GET    /api/users/stats            — Get user statistics
GET    /api/users/devices          — List trusted devices
DELETE /api/users/devices/:id      — Remove device
PUT    /api/users/consents         — Update AI consents
GET    /api/users/export           — Export all data
POST   /api/users/import           — Import data
```

### Tasks
```
GET    /api/tasks                  — List tasks (query: status, priority, project, labels)
POST   /api/tasks                  — Create task
GET    /api/tasks/:id              — Get task detail
PUT    /api/tasks/:id              — Update task
DELETE /api/tasks/:id              — Delete task
POST   /api/tasks/:id/duplicate    — Duplicate task
POST   /api/tasks/:id/convert-project — Convert to project
```

### Projects
```
GET    /api/projects               — List projects
POST   /api/projects               — Create project
GET    /api/projects/:id           — Get project with tasks
PUT    /api/projects/:id           — Update project
PATCH  /api/projects/:id/progress  — Update progress
```

### Goals
```
GET    /api/goals                  — List goals (filter: category, status)
POST   /api/goals                  — Create goal
GET    /api/goals/:id              — Get goal with milestones
PUT    /api/goals/:id              — Update goal
PATCH  /api/goals/:id/progress     — Add progress
POST   /api/goals/:id/milestones   — Add milestone
PATCH  /api/goals/:id/milestones/:mid — Toggle milestone
```

### Trips / Travel
```
GET    /api/trips                  — List trips (filter: status, date)
POST   /api/trips                  — Create trip
GET    /api/trips/:id              — Get trip with all sub-entities
PUT    /api/trips/:id              — Update trip
PATCH  /api/trips/:id/status       — Update status
POST   /api/trips/:id/expenses     — Add expense
POST   /api/trips/:id/savings      — Add saving
```

### Finance
```
GET    /api/accounts               — List accounts
POST   /api/accounts               — Create account
PUT    /api/accounts/:id           — Update account
DELETE /api/accounts/:id           — Delete account
PATCH  /api/accounts/:id/balance   — Update balance
GET    /api/transactions           — List transactions
POST   /api/transactions           — Create transaction
PUT    /api/transactions/:id       — Update transaction
DELETE /api/transactions/:id       — Delete transaction
GET    /api/finance/summary        — Dashboard summary
GET    /api/finance/reports        — Financial reports
```

### Debts
```
GET    /api/debts                  — List debts
POST   /api/debts                  — Create debt
PUT    /api/debts/:id              — Update debt
DELETE /api/debts/:id              — Delete debt
PATCH  /api/debts/:id/pay          — Record payment
```

### Wishlist
```
GET    /api/wishlist               — List wishlist
POST   /api/wishlist               — Create item
PUT    /api/wishlist/:id           — Update item
DELETE /api/wishlist/:id           — Delete item
PATCH  /api/wishlist/:id/purchased — Toggle purchased
```

### Teams
```
GET    /api/teams                  — List teams
POST   /api/teams                  — Create team
GET    /api/teams/:id              — Team detail
PUT    /api/teams/:id              — Update team
DELETE /api/teams/:id              — Delete team
POST   /api/teams/:id/members      — Add member
PATCH  /api/teams/:id/members/:uid — Update role
DELETE /api/teams/:id/members/:uid — Remove member
```

### Notifications
```
GET    /api/notifications          — List notifications (paginated)
PATCH  /api/notifications/:id/read — Mark read
PATCH  /api/notifications/read-all — Mark all read
DELETE /api/notifications/:id      — Delete notification
GET    /api/notifications/unread   — Unread count
POST   /api/notifications          — Create (internal)
```

### Admin
```
GET    /api/admin/dashboard        — Dashboard metrics
GET    /api/admin/users            — List all users
PUT    /api/admin/users/:id        — Update user subscription
GET    /api/admin/config           — Get system config
PUT    /api/admin/config           — Update system config
GET    /api/admin/activity-logs    — Get audit logs
POST   /api/admin/test-api         — Test external API connection
```

### AI Integration
```
POST   /api/ai/task-breakdown      — AI breakdown task
POST   /api/ai/goal-roadmap        — AI generate goal roadmap
POST   /api/ai/travel-checklist    — AI generate packing list
POST   /api/ai/travel-budget       — AI allocate budget
POST   /api/ai/travel-itinerary    — AI generate itinerary
POST   /api/ai/wishlist-saving     — AI saving plan
POST   /api/ai/project-milestones  — AI milestone generation
POST   /api/ai/advisor             — AI financial advisor
```

### Feedback & Surveys
```
GET    /api/surveys                — List active surveys
POST   /api/surveys                — Create survey (admin)
PUT    /api/surveys/:id            — Update survey (admin)
DELETE /api/surveys/:id            — Delete survey (admin)
POST   /api/surveys/:id/submit    — Submit survey response
GET    /api/roadmap                — List roadmap features
POST   /api/roadmap                — Add feature (admin)
POST   /api/roadmap/:id/vote      — Vote on feature
POST   /api/ai-feedback            — Log AI feedback
```

### Testimonials
```
GET    /api/testimonials           — List published (public)
POST   /api/testimonials           — Submit testimonial
PUT    /api/testimonials/:id       — Update own testimonial
PUT    /api/testimonials/:id/status — Moderate (admin)
DELETE /api/testimonials/:id       — Delete (admin)
```

### Subscription & Billing
```
GET    /api/plans                  — List subscription plans
GET    /api/subscription           — Get user subscription
POST   /api/subscription/upgrade   — Upgrade plan
POST   /api/subscription/cancel    — Cancel subscription
POST   /api/payment/create-intent  — Create payment intent
POST   /api/payment/webhook        — Payment gateway webhook
```

---

# Section 11: Database Requirement Analysis

## ERD Concept Diagram

```mermaid
erDiagram
    USERS ||--o{ ACCOUNTS : has
    USERS ||--o{ TRANSACTIONS : has
    USERS ||--o{ GOALS : has
    USERS ||--o{ TASKS : has
    USERS ||--o{ PROJECTS : has
    USERS ||--o{ TRIPS : has
    USERS ||--o{ WISHLIST_ITEMS : has
    USERS ||--o{ DEBTS : has
    USERS ||--o{ HOLDINGS : has
    USERS ||--o{ TEAMS : owns
    USERS ||--o{ NOTIFICATIONS : has
    USERS ||--o{ SURVEY_SUBMISSIONS : submits
    USERS ||--o{ TESTIMONIALS : writes
    USERS ||--o{ ACTIVITY_LOGS : generates

    ACCOUNTS ||--o{ TRANSACTIONS : contains
    ACCOUNTS ||--o{ WEDDING_EVENTS : pays

    GOALS ||--o{ GOAL_MILESTONES : has
    GOALS }o--o{ TASKS : "related"
    GOALS }o--o{ PROJECTS : "related"
    GOALS o|--o| ACCOUNTS : "syncs"
    GOALS o|--o| TRIPS : "syncs"
    GOALS o|--o{ WISHLIST_ITEMS : "syncs"

    PROJECTS ||--o{ TASKS : contains

    TRIPS ||--o{ TRIP_CHECKLIST_ITEMS : has
    TRIPS ||--o{ TRIP_RESEARCH_ITEMS : has
    TRIPS ||--o{ TRIP_BUDGET : has
    TRIPS ||--o{ TRIP_AGENDA_ITEMS : has
    TRIPS ||--o| TRIP_REVIEW : has
    TRIPS ||--o{ TRIP_KNOWLEDGE_ITEMS : has

    WISHLIST_ITEMS ||--o{ WISHLIST_MARKETPLACE_LINKS : has
    WISHLIST_ITEMS ||--o| WISHLIST_OFFLINE_STORES : has

    TEAMS ||--o{ TEAM_MEMBERS : has
    TEAMS ||--o{ PROJECTS : "associated"
    TEAMS ||--o{ TASKS : "associated"

    SURVEY_CAMPAIGNS ||--o{ SURVEY_QUESTIONS : has
    SURVEY_CAMPAIGNS ||--o{ SURVEY_SUBMISSIONS : receives

    ROADMAP_FEATURES ||--o{ ROADMAP_VOTES : has

    CAMPAIGNS ||--o{ CAMPAIGN_ANALYTICS : tracks
    CAMPAIGNS ||--o{ REMINDER_LOGS : schedules
    USERS ||--o{ USER_CAMPAIGN_INTERACTIONS : interacts
```

## Relationships Summary

| Entity | Owner | Parent | Children |
|--------|-------|--------|----------|
| Users | Self | — | Accounts, Transactions, Goals, Tasks, Projects, Trips, Debts, Notifications, Testimonials, ActivityLogs |
| Accounts | User | User | Transactions, WeddingEvents |
| Transactions | User | Account | — |
| Goals | User | User | Milestones, Tasks, Projects |
| Tasks | User | Project (optional) | — |
| Projects | User | Team (optional) | Tasks |
| Trips | User | Goal (optional) | ChecklistItems, ResearchItems, Budget, Agenda, Review, KnowledgeItems |
| WishlistItems | User | Goal (optional) | MarketplaceLinks, OfflineStore |
| Debts | User | User | — |
| Teams | User (Owner) | — | Members, Projects, Tasks |
| WeddingEvents | User | Account | — |
| Notifications | User | User | — |
| Testimonials | User | User | — |
| ActivityLogs | User | User | — |

## Ownership Rules

1. **User owns all data** — Setiap entitas dimiliki oleh satu user
2. **Account belongs to User** — User dapat memiliki banyak akun
3. **Transaction belongs to Account** — Setiap transaksi terkait dengan satu akun
4. **Goal can sync with Account/Trip/Wishlist** — Relasi opsional, one-to-one
5. **Task belongs to Project** (optional) — Relasi opsional
6. **Trip belongs to Goal** (optional) — Relasi opsional
7. **Team has Members** — Many-to-many via team_members table
8. **Survey Submission belongs to User** — Satu user dapat submit banyak survey

## Permission Rules (Future RBAC)

| Resource | Owner | Admin | Team Member | Public |
|----------|-------|-------|-------------|--------|
| User Profile | Read/Write | Read | — | — |
| Accounts | Read/Write | — | — | — |
| Transactions | Read/Write | — | — | — |
| Goals | Read/Write | — | — | Read (shared) |
| Tasks | Read/Write | — | Read/Write (team) | — |
| Projects | Read/Write | — | — | — |
| Trips | Read/Write | — | — | Read (shared) |
| Teams | Read/Write (owner) | — | Read/Write (member) | — |
| Admin Data | — | Read/Write | — | — |
| Testimonials | Read/Write (own) | Moderate | — | Read (published) |
| Surveys | Submit | CRUD | — | — |

---

# Section 12: AI Integration Analysis

## AI Providers

| Provider | Model | Type | Used For |
|----------|-------|------|----------|
| Google Gemini | gemini-1.5-flash | Text Generation | Tasks, Goals, Travel, Wishlist |
| Deepseek | deepseek-chat | Text Generation | Fallback AI |
| Grok (xAI) | grok-1 | Text Generation | Fallback AI |

## AI Feature Matrix

| Feature | Module | Data Sent to AI | Data NOT Sent | Prompt Type |
|---------|--------|----------------|---------------|-------------|
| Task Breakdown | Tasks | Task title, description | User identity, financial data | `taskBreakdown` |
| Goal Roadmap | Goals | Goal name, target, deadline, category | Financial amounts, account data | `goalRoadmap` |
| Travel Checklist | Travel | Destination, dates, duration | Financial data, personal info | `travelPlanner` |
| Travel Budget | Travel | Destination, dates, budget, persons | Financial data, account balances | `travelPlanner` |
| Travel Itinerary | Travel | Destination, dates, budget, preferences | Financial data | `travelPlanner` |
| Wishlist Saving Plan | Wishlist | Item name, price | Account balances, income | `wishlistPlanner` |
| Project Milestones | Projects | Project title, description | Financial data | `projectMilestone` |
| AI Advisor | Finance | Goals, accounts summary, transactions | Full transaction details | Dynamic |

## AI Data Privacy Rules

**Data that CAN be sent to AI:**
- Task titles and descriptions (dengan consent)
- Goal names, categories, deadlines (dengan consent)
- Travel destinations, dates, preferences (dengan consent)
- Wishlist item names and target prices (dengan consent)
- Project titles and descriptions (dengan consent)

**Data that MUST NOT be sent to AI:**
- User full name, email, username
- Account balances and numbers
- Transaction amounts and categories (unless specifically authorized)
- PIN codes and passwords
- Device information and location
- Team member personal data

## AI Consent System

User dapat memberikan consent per module:

```typescript
interface AIConsents {
  analyzeData: boolean      // General data analysis
  analyzeFinance: boolean   // Financial data analysis
  analyzeGoals: boolean     // Goal analysis
  analyzeTasks: boolean     // Task analysis
  analyzeWishlist: boolean  // Wishlist analysis
}
```

## Daily AI Quota

| Plan | Daily Quota |
|------|-------------|
| FREE | 3 requests |
| PRO | 50 requests |
| AI Premium | 100 requests |
| Lifetime/Enterprise | Unlimited (9999) |

Quota di-reset setiap hari berdasarkan `aiUsage.date` vs current date.

## AI Feedback Learning

Setiap interaksi AI dicatat dengan:

```typescript
interface AIFeedbackLog {
  id: string
  timestamp: string
  promptType: string       // Type of AI prompt
  originalOutput: unknown  // Raw AI response
  revisedOutput: unknown   // User-revised version
}
```

Ini memungkinkan:
1. Learning dari revisi pengguna
2. Audit trail AI usage
3. Dataset export untuk fine-tuning

## Prompt Registry

Prompt templates disimpan di `ProductConfig.promptRegistry`:

```typescript
interface PromptRegistry {
  goalRoadmap: string       // Template for goal roadmap
  taskBreakdown: string     // Template for task breakdown
  travelPlanner: string     // Template for travel planning
  wishlistPlanner: string   // Template for wishlist saving
  projectMilestone: string  // Template for project milestones
}
```

---

# Section 13: Subscription Architecture Analysis

## Current Mock State

Saat ini subscription plans diimplementasikan sebagai data statis di `AppContext`:

| Plan | ID | Monthly Price | Daily AI Quota | Storage Limit | Team Limit |
|------|----|--------------|----------------|---------------|------------|
| Free | `FREE` | Rp 0 | 3 queries | 50 MB | 1 team |
| Pro | `PRO` | Rp 50.000 | 50 queries | 2 GB | 3 teams |
| Lifetime | `LIFETIME` | Rp 2.000.000 (once) | 100 queries | 20 GB | 15 teams |
| Enterprise | `ENTERPRISE` | Rp 200.000 | ∞ (9999) | 100 GB | ∞ |

## Feature Flags by Plan

| Feature | FREE | PRO | LIFETIME | ENTERPRISE |
|---------|------|-----|----------|------------|
| Task Management | ✅ | ✅ | ✅ | ✅ |
| Finance Tracking | ✅ | ✅ | ✅ | ✅ |
| Basic Goals | ✅ | ✅ | ✅ | ✅ |
| Travel Planning | ❌ | ✅ | ✅ | ✅ |
| AI Assistant | ❌ | ✅ | ✅ | ✅ |
| Teams | ❌ | ❌ | ✅ | ✅ |
| Priority Support | ❌ | ❌ | ✅ | ✅ |
| Premium API Keys | ❌ | ❌ | ❌ | ✅ |

## Payment Gateway Configuration

```typescript
interface PaymentGatewayConfig {
  stripe: "OFF" | "COMING_SOON" | "PLANNED" | "ACTIVE"
  midtrans: "OFF" | "COMING_SOON" | "PLANNED" | "ACTIVE"
  xendit: "OFF" | "COMING_SOON" | "PLANNED" | "ACTIVE"
}
```

Saat ini semua gateway dalam status `"PLANNED"`.

## Admin User Subscription Statuses

| Status | Description |
|--------|-------------|
| `ACTIVE` | Active subscription |
| `EXPIRED` | Subscription has ended |
| `TRIAL` | In trial period |
| `LIFETIME` | Lifetime access |
| `SUSPENDED` | Account suspended |

## Coupon System

Coupons dapat dibuat oleh admin dengan:
- Discount percentage
- Expiry date
- Usage count tracking
- Status: ACTIVE / EXPIRED

## Frontend Assumptions (Need Backend)

1. **No real payment processing** — UI hanya menampilkan plan cards, tidak ada checkout flow
2. **No subscription state persistence** — Plan hanya ditentukan oleh `currentUser.plan` string
3. **No payment webhooks** — Belum ada integrasi Stripe/Midtrans/Xendit
4. **No invoice system** — Halaman billing hanya menampilkan dummy data
5. **No trial management** — Trial period tidak di-track
6. **No automatic plan downgrade** — Expired subscription tidak otomatis di-downgrade

---

# Section 14: Security Architecture Analysis

## Current Security Implementation

### PIN System
- **Setup:** 6-digit PIN selama onboarding
- **Unlock:** Lock screen dengan PIN pad
- **Storage:** `customPin` di AppContext (default: `"1234"`)
- **Validation:** Minimal 4 digit, angka saja
- **Note:** PIN disimpan di React state (in-memory), tidak di-hash

### Biometric System (Simulated)
- **Setup:** Opsional setelah PIN setup
- **Unlock:** Fingerprint icon scan animation (1.5s simulated)
- **Implementation:** Timeout-based simulation, no actual WebAuthn API
- **Fallback:** PIN pad selalu tersedia di lock screen

### Trust Center
- **Privacy Overview:** Educational content
- **Encryption Info:** Documents encryption strategy (not implemented)
- **AI Access Explanation:** Explains AI consent system
- **Trust Metrics:** Static scores (privacy: 98%, encryption: 100%, AI: 85%, backup: 95%)

### AI Consent System

```typescript
interface AIConsents {
  analyzeData: boolean      // General data analysis
  analyzeFinance: boolean   // Allow AI to read financial data
  analyzeGoals: boolean     // Allow AI to read goals
  analyzeTasks: boolean     // Allow AI to read tasks
  analyzeWishlist: boolean  // Allow AI to read wishlist
}
```

Consent dapat diubah kapan saja di Settings > Privacy.

### Role Guards

| Guard Type | Implementation |
|------------|---------------|
| **Admin Guard** | `currentUser.username !== "admin"` — simple string check |
| **Auth Guard** | `isLoggedIn` + `isUnlocked` state check in AppWrapper |
| **Feature Guard** | `featureFlags.ENABLE_*` boolean checks |
| **Module Guard** | `moduleFlags.*` FeatureStatus checks |

## Security Gaps & Future Requirements

| Gap | Risk | Required Backend Solution |
|-----|------|---------------------------|
| No real authentication | **Critical** | JWT-based auth with bcrypt password hashing |
| No password hashing | **Critical** | bcrypt/argon2 for password storage |
| No session management | **High** | JWT with refresh tokens, session blacklist |
| No HTTPS enforcement | **High** | TLS termination at Nginx |
| API keys in localStorage | **High** | Backend proxy for external API calls |
| No rate limiting | **Medium** | Rate limiter per user/IP |
| No audit trail for user actions | **Medium** | Server-side activity logging |
| PIN in plain text | **Medium** | PIN hashing with salt |
| No CSRF protection | **Medium** | CSRF tokens for mutation endpoints |
| No XSS sanitization | **Medium** | Input sanitization middleware |
| No CORS policy | **Low** | Strict CORS configuration |
| No SQL injection protection | **Low** | Parameterized queries via Prisma |

## Data Flow Security

```
User Browser (PWA)
    │
    ├── HTTPS ──► Nginx ──► Next.js (Server)
    │                              │
    │                              ├── JWT Auth Guard
    │                              ├── Rate Limiter
    │                              ├── CORS Check
    │                              └── API Router
    │                                    │
    │                                    ├── Validation
    │                                    ├── Authorization (RBAC)
    │                                    ├── Audit Log
    │                                    └── Prisma ORM ──► MySQL
    │
    ├── localStorage (theme, some preferences)
    ├── IndexedDB (encrypted in future)
    └── Service Worker (cache, offline)
```

---

# Section 15: Landing Website Architecture

## Pages Overview

The landing website consists of 6 pages, all under the `/landing/*` route group:

### Home (`/landing`)
- Hero section with headline, subheadline, 2 CTAs
- 6 feature cards (from `landingContent.features`)
- Testimonial highlights carousel
- Philosophy teaser section
- Final CTA section

### Features (`/landing/features`)
- Groups features by category (Productivity, Finance, Collaboration, Privacy, AI Assistance)
- Each feature card: title, description, benefits list with check marks

### Philosophy (`/landing/philosophy`)
- Philosophy cards with icon, title, description
- Animations: staggered fade-in on scroll

### Developer (`/landing/developer`)
- Developer profile card with social links
- Vision statement
- Story behind NEXAI
- Future roadmap

### Download (`/landing/download`)
- Device detection (Android/iOS/Desktop)
- PWA installation flow with 3 modes
- FAQ accordion
- Trust/badge section
- Browser CTA fallback

### Contact (`/landing/contact`)
- Contact links (email, GitHub, LinkedIn, Instagram, WhatsApp)
- Mock contact form (local state, no API)

## CMS System

Admin dapat mengedit konten landing page melalui tab **CMS** di Admin Console (`/admin?tab=cms`).

### Editable Content
| Section | Editable Fields |
|---------|----------------|
| Hero | Headline, subheadline, CTA texts |
| Features | Add/edit/delete feature cards (title, description, category, benefits, image) |
| Philosophies | Add/edit/delete philosophy (title, description, icon, order) |
| Developer | Name, photo, bio, vision, story, roadmap, social links |
| Download | Guide texts per platform, headlines, FAQs, wizard steps |
| Contact | Email, social media links, business email |
| FAQs | Add/edit/delete FAQ (question, answer, order) |
| SEO | Title, description, keywords |
| Testimonials | Add/edit/delete testimonial highlights |

### CMS Implementation
- CMS menggunakan komponen `CMSPage` di `src/components/admin/CMSPage.tsx`
- Perubahan langsung terlihat di landing page (live edit)
- Data disimpan di localStorage dengan key `nexai_landing_content`
- Landing page membaca data melalui `useApp().landingContent`

---

# Section 16: Deployment Architecture

## Infrastructure Diagram

```mermaid
flowchart TD
    subgraph "Production Server (Ubuntu VPS)"
        subgraph "Docker Compose"
            subgraph "nextjs Container"
                A[Next.js Standalone Server\nPort 3000\nNode.js 20 Alpine]
            end
            subgraph "nginx Container"
                B[Nginx Reverse Proxy\nPort 80 → 443\nAlpine Linux]
            end
        end
        subgraph "Volumes"
            C[nginx.conf :/etc/nginx/conf.d/default.conf]
        end
        subgraph "Networks"
            D[nexai-network : bridge]
        end
    end

    E[User Browser] -->|HTTPS :443| B
    B -->|proxy_pass :3000| A
    A --> F[IndexedDB\nClient-side]
    A --> G[External APIs\nCoinGecko, Finnhub, etc.]
    
    B -->|No-Cache| H[sw.js\nService Worker]
    A -->|Generate| H
    
    I[Docker Registry] -->|docker pull| A
    J[GitHub] -->|git push| K[CI/CD]
    K -->|docker build| I
```

## Build Process

```bash
# 1. Install dependencies
npm ci --only=production

# 2. Build Next.js (standalone output)
npm run build
# Output: .next/standalone/ + .next/static/ + public/

# 3. Docker build
docker build -t nexai-nextjs .
```

## Dockerfile (Multi-stage)

### Stage 1: Builder
- Base: `node:20-alpine`
- Install production dependencies only
- Run `npm run build`

### Stage 2: Runner
- Base: `node:20-alpine`
- Copy standalone output, static files, public folder
- Create non-root `nextjs` user (UID 1001)
- Expose port 3000
- Run `node server.js`

## Nginx Configuration

| Setting | Value |
|---------|-------|
| Upstream | `nextjs:3000` |
| Ports | 80 (HTTP), 443 (HTTPS — future) |
| Gzip | Enabled for text assets |
| Body Size Limit | 50 MB |
| Timeout | 120s |
| WebSocket | Upgrade support |
| SW Caching | `no-cache` for `/sw.js` |

## Domain Strategy

| Domain | Purpose |
|--------|---------|
| `nexai.app` (future) | Production application |
| `staging.nexai.app` (future) | Staging environment |
| `api.nexai.app` (future) | Backend API subdomain |
| `admin.nexai.app` (future) | Admin subdomain |

## PWA Installation Flow

```
1. User visits landing page
2. Detect PWA support (serviceWorker + beforeinstallprompt)
3. If supported → show install banner
   ├── Supported browser → "beforeinstallprompt" event captured
   │   └── User clicks "Instal Aplikasi" → native install prompt
   ├── iOS Safari → Show wizard steps (Add to Home Screen)
   └── Unsupported → Show generic guide
4. After install → PWA opens in standalone mode
5. On subsequent visits → App opens in standalone window
```

## PWA Update Flow (with User Interaction)

```
1. App detects new service worker (from updated build)
2. `registration.onupdatefound` fires
3. New SW installs but waits (skipWaiting: false)
4. UI shows "Pembaruan Tersedia" banner
5. User clicks "Perbarui Sekarang" → postMessage { type: "SKIP_WAITING" }
6. New SW activates → controllerchange → page reload
7. User clicks "Nanti Saja" → banner dismissed, SW remains waiting
```

---

# Section 17: Technical Debt & Future Roadmap

## Missing Features

| Feature | Impact | Priority |
|---------|--------|----------|
| **Real Authentication** (login/register) | **Critical** — App simulated saat ini | P0 |
| **Data Persistence for Core Entities** | **Critical** — Data hilang saat reload | P0 |
| **Backend API** | **Critical** — Semua data client-side | P0 |
| **Real Biometric Auth** (WebAuthn) | Medium — Biometric simulated saat ini | P1 |
| **Payment Gateway** | Medium — Hanya UI mock | P1 |
| **Push Notifications** | Medium — Belum ada real-time notification | P1 |
| **Data Encryption** | Medium — Data di localStorage plaintext | P1 |
| **Offline Sync** | Low — Belum ada conflict resolution | P2 |
| **Real-time Collaboration** | Low — Teams fitur terbatas | P2 |
| **Internationalization (i18n)** | Low — Hanya bahasa Indonesia | P2 |
| **Unit Tests** | Low — Tidak ada test coverage | P2 |
| **E2E Tests** | Low — Tidak ada test | P3 |

## Known Limitations

| Limitation | Detail | Workaround |
|------------|--------|------------|
| No React Server Components | Semua halaman `"use client"` | — |
| Large context file | `AppContext.tsx` ~2442 lines | Refactor ke context slices |
| Initial data hardcoded | Mock data di AppContext | Should come from DB |
| No API routes | `src/app/api/` doesn't exist | Need backend |
| Placeholder pages | `/login`, `/register`, `/unlock` | Rendered inline in AppWrapper |
| Notifications disconnected | Page uses local state, not context | Unused context CRUD |
| No error boundaries per page | Only global ErrorTelemetry | — |
| No loading states | Pages render immediately (mock data) | — |
| Hardcoded year 2026 | Finance dashboard | Should be dynamic |
| PIN in plain text | `customPin: "1234"` | Store in hash |

## Frontend Assumptions That Need Backend

1. **Auth:** Username-based role check (`"admin"` string comparison)
2. **Data:** All data exists in memory, no API calls needed
3. **Storage:** localStorage/IndexedDB is sufficient for production
4. **Security:** Client-side checks are enough for role guarding
5. **Session:** No session timeout or token refresh needed
6. **Multi-device:** Single device only, no sync needed
7. **Concurrency:** Single user, no conflict possible
8. **Search:** Client-side filter/sort is sufficient (small datasets)
9. **Pagination:** No pagination needed (limited mock data)
10. **Images:** No image upload/management needed

## Backend Dependencies

Backend developer harus menyediakan:

1. **NestJS / Next.js API Routes** — REST API server
2. **MySQL Database** — Via Prisma ORM
3. **JWT Authentication** — Login/register/session management
4. **RBAC** — Role-based access control
5. **File Upload** — Avatar, goal images, travel photos
6. **Payment Gateway Integration** — Stripe / Midtrans
7. **Email Service** — Password reset, notifications
8. **WebSocket** — Real-time updates, notifications
9. **External API Proxy** — Protect API keys from client exposure
10. **Data Export/Import** — Full data backup and restore

## Future Improvements

### Short-term (Phase 1)
- [ ] Implement real JWT authentication
- [ ] Create backend API with NestJS
- [ ] Set up MySQL + Prisma schema
- [ ] Migrate core entities to database
- [ ] Implement proper RBAC

### Medium-term (Phase 2)
- [ ] Payment gateway integration (Midtrans for Indonesia)
- [ ] Real WebAuthn biometric authentication
- [ ] Push notification system
- [ ] Data encryption at rest
- [ ] Activity log synchronization

### Long-term (Phase 3)
- [ ] Real-time collaboration (WebSocket)
- [ ] Mobile native apps (React Native)
- [ ] AI model fine-tuning from feedback data
- [ ] Public API for third-party integrations
- [ ] Multi-language support
- [ ] Performance optimization (RSC, ISR)

---

> **End of NEXAI Frontend Architecture Documentation — Volume 1**  
> This document should serve as the primary reference for developing the NEXAI Backend (NestJS + MySQL + Prisma).  
> For any questions or clarifications, refer to the source code or contact the frontend development team.
