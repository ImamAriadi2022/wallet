# Design System Architecture

## Folder Structure

```
src/design-system/
├── index.ts                    # Re-export semua domain
├── admin/                      # Admin Design System
│   ├── index.ts
│   ├── theme/
│   │   ├── colors.ts           # Semantic color tokens
│   │   ├── spacing.ts          # Spacing scale
│   │   ├── radius.ts           # Border radius tokens
│   │   ├── typography.ts       # Typography scale
│   │   ├── shadows.ts          # Shadow tokens
│   │   └── z-index.ts          # Z-index layers
│   ├── layouts/
│   │   ├── AdminLayout.tsx     # Main admin layout (sidebar + navbar)
│   │   ├── AdminDesktopLayout.tsx
│   │   └── AdminMobileLayout.tsx
│   ├── responsive/
│   │   ├── breakpoints.ts      # Breakpoint constants + responsive utilities
│   │   └── useResponsive.ts    # Hook: detect screen size
│   └── styles/
│       ├── buttons.ts          # Button style presets
│       ├── cards.ts            # Card style presets
│       ├── forms.ts            # Form & input style presets
│       ├── tables.ts           # Table style presets
│       ├── dialogs.ts          # Dialog & drawer style presets
│       ├── navbar.ts           # Navbar style presets
│       └── sidebar.ts          # Sidebar style presets
│
├── user/                       # User Design System
│   ├── index.ts
│   ├── theme/                  # (sama seperti admin, nilai beda)
│   ├── layouts/
│   ├── responsive/
│   └── styles/
│       ├── buttons.ts
│       ├── cards.ts
│       ├── forms.ts
│       ├── inputs.ts           # Currency, amount, search inputs
│       ├── lists.ts            # List, menu, tab variants
│       └── modal.ts            # Modal, sheet, bottom sheet
│
└── shared/
    ├── index.ts
    ├── animations/             # Shared animation presets
    ├── icons/                  # Shared icon definitions
    ├── utilities/
    │   └── cn.ts               # cn() — clsx + tailwind-merge
    ├── tokens/
    │   └── index.ts            # Transitions, opacity, gradients
    └── constants/
        └── index.ts            # App-wide constants (sizes, limits)
```

## Component Structure

```
src/components/
├── shared/                     # Digunakan oleh admin & user
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   └── index.ts
├── admin/                      # Khusus admin
│   └── (AdminSidebar, DataTable, dll)
└── user/                       # Khusus user
    └── (WalletCard, GoalCard, dll)
```

---

## Cara Menambah Warna Baru

### 1. CSS Variable (existing system)
Di `src/styles/theme-light.css` dan `theme-dark.css`:
```css
--nama-token: #nilai;
```

### 2. Mapping ke Tailwind v4
Di `src/app/global.css`:
```css
@theme {
  --color-nama-token: var(--nama-token);
}
```

### 3. TypeScript semantic token
Di `src/design-system/admin/theme/colors.ts` atau `user/theme/colors.ts`:
```ts
export const colors = {
  namaToken: {
    bg: "bg-nama-token",
    text: "text-nama-token",
  },
}
```

---

## Cara Membuat Component Baru

1. Jika digunakan admin **dan** user → `src/components/shared/`
2. Jika khusus admin → `src/components/admin/`
3. Jika khusus user → `src/components/user/`

Format komponen:
```tsx
"use client"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/admin/theme/colors"

export function MyComponent({ className }: { className?: string }) {
  return <div className={cn("base-class", colors.primary.bg, className)} />
}
```

---

## Cara Membuat Variant Baru

Untuk komponen dengan variant (Button, Card, dll):

1. Tambah variant type:
```ts
type MyVariant = "default" | "outline" | "ghost"
```

2. Tambah variant style map:
```ts
const variantStyles: Record<MyVariant, string> = {
  default: colors.primary.bg,
  outline: `border ${colors.primary.border}`,
  ghost: colors.primary.text,
}
```

3. Gunakan `cn()` untuk merge:
```tsx
className={cn(variantStyles[variant], className)}
```

---

## Cara Membuat Responsive Layout

```tsx
import { useResponsive } from "@/design-system/admin/responsive/useResponsive"

function Component() {
  const { isMobile, isTablet, isDesktop } = useResponsive()

  if (isMobile) return <MobileView />
  if (isTablet) return <TabletView />
  return <DesktopView />
}
```

Atau pakai responsive utility classes:
```tsx
import { responsive } from "@/design-system/admin/responsive/breakpoints"

// Gunakan class string langsung
<div className={responsive.hideMobile} />  // hidden di mobile, flex di tablet+
<div className={responsive.stack} />       // flex-col mobile, flex-row tablet+
```

---

## Aturan Penggunaan Design System

### WAJIB
- ✅ Semua warna dari `theme/colors.ts`
- ✅ Semua typography dari `theme/typography.ts`
- ✅ Semua spacing dari `theme/spacing.ts`
- ✅ Semua radius dari `theme/radius.ts`
- ✅ Semua shadow dari `theme/shadows.ts`
- ✅ Gunakan `cn()` untuk merge class
- ✅ Komponen reusable di `src/components/shared/`
- ✅ Komponen spesifik di `components/admin/` atau `components/user/`

### LARANGAN
- ❌ `bg-violet-500`, `text-red-600` langsung di JSX
- ❌ `text-xs`, `text-lg`, `p-4`, `m-2` langsung di JSX
- ❌ `rounded-lg`, `shadow-md` langsung di JSX
- ❌ Styling inline (`style={{}}`)
- ❌ Import komponen dari folder yang salah

---

## Dark Mode

Design system mendukung dark mode via CSS variables:

- Light: `src/styles/theme-light.css`
- Dark: `src/styles/theme-dark.css`

Toggle class `.dark` di `<html>` untuk switch theme.

Semua warna menggunakan semantic token yang sudah include dark variant:
```ts
colors.surface.DEFAULT // "bg-white dark:bg-zinc-900"
colors.text.primary     // "text-zinc-900 dark:text-zinc-100"
```

---

## Best Practice

1. **cn() selalu** — gunakan `cn()` dari `@/design-system/shared/utilities/cn` untuk menggabungkan kelas
2. **Theme first** — semua style harus bersumber dari theme files
3. **Variant-based** — komponen pakai props `variant` bukan conditional classes inline
4. **No inline styles** — kecuali dynamic values (seperti progress bar width)
5. **Consistent imports** — import dari `@/design-system/...` bukan dari relative path
6. **Responsive via hook** — gunakan `useResponsive()` daripada window checks manual

---

## Dependency Diagram

```
global.css (@theme + CSS variables ← theme-*.css)
    ↓
design-system/*.ts (semantic class names ← theme files)
    ↓
components/*.tsx (cn() + style objects ← design-system)
    ↓
pages/*.tsx (components ← components)
```

---

## Migration Strategy

1. Buat design system files (done ✅)
2. Buat base shared components (done ✅)
3. Migrasi halaman satu per satu:
   - Ganti `bg-violet-600` → `colors.primary.bg`
   - Ganti `text-sm font-semibold` → `typography.title.small`
   - Ganti `rounded-lg` → `radius.card`
   - Ganti `p-4` → `spacing.md`
4. Pindahkan komponen ke folder yang sesuai
5. Hapus duplikasi styling

TARGET: Tidak boleh ada Tailwind utility class langsung di JSX page components.
