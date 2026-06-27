# NEXAI OS — Routing Architecture Documentation

## Overview

| Route | Subdomain | PWA | Auth Required | Content |
|-------|-----------|-----|---------------|---------|
| `/` → `/landing` | nexaios.cloud | ❌ | No | Marketing landing page |
| `/workspace` | app.nexaios.cloud | ✅ User PWA | Yes | User dashboard & apps |
| `/admin` | admin.nexaios.cloud | ✅ Admin PWA | Yes | Admin console |
| `/login` | app.nexaios.cloud | — | No | User login page |
| `/admin/login` | admin.nexaios.cloud | — | No | Admin login page |

## Subdomain Routing

Three subdomains served by one Next.js instance via nginx reverse proxy:

```
User:      app.nexaios.cloud      → Next.js (same origin)
Admin:     admin.nexaios.cloud    → Next.js (same origin)
Main:      nexaios.cloud          → Next.js (serves landing)
```

### How it works

1. All subdomains proxy to the same `nextjs:3000` container
2. nginx preserves the original `Host` header via `proxy_set_header Host $host`
3. `src/app/page.tsx` reads the `Host` header and redirects:
   - `admin.*` → `/admin`
   - `app.*` → `/workspace`
   - others → `/landing`
4. `src/app/manifest.ts` reads the `Host` header and serves different PWA manifests:
   - `admin.*` → Admin PWA (name: "Nexai Admin", icons: admin-icon-*.svg)
   - others → User PWA (name: "Nexai", icons: icon-*.png)

## Authentication Flow

### New User (First Visit)

1. Visits `nexaios.cloud` → redirect to `/landing`
2. Clicks "Masuk" → navigates to `/login`
3. Sees login page with user branding (logonexai.webp)
4. Registers via form → calls `registerUser()` API
5. On success → `login()` called → redirects to `/workspace`

### Returning User (Expired Session)

1. Visits `app.nexaios.cloud` → redirect to `/workspace` → redirect to `/login`
2. Sees login page with user branding
3. Logs in via form → calls `loginUser()` API → calls `login()`
4. Redirects to `/workspace`

### Returning User (Valid Session + PIN)

1. Visits `app.nexaios.cloud` → redirect to `/workspace`
2. AuthContext validates JWT → `isLoggedIn=true, isUnlocked=false`
3. AppWrapper shows PIN unlock screen (no `/login` page needed)
4. User enters PIN → dashboard

### Admin Login

1. Visits `admin.nexaios.cloud` → redirect to `/admin` → redirect to `/admin/login`
2. Sees admin login page with admin branding (logoAdmin.png)
3. Logs in → calls `loginUser()` → calls `login()` with role `"admin"`
4. Redirects to `/admin` — admin console

## Login Pages

| Page | Route | Branding | Redirects To |
|------|-------|----------|-------------|
| User Login | `/login` | `/assets/logonexai.webp` | `/workspace` |
| Admin Login | `/admin/login` | `/assets/logoAdmin.png` | `/admin` |

Both pages use the shared `AuthForm` component (`src/components/AuthForm.tsx`).

## Public Routes (No Auth Required)

- `/landing*` — Marketing pages (home, features, philosophy, developer, download, contact)
- `/trust` — Trust Center
- `/travel/share/*` — Shared trip pages
- `/login` — User login
- `/register` — User register
- `/forgot-password` — Password recovery
- `/admin/login` — Admin login

## File Structure

```
src/app/
├── page.tsx                        # Root: subdomain-aware redirect
├── manifest.ts                     # PWA manifest (per-subdomain)
├── login/page.tsx                  # User login page
├── (marketing)/landing/            # Landing pages (public)
├── (user)/workspace/               # User PWA (login required)
├── (admin)/admin/
│   ├── page.tsx                    # Admin console (login required)
│   ├── login/page.tsx              # Admin login page
│   ├── dashboard/                  # Admin dashboard
│   └── ...                         # Other admin features
├── api/
│   ├── (shared)/auth/              # Auth API endpoints
│   ├── (shared)/health/            # Health check
│   ├── (user)/                     # User API endpoints
│   └── (admin)/admin/              # Admin API endpoints
└── layout.tsx                      # Root layout
```

## nginx Configuration

See `nginx.conf` for three server blocks:
- `server_name nexaios.cloud` — Main domain (landing)
- `server_name admin.nexaios.cloud` — Admin subdomain
- `server_name app.nexaios.cloud` — App subdomain

All proxy to `nextjs:3000` with proper Host header forwarding, WebSocket support, and rate limiting.

## PWA Configuration

| Property | User PWA | Admin PWA |
|----------|----------|-----------|
| Name | Nexai | Nexai Admin |
| Short Name | Nexai | Nexai Admin |
| Start URL | `/workspace` | `/admin/login` |
| Icons | `icon-*.png` | `admin-icon-*.svg` |
| Background | `#09090b` | `#09090b` |
| Theme | `#7c3aed` | `#7c3aed` |

Both PWAs are served by the same service worker (`/sw.js`) but on different origins (subdomains), so they are isolated by the browser.
