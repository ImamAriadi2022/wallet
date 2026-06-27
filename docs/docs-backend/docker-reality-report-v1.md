# Docker Reality Report — Phase 13.6 M7

## Build Result: ❌ FAILED

### Cause
`Dockerfile` line 6 uses `npm ci --only=production` which only installs production dependencies. The `npm run build` command (line 9) requires devDependencies (TypeScript, types, ESLint, etc.). Build times out at `npm ci`.

### Critical Bugs

| Bug | File | Fix |
|-----|------|-----|
| `--only=production` flag | Dockerfile:6 | Change to `npm ci` (no flag) |
| Node 20 vs Prisma 22 | Dockerfile:1 | Bump to `node:22-alpine` (Prisma streaming requires >=22) |
| `wget` not installed | Dockerfile:31 | Add `apk add --no-cache wget` or use `node` fetch |
| Hardcoded MySQL password | docker-compose.yml:59 | Use env vars `${MYSQL_ROOT_PASSWORD}` |

### Dockerfile Analysis

| Aspect | Status |
|--------|--------|
| Multi-stage build | ✅ Correctly separated (builder → runner) |
| Standalone output | ✅ `next.config.ts` has `output: "standalone"` |
| Non-root user | ✅ `USER nextjs` after `adduser` |
| No secrets baked | ✅ Clean Dockerfile |
| Health check | ⚠️ Uses `wget` — may not exist in Alpine |

### docker-compose.yml Analysis

| Service | Healthcheck | Memory | CPU | Ports |
|---------|------------|--------|-----|-------|
| nextjs | `wget /api/health/live` | 512m | 1.0 | internal 3000 |
| nginx | `wget /api/health/live` | 128m | 0.5 | 80:80, 443:443 |
| mysql | `mysqladmin ping` | 2g | 2.0 | 3306:3306 |

### Recommendations
1. Fix Dockerfile: remove `--only=production`, bump to `node:22-alpine`, install wget
2. Rebuild with 15-minute timeout
3. Remove hardcoded passwords from compose files
4. Set `NODE_ENV=production` in runner stage
