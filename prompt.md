# TASK: Migrate Nginx from Host Machine to Docker Container

## Objective

Refactor the deployment architecture so that **Nginx is no longer installed or configured on the VPS host**.

Instead, Nginx must become a dedicated Docker container and be deployed through GitHub Actions together with the Next.js application.

After this refactor, the VPS should only require:

- Docker Engine
- Docker Compose
- SSH access

There must be no dependency on:

- /etc/nginx
- sites-available
- sites-enabled
- systemctl reload nginx
- manual nginx configuration

Everything must become Infrastructure as Code.

---

# Deployment Target

Current architecture:

GitHub
    ↓
Build Next.js
    ↓
Push GHCR
    ↓
SSH VPS
    ↓
docker compose pull
docker compose up

New architecture:

GitHub
    ↓
Build Next.js Image
Build Prisma Migrate Image
Build Nginx Image
    ↓
Push all images to GHCR
    ↓
SSH VPS
    ↓
docker compose pull
docker compose up -d
docker image prune -f

No manual nginx commands should remain.

---

# Required Tasks

## 1. Audit Current Deployment

Inspect:

- Dockerfile
- docker-compose.production.yml
- docker-compose.preview.yml
- docker-compose.debug.yml
- nginx configuration
- GitHub Actions
- deployment documentation

Find every place where nginx is assumed to run on the host.

Document all findings.

Do NOT modify blindly.

---

## 2. Create Dedicated Dockerfile.nginx

Create:

Dockerfile.nginx

Use:

FROM nginx:alpine

Copy the complete nginx configuration into the image.

Do NOT mount nginx configuration as a bind volume in production.

The image itself must contain all nginx configuration.

---

## 3. Reorganize nginx Configuration

Create:

docker/
    nginx/
        nginx.conf

If additional files are needed:

docker/
    nginx/
        conf.d/
        snippets/
        mime.types

Organize them exactly like a production nginx installation.

The repository becomes the single source of truth.

---

## 4. Update docker-compose.production.yml

Replace host nginx with

services:
    nginx:

Requirements:

- image from GHCR
- depends_on nextjs
- expose port 80
- expose port 443 if HTTPS is prepared
- restart unless-stopped
- no bind mount for nginx.conf
- no local configuration dependency

Keep MySQL, migrate, and nextjs unchanged unless required.

---

## 5. Update docker-compose.preview.yml

Preview environment must use the exact same nginx image architecture.

Only differences allowed:

- environment variables
- ports
- preview-specific compose settings

Do NOT maintain two different nginx configurations.

---

## 6. Update GitHub Actions

Modify the workflow to build three images.

Required images:

Next.js

ghcr.io/<owner>/nexai:latest

Prisma Migration

ghcr.io/<owner>/nexai-migrate:latest

Nginx

ghcr.io/<owner>/nexai-nginx:latest

All images must be pushed automatically.

---

## 7. Automatic VPS Deployment

After successful push:

SSH into VPS.

Execute only:

docker compose pull

docker compose up -d

docker image prune -f

No:

systemctl reload nginx

No:

cp nginx.conf ...

No:

sudo nginx -t

No:

sites-available

No:

sites-enabled

---

## 8. Networking

Ensure nginx container can reach

nextjs:3000

using Docker internal networking.

No hardcoded VPS IP.

No localhost references.

Use Docker service names.

---

## 9. Production Validation

Verify:

✓ Landing page

✓ User PWA

✓ Admin PWA

✓ API

✓ WebSocket upgrade

✓ gzip

✓ security headers

✓ rate limiting

✓ uploads

✓ static assets

✓ service worker

✓ PWA manifest

still function correctly.

---

## 10. Documentation

Update all deployment documentation.

Explain:

Old architecture

↓

New architecture

Include:

Repository

Docker Images

GHCR

GitHub Actions

Docker Compose

Container Networking

Deployment Flow

Recovery Procedure

How to deploy

How to rollback

How to rebuild images

How to add nginx configuration later

---

## 11. Preserve Existing Behavior

The refactor must NOT change application behavior.

Only infrastructure changes are allowed.

Routing, middleware, authentication, APIs, and business logic must remain identical.

---

## 12. Do NOT Execute Build

Do NOT run:

docker build

docker compose build

docker compose up

npm build

GitHub Actions

The local Docker environment is intentionally disabled.

Only modify source code, Dockerfiles, Compose files, workflow files, and documentation.

The build and deployment process will be executed later through GitHub Actions.

---

# Deliverables

Produce:

- Dockerfile.nginx
- Updated docker-compose.production.yml
- Updated docker-compose.preview.yml
- Updated GitHub Actions workflow
- Updated deployment documentation
- Migration notes
- File-by-file changelog
- Explanation for every infrastructure change

Every modification must include comments explaining why it was made.

Do not leave any partially migrated configuration.