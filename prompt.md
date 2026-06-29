# Phase 2 — Architectural Refactor (App Wrapper, Navigation & Context)

## Objective

Lakukan refactor arsitektur frontend secara menyeluruh.

Fokus Phase 2 hanya pada:

- AppWrapper
- Navbar
- Context
- Layout Composition
- Provider Composition
- Workspace Architecture

Jangan mengubah:

- Business Logic
- API
- Database
- Prisma
- DTO
- Zod
- Repository
- Design System

Target utama adalah menghilangkan komponen raksasa, provider nesting yang berlebihan, dan memperjelas tanggung jawab setiap layer.

---

# Current Problems

Saat ini ditemukan:

- AppWrapper terlalu besar
- Navbar terlalu besar
- Context terlalu banyak
- Provider bersarang terlalu dalam
- State bercampur
- Layout menangani terlalu banyak pekerjaan
- Navigation menangani business logic
- Context digunakan sebagai global state untuk semua hal

Semua harus direfactor.

---

# AppWrapper Refactor

AppWrapper tidak boleh lagi menjadi "God Component".

Saat ini AppWrapper menangani:

Authentication

PIN

Workspace

Campaign

Loading

Navigation

Permission

Provider

Initialization

Responsive

Layout

State

Semua harus dipisahkan.

---

Target:

```

AppWrapper

↓

BootstrapProvider

↓

AppInitializer

↓

AuthGate

↓

PinGate

↓

PermissionGate

↓

WorkspaceRouter

↓

AppShell

↓

Feature Layout

```

Setiap layer hanya memiliki satu tanggung jawab.

---

# Bootstrap Layer

Buat layer bootstrap.

Contoh:

```

BootstrapProvider

```

Bertugas:

- Initialize Theme
- Initialize Session
- Initialize Locale
- Initialize Storage
- Initialize Config

Tidak boleh mengandung UI.

---

# AppInitializer

Layer ini hanya bertugas:

- Load User
- Load Preference
- Load Workspace
- Load Cached Data

Setelah selesai:

↓

render App.

---

# AuthGate

Bertugas hanya:

- Login Check
- Refresh Token
- Session Check

Tidak boleh mengandung:

PIN

Workspace

Permission

Navigation

---

# PinGate

Pisahkan PIN Unlock.

Jangan digabung dengan Auth.

Flow:

Login

↓

Authenticated

↓

PIN

↓

Workspace

---

# PermissionGate

Pisahkan:

Role

Permission

Workspace Access

Admin Access

Feature Access

Menjadi satu layer.

---

# Workspace Router

Bertugas menentukan:

Marketing

↓

Landing

↓

User Workspace

↓

Admin Workspace

↓

Unauthorized

↓

404

Tidak boleh menangani UI.

---

# AppShell

AppShell hanya bertugas merakit:

Sidebar

Navbar

Content

Bottom Navigation

Floating Action Button

Dialog Host

Toast Host

Tidak boleh ada business logic.

---

# Navbar Refactor

Navbar terlalu besar.

Pecah menjadi:

Navbar

↓

NavbarLogo

NavbarWorkspace

NavbarSearch

NavbarAction

NavbarNotification

NavbarProfile

NavbarSettings

NavbarBreadcrumb

NavbarUserMenu

NavbarAdminMenu

NavbarMobileMenu

NavbarTabletMenu

NavbarDesktopMenu

Setiap komponen maksimal ±150 baris.

---

# Mobile Navigation

Pisahkan:

BottomNavigation

↓

NavigationItem

↓

NavigationIndicator

↓

NavigationBadge

↓

NavigationAnimation

Jangan satu file.

---

# Sidebar

Sidebar dipisah menjadi:

Sidebar

↓

SidebarHeader

SidebarWorkspace

SidebarMenu

SidebarCategory

SidebarFooter

SidebarProfile

SidebarCollapse

---

# Context Refactor

Audit seluruh Context.

Pisahkan berdasarkan Domain.

Jangan menggunakan satu Context besar.

---

Target:

AuthContext

WorkspaceContext

ThemeContext

SettingsContext

NotificationContext

CampaignContext

FinanceContext

TravelContext

WishlistContext

AgendaContext

TaskContext

AIContext

AdminContext

PermissionContext

Masing-masing hanya mengelola state miliknya.

---

# Context Rules

Context hanya boleh:

State

Reducer

Actions

Provider

Tidak boleh:

Fetch API

Business Logic

Transform Data

Validation

Repository

Prisma

---

# Custom Hook

Setiap Context memiliki hook sendiri.

Misalnya:

```

useAuth()

useFinance()

useTravel()

useWorkspace()

useSettings()

```

Komponen tidak boleh langsung memanggil Context.

---

# Provider Composition

Saat ini provider terlalu panjang.

Target:

```

AppProviders

↓

ThemeProvider

↓

AuthProvider

↓

SettingsProvider

↓

WorkspaceProvider

↓

NotificationProvider

↓

Feature Providers

```

Buat file:

```

AppProviders.tsx

```

Root Layout cukup:

```tsx
<AppProviders>
    {children}
</AppProviders>
```

---

# Provider Lazy Loading

Provider feature tidak boleh langsung dimuat.

Misalnya:

FinanceProvider

baru dimuat saat user masuk Finance.

TravelProvider

baru dimuat saat masuk Travel.

WishlistProvider

baru dimuat saat masuk Wishlist.

Gunakan lazy composition.

---

# State Rules

Global State hanya untuk:

Authentication

Theme

Locale

Permission

Workspace

Semua state feature dipindahkan ke provider feature.

---

# Layout Refactor

Pisahkan:

Admin Layout

↓

Admin Shell

↓

Admin Navbar

↓

Admin Sidebar

↓

Admin Content

User Layout

↓

User Shell

↓

User Navbar

↓

User Bottom Navigation

↓

User Content

Marketing Layout

↓

Landing

↓

Public Navbar

↓

Public Footer

Jangan saling berbagi layout.

---

# Folder Structure

Target:

```

src/

layouts/

marketing/

user/

admin/

shell/

AppShell.tsx

AdminShell.tsx

UserShell.tsx

providers/

AppProviders.tsx

contexts/

auth/

workspace/

settings/

theme/

finance/

travel/

agenda/

wishlist/

admin/

hooks/

useAuth.ts

useWorkspace.ts

useFinance.ts

...

components/

navigation/

navbar/

sidebar/

bottom-navigation/

```

---

# Performance

Tambahkan:

React.memo

useMemo

useCallback

lazy()

dynamic()

hanya bila memang diperlukan.

Jangan memo semuanya.

Gunakan berdasarkan profiling.

---

# Dependency Rules

Komponen tidak boleh saling mengimpor secara melingkar.

Layout tidak boleh mengakses Context secara langsung kecuali Context global.

Navbar tidak boleh mengetahui detail Finance.

Sidebar tidak boleh mengetahui detail Travel.

Workspace menentukan semuanya.

---

# File Size Rules

Target:

Component

≤200 line

Context

≤250 line

Provider

≤200 line

Hook

≤150 line

Layout

≤200 line

Jika lebih,

pecah lagi.

---

# Documentation

Buat:

docs-frontend/architecture-phase2.md

Berisi:

- App Architecture
- Layer Diagram
- Provider Diagram
- Context Diagram
- Navigation Diagram
- AppShell Diagram
- Workspace Flow
- Authentication Flow
- PIN Flow
- Provider Composition
- Folder Structure
- Before vs After
- Migration Summary

---

# Important Rules

Jangan menjalankan Build.

Jangan menjalankan Docker.

Jangan mengubah API.

Jangan mengubah DTO.

Jangan mengubah Prisma.

Jangan mengubah Repository.

Jangan mengubah Database.

Jangan mengubah Business Logic.

Jangan menghapus fitur.

Pastikan seluruh perilaku aplikasi tetap sama.

Fokus hanya pada refactor arsitektur agar kode menjadi modular, mudah dipelihara, scalable, dan sesuai praktik enterprise.