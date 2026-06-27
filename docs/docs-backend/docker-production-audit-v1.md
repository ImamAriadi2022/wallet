# Docker Production Audit — v1

## Dockerfile Audit

| Check | Status | Notes |
|-------|--------|-------|
| Multi-stage build | ✅ PASS | builder → runner |
| Non-root user | ✅ PASS | `nextjs` user with uid 1001 |
| Image size optimisation | ⚠️ PASS | Uses `node:20-alpine`, but `npm ci --only=production` in builder stage includes all devDeps |
| Layer caching | ✅ PASS | package*.json copied before source |
| Build args | ❌ FAIL | No `NEXT_PUBLIC_*` build args — env vars injected at runtime via Docker Compose |
| Healthcheck in Dockerfile | ❌ FAIL | No `HEALTHCHECK` instruction in Dockerfile (handled in docker-compose) |

**Recommendations**:
- Add `HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD node -e "fetch('http://localhost:3000/api/health/live')"`
- Add build-time `ARG` for public environment variables

## Docker Compose Audit

| Check | Status | Notes |
|-------|--------|-------|
| Restart policy | ✅ PASS | `unless-stopped` on all services |
| Healthcheck (nextjs) | ❌ FAIL | No healthcheck defined for `nextjs` service |
| Healthcheck (mysql) | ❌ FAIL | No healthcheck defined for `mysql` service |
| Named volumes | ✅ PASS | `mysql-data` volume for persistence |
| Networks | ✅ PASS | Custom `nexai-network` bridge |
| Resource limits | ❌ FAIL | No `mem_limit` or `cpus` constraints |
| depends_on | ✅ PASS | `nginx` depends on `nextjs` |
| Port mapping | ✅ PASS | 3306:3306, 80:80, 443:443 |

**Recommendations**:
- Add healthchecks:
  ```yaml
  healthcheck:
    test: ["CMD", "node", "-e", "fetch('http://localhost:3000/api/health/live')"]
    interval: 30s
    timeout: 5s
    retries: 3
    start_period: 15s
  ```
- Add resource limits: `mem_limit: 512m` for nextjs, `mem_limit: 1g` for mysql

## Nginx Audit

| Check | Status | Notes |
|-------|--------|-------|
| Security headers | ❌ FAIL | No headers set at Nginx level (handled by Next.js middleware) |
| Rate limiting | ❌ FAIL | No `limit_req` zone configured |
| Timeouts | ✅ PASS | proxy_read_timeout 120s, proxy_send_timeout 120s |
| Gzip compression | ✅ PASS | Enabled with text/image/json types |
| SSL/TLS | ❌ FAIL | No SSL configuration (listen 80 only) |
| Request body size | ✅ PASS | client_max_body_size 50M |
| Upstream config | ✅ PASS | Single upstream `nextjs:3000` |

**Recommendations**:
- Add security headers at Nginx level (redundant protection):
  ```nginx
  add_header X-Frame-Options "DENY" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  ```
- Add rate limiting:
  ```nginx
  limit_req_zone $binary_remote_addr zone=login:10m rate=5r/s;
  limit_req zone=login burst=10 nodelay;
  ```
- Add SSL configuration for production

## Current Status

| Area | Score |
|------|-------|
| Dockerfile | 3/5 ✅ |
| Docker Compose | 3/6 ✅ |
| Nginx | 3/6 ✅ |
| **Overall** | **9/17 ⚠️** |

## Recommendations Summary

1. **Critical**: Add healthchecks to docker-compose.yml for nextjs & mysql
2. **Critical**: Add SSL/TLS to Nginx (Let's Encrypt)
3. **High**: Add resource limits to prevent OOM
4. **High**: Add rate limiting to Nginx
5. **Medium**: Add security headers at Nginx level
6. **Medium**: Add HEALTHCHECK instruction in Dockerfile
7. **Low**: Add build args for public env vars
