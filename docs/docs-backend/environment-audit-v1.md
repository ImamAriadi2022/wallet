# Environment Audit — Phase 13.6 M13

## Files Found

| File | Path | Gitignored? |
|------|------|-------------|
| `.env` | `C:\programming\wallet\.env` | ❌ NOT gitignored |
| `.env.local` | `C:\programming\wallet\.env.local` | ✅ Yes |
| `.env.example` | `C:\programming\wallet\.env.example` | N/A (template) |
| `.env.local.example` | `C:\programming\wallet\.env.local.example` | N/A (template) |
| `.env.production.example` | `C:\programming\wallet\.env.production.example` | N/A (template) |
| `.env.production` | Does NOT exist | N/A |

## Secrets Analysis

| Secret | Location | Exposure |
|--------|----------|----------|
| DB password `nexai` | `.env`, `.env.local` | LOW — placeholder, dev only |
| JWT_SECRET placeholder | `.env`, `.env.local` | LOW — `your-super-secret-jwt-key` |
| JWT refresh secret placeholder | `.env`, `.env.local` | LOW — placeholder |
| AI API keys (Gemini, Deepseek, Grok) | `AppContext.tsx:573-577` | **HIGH** — in client-side source |
| Hardcoded JWT fallback | `auth.service.ts:14`, `auth.guard.ts:5` | **CRITICAL** |

## CRITICAL: JWT Hardcoded Fallback

Both `auth.service.ts` and `auth.guard.ts` have:
```typescript
const JWT_SECRET = process.env.JWT_SECRET || 'default-jwt-secret-key-12345'
```
If `JWT_SECRET` env var is missing in production, ANY JWT signed with `'default-jwt-secret-key-12345'` will be accepted. This is a **critical security vulnerability**.

## Missing Variables

| Variable | `.env` | `.env.local` | `.env.production.example` |
|----------|--------|---------------|--------------------------|
| `DATABASE_URL` | ✅ | ✅ | ✅ |
| `JWT_SECRET` | ✅ | ✅ | ✅ |
| `JWT_REFRESH_SECRET` | ✅ | ✅ | ✅ |
| `APP_ENV` | ✅ | ✅ | ✅ |
| `NEXT_PUBLIC_APP_URL` | ❌ | ✅ | ✅ |
| `NODE_ENV` | ❌ | ❌ | ✅ |
| `APP_URL` | ❌ | ❌ | ✅ |

## Recommendations

| Priority | Action |
|----------|--------|
| CRITICAL | Remove hardcoded JWT fallback in auth.service.ts and auth.guard.ts |
| HIGH | Remove AI API keys from AppContext.tsx — use env vars instead |
| HIGH | Add `.env` to `.gitignore` |
| MEDIUM | Create `.env.production` for deployment |
| LOW | Add missing `NODE_ENV` and `APP_URL` to dev env files |
