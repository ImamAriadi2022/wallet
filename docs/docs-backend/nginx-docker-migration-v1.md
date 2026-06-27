# NEXAI OS — Nginx Docker Migration

## Overview

Migrate Nginx from running directly on the VPS host to a dedicated Docker container that is built and deployed via GitHub Actions alongside the Next.js application.

## Old Architecture

```
VPS Host
├── Docker containers
│   ├── mysql (Docker)
│   ├── migrate (Docker, ephemeral)
│   └── nextjs (Docker, port 127.0.0.1:3000)
│
└── Host-level services
    └── nginx (installed via apt, configured at /etc/nginx/)
        ├── sites-available/nexai
        ├── sites-enabled/nexai
        ├── nginx.conf
        └── reloaded via `systemctl reload nginx`
```

Problems:
- Nginx configuration is manual (not Infrastructure as Code)
- Changes require SSH + sudo + systemctl
- No version control for nginx config
- Different environments (dev/production) can diverge
- Rollback requires manual intervention

## New Architecture

```
VPS Host
└── Docker containers
    ├── mysql           (ghcr.io/imamariadi2022/nexai-migrate)
    ├── migrate         (ghcr.io/imamariadi2022/nexai-migrate)
    ├── nextjs          (ghcr.io/imamariadi2022/nexai)
    └── nginx           (ghcr.io/imamariadi2022/nexai-nginx)
                        └── config embedded in image (docker/nginx/nginx.conf)
```

Benefits:
- Everything runs in Docker — no host-level dependencies
- Nginx config is version-controlled in the repository
- Same image is used across all environments
- Deployment is one `docker compose up -d` command
- Rollback is one `docker compose pull && docker compose up -d`

## Files Changed / Created

| File | Change |
|------|--------|
| `docker/nginx/nginx.conf` | **Created** — Canonical nginx configuration |
| `Dockerfile.nginx` | **Created** — Nginx Docker image build |
| `docker-compose.yml` | **Updated** — Nginx uses Dockerfile.nginx build instead of bind mount |
| `docker-compose.production.yml` | **Updated** — Added nginx service from GHCR |
| `docker-compose.preview.yml` | **Created** — Preview environment with same architecture |
| `.github/workflows/deploy.yml` | **Created** — CI/CD pipeline builds & deploys all 3 images |

## Docker Images

| Image | Dockerfile | GHCR Path | Purpose |
|-------|-----------|-----------|---------|
| Next.js | `Dockerfile` (target: runner) | `ghcr.io/imamariadi2022/nexai` | Next.js application server |
| Migration | `Dockerfile` (target: migrate) | `ghcr.io/imamariadi2022/nexai-migrate` | Prisma DB migration + seed |
| Nginx | `Dockerfile.nginx` | `ghcr.io/imamariadi2022/nexai-nginx` | Reverse proxy with config embedded |

## Docker Compose Files

### `docker-compose.yml` (Development)
All services build locally. Nginx uses `Dockerfile.nginx` (not bind mount).

### `docker-compose.production.yml` (Production)
All images pulled from GHCR. Resource limits tuned for production. No bind mounts.

### `docker-compose.preview.yml` (Preview/Staging)
Mirrors production architecture with preview-specific:
- Separate database (`nexai_preview`)
- Lower resource limits
- Seed demo users enabled by default
- Separate Docker network

## GitHub Actions Workflow

File: `.github/workflows/deploy.yml`

Steps:
1. Checkout code
2. Login to GHCR
3. Build & push Nginx image (`nexai-nginx:latest`, `nexai-nginx:$sha`)
4. Build & push Next.js image (`nexai:latest`, `nexai:$sha`)
5. Build & push Migrate image (`nexai-migrate:latest`, `nexai-migrate:$sha`)
6. SSH to VPS → `docker compose pull && docker compose up -d && docker image prune -f`

## Container Networking

All services communicate via Docker internal DNS:
- `nextjs:3000` — Next.js app server
- `mysql:3306` — MySQL database
- `nginx` resolves `nextjs_upstream` → `server nextjs:3000`

No hardcoded IP addresses. No `localhost` references in production config.

## Nginx Configuration

Canonical source: `docker/nginx/nginx.conf`

Three server blocks:
- `nexaios.cloud` — Main domain (landing page)
- `admin.nexaios.cloud` — Admin subdomain
- `app.nexaios.cloud` — App subdomain

Features:
- Gzip compression
- Security headers (X-Frame-Options, HSTS, etc.)
- WebSocket support (Upgrade/Connection headers)
- Rate limiting per endpoint
- 50MB max upload size
- 120s proxy timeouts

## Deployment Flow

### Trigger
Push to `main` or `master`, or manual workflow dispatch.

### Build
GitHub Actions builds 3 images with Docker layer caching.

### Push
All images pushed to GitHub Container Registry.

### Deploy
GitHub Actions SSHes to VPS and runs:
```bash
docker compose pull
docker compose up -d
docker image prune -f
```

No `systemctl`, no `sites-available`, no `nginx -t`.

## Rollback Procedure

```bash
# Revert to previous version
docker compose pull        # Pulls previous images from cache
docker compose up -d       # Restarts with previous version
docker image prune -f      # Clean up new images
```

For a specific version:
```bash
docker compose down
# Edit docker-compose.production.yml to use SHA tags
docker compose up -d
```

## How to Add Nginx Configuration Later

1. Edit `docker/nginx/nginx.conf`
2. Commit and push to `main`
3. GitHub Actions automatically builds and deploys the new nginx image
4. VPS pulls the updated image on next deployment

No manual nginx commands required.

## Migration Notes

### Before (Host Nginx)
```bash
# Check current config
sudo nginx -t
sudo systemctl reload nginx
```

### After (Docker Nginx)
```bash
docker compose pull
docker compose up -d
```

### VPS Requirements After Migration
- Docker Engine ✓
- Docker Compose ✓
- SSH access ✓
- ~~/etc/nginx~~ ✗ (no longer needed)
- ~~systemctl~~ ✗ (no longer needed)
- ~~sites-available/sites-enabled~~ ✗ (no longer needed)

## Verification Checklist

- [ ] Landing page (`nexaios.cloud/`) loads correctly
- [ ] User PWA (`app.nexaios.cloud/`) loads correctly
- [ ] Admin PWA (`admin.nexaios.cloud/`) loads correctly
- [ ] API endpoints return 200
- [ ] WebSocket upgrade header present
- [ ] Gzip compression working (`Content-Encoding: gzip`)
- [ ] Security headers present (`X-Frame-Options: DENY`, etc.)
- [ ] Rate limiting active on auth endpoints
- [ ] File uploads up to 50MB work
- [ ] Static assets served with cache headers
- [ ] Service worker (`/sw.js`) reachable
- [ ] PWA manifest (`/manifest.json`) returns correct subdomain-specific content
