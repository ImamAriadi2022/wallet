# VPS Real Deployment Report v1

## Environment

| Attribute | Value |
|-----------|-------|
| Hostname | server2.imam.id |
| OS | Ubuntu 22.04.1 LTS (Jammy) |
| Kernel | 5.15.0-46-generic |
| Public IP | 103.247.8.213 |
| Docker | 29.6.0 |
| Docker Compose | v5.1.4 |
| RAM | 1 GB |
| Swap | 2 GB |
| CPU | 1 Core |
| Nginx | active (native) |

## Deployment Steps

### Step 1: Repository
- Repository already cloned at `/root/nexai/wallet`
- Branch: default
- Verified: ✅

### Step 2: Environment Configuration
- Created `.env.production` from `.env.production.example`
- JWT secrets generated via `openssl rand -base64 32`
- Database credentials configured
- APP_URL set to `http://103.247.8.213`
- Verified: ✅

### Step 3: Docker Build
- Command: `docker compose --env-file .env.production -f docker-compose.production.yml build`
- Issue: JavaScript heap out of memory on 1GB RAM VPS
- Fix: Added `NODE_OPTIONS="--max-old-space-size=1024"` to Dockerfile
- Build time: ~13 minutes
- Images built: `wallet-nextjs`, `wallet-migrate`
- Verified: ✅

### Step 4: Docker Deploy
- Command: `docker compose --env-file .env.production -f docker-compose.production.yml up -d`
- MySQL image: `mysql:8.0.36`
- Services started: `wallet-mysql-1`, `wallet-migrate-1`, `wallet-nextjs-1`
- Verified: ✅

### Step 5: Database Migration
- 10 migrations applied automatically
- Seed executed (roles/permissions seeded, demo users skipped)
- 57 tables created
- Verified: ✅

### Step 6: Nginx Configuration
- Created config: `/etc/nginx/sites-available/nexai`
- Enabled site, disabled default
- Reloaded Nginx: `systemctl reload nginx`
- Application accessible at `http://103.247.8.213`
- Verified: ✅

## Final Result

**All deployment steps completed successfully.**
