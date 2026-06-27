# Refactor Design System Architecture — Centralized Styling (Admin & User)

## Tujuan

Melakukan refactor total terhadap sistem styling agar seluruh aplikasi menggunakan **Design System yang terpusat**, konsisten, scalable, dan mudah dipelihara.

Fokus utama bukan mengubah tampilan visual, tetapi menyatukan seluruh source styling sehingga seluruh halaman menggunakan satu sistem yang sama.

Jangan mengubah business logic.

Jangan mengubah routing.

Jangan mengubah API.

Jangan mengubah struktur database.

Refactor hanya pada arsitektur styling.

---

# Objective

Pisahkan styling menjadi dua domain utama:

* User Design System
* Admin Design System

Masing-masing memiliki dukuran:

* Mobile
* Tablet
* Desktop

Semua komponen harus mengambil style dari design system tersebut.

Tidak boleh ada lagi styling yang tersebar di berbagai halaman.

---

# Target Folder Structure

```
src/
│
├── design-system/
│
├── admin/
│   ├── theme/
│   │     colors.ts
│   │     spacing.ts
│   │     radius.ts
│   │     typography.ts
│   │     shadows.ts
│   │     z-index.ts
│   │
│   ├── layouts/
│   │     AdminLayout.tsx
│   │     AdminDesktopLayout.tsx
│   │     AdminMobileLayout.tsx
│   │
│   ├── responsive/
│   │     breakpoints.ts
│   │     useResponsive.ts
│   │
│   ├── styles/
│   │     buttons.ts
│   │     cards.ts
│   │     forms.ts
│   │     tables.ts
│   │     dialogs.ts
│   │     navbar.ts
│   │     sidebar.ts
│   │
│   └── index.ts
│
├── user/
│   ├── theme/
│   │     colors.ts
│   │     spacing.ts
│   │     radius.ts
│   │     typography.ts
│   │     shadows.ts
│   │     z-index.ts
│   │
│   ├── layouts/
│   │     UserLayout.tsx
│   │     UserDesktopLayout.tsx
│   │     UserMobileLayout.tsx
│   │
│   ├── responsive/
│   │     breakpoints.ts
│   │     useResponsive.ts
│   │
│   ├── styles/
│   │     buttons.ts
│   │     cards.ts
│   │     forms.ts
│   │     inputs.ts
│   │     lists.ts
│   │     modal.ts
│   │
│   └── index.ts
│
└── shared/
    ├── animations/
    ├── icons/
    ├── utilities/
    ├── tokens/
    └── constants/
```

---

# Styling Rules

Semua warna harus berasal dari:

```
theme/colors.ts
```

Tidak boleh lagi menggunakan:

```
bg-violet-500
text-red-500
bg-zinc-900
```

langsung di halaman.

Gunakan semantic color.

Contoh:

```
primary
secondary
surface
background
success
warning
danger
muted
border
```

---

# Typography

Seluruh typography harus berasal dari:

```
theme/typography.ts
```

Misalnya:

```
displayLarge
displayMedium

headlineLarge
headlineMedium

titleLarge
titleMedium

bodyLarge
bodyMedium

labelLarge
caption
```

Tidak boleh ada:

```
text-xs
text-sm
text-lg
text-3xl
```

yang ditulis langsung.

---

# Spacing

Seluruh margin dan padding berasal dari:

```
spacing.ts
```

Contoh:

```
xs
sm
md
lg
xl
2xl
3xl
```

Tidak boleh lagi menggunakan:

```
p-2
p-4
p-8
m-5
gap-7
```

langsung di halaman.

---

# Radius

Semua border radius berasal dari:

```
radius.ts
```

---

# Shadows

Semua shadow berasal dari:

```
shadows.ts
```

---

# Breakpoints

Buat breakpoint yang konsisten.

```
mobile
tablet
desktop
wide
```

Gunakan hook:

```
useResponsive()
```

supaya seluruh aplikasi memiliki perilaku responsive yang sama.

---

# Layout Separation

Admin memiliki layout sendiri.

User memiliki layout sendiri.

Masing-masing memiliki:

Desktop

Tablet

Mobile

Tidak boleh saling berbagi layout.

---

# Shared Component Rules

Komponen yang digunakan oleh kedua aplikasi dipindahkan ke:

```
src/components/shared
```

Misalnya:

Button

Input

Dialog

Card

Avatar

Badge

Spinner

Tooltip

Dropdown

Loading

Skeleton

Toast

---

# Admin Component Rules

Komponen khusus admin dipindahkan ke:

```
src/components/admin
```

Misalnya:

DataTable

AdminSidebar

AdminNavbar

DashboardCard

AnalyticsCard

PermissionTable

UserManagementTable

---

# User Component Rules

Komponen khusus user dipindahkan ke:

```
src/components/user
```

Misalnya:

WalletCard

GoalCard

TravelCard

FinanceCard

WishlistCard

ExpenseChart

---

# Tailwind Rules

Gunakan Tailwind hanya sebagai utility engine.

Jangan menjadikan Tailwind sebagai source of truth.

Source of truth tetap berada pada design system.

---

# Reusable Variant

Button menggunakan variant:

```
primary

secondary

ghost

outline

danger

success

warning
```

Card menggunakan variant.

Input menggunakan variant.

Dialog menggunakan variant.

Tidak boleh ada styling inline.

---

# Dark Mode

Design system harus mendukung Dark Mode.

Seluruh warna menggunakan semantic token.

Tidak boleh hardcoded.

---

# Output

Lakukan audit seluruh project.

Identifikasi seluruh styling yang duplikat.

Pindahkan ke Design System.

Perbaiki import.

Hilangkan duplikasi.

Pastikan seluruh halaman masih memiliki tampilan yang sama setelah refactor.

---

# Documentation

Buat dokumentasi lengkap:

docs-frontend/design-system.md

Berisi:

* Struktur folder
* Cara menambah warna baru
* Cara membuat component baru
* Cara membuat variant baru
* Cara membuat responsive layout
* Aturan penggunaan design system
* Larangan hardcode style
* Best Practice
* Dependency diagram antar design system
* Migration summary (sebelum vs sesudah)

---

Jangan menjalankan build.

Jangan mengubah business logic.

Jangan mengubah API.

Jangan mengubah routing.

Jangan menghapus fitur.

Fokus hanya pada refactor Design System agar seluruh styling menjadi terpusat, modular, konsisten, reusable, dan mudah dikembangkan di masa depan.
