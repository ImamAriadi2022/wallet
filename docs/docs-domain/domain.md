# NEXAI — Domain Configuration Guide

> Generated: 24 June 2026
> Deployment IP: `103.247.8.213`

---

## 1. Domain Architecture

Rekomendasi arsitektur domain untuk NEXAI OS:

| Domain | Purpose | Target Service |
|--------|---------|----------------|
| `nexai.com` | Main Website (Landing Pages) | Nginx → Next.js |
| `www.nexai.com` | WWW Redirect → `nexai.com` | Nginx 301 Redirect |
| `app.nexai.com` | Application (Workspace, Admin) | Nginx → Next.js |
| `api.nexai.com` | API Endpoints | Nginx → Next.js |
| `admin.nexai.com` | Admin Console | Nginx → Next.js |

**Technical Rationale:**
- Single Next.js server handles all routes (landing, app, API, admin)
- Nginx acts as unified reverse proxy, routing all subdomains to `127.0.0.1:3000`
- SSL termination handled at Nginx level (one cert for all subdomains)
- PWA requires same origin for service worker — using subdomains avoids cross-origin SW issues

---

## 2. DNS Records

| Type | Host | Value | TTL | Purpose |
|------|------|-------|-----|---------|
| A | `@` | `103.247.8.213` | 3600 | Main domain |
| A | `www` | `103.247.8.213` | 3600 | WWW redirect |
| A | `app` | `103.247.8.213` | 3600 | Application |
| A | `api` | `103.247.8.213` | 3600 | API |
| A | `admin` | `103.247.8.213` | 3600 | Admin Console |

---

## 3. Nameserver Configuration

### Direct DNS (No Cloudflare)

Set nameservers to your registrar's default. Add A records as above.

### Cloudflare DNS

| Setting | Value |
|---------|-------|
| Nameserver | Use Cloudflare-assigned nameservers |
| Proxy Status | DNS Only (grey cloud) for `@`, `www` — Proxied (orange cloud) optional |
| SSL Mode | Full (strict) — requires valid SSL certificate on VPS |
| TLS Version | TLS 1.2 + 1.3 |

**Note:** If using Cloudflare Proxy, ensure `client_max_body_size` and timeouts are compatible.

---

## 4. Nginx Domain Mapping

```
Domain Request
     ↓
DNS → VPS IP (103.247.8.213:80/443)
     ↓
Nginx (native on VPS)
  server_name nexai.com www.nexai.com app.nexai.com api.nexai.com admin.nexai.com
     ↓
proxy_pass http://127.0.0.1:3000
     ↓
Next.js Docker Container (wallet-nextjs)
  ├── /landing*       → Landing Pages (public)
  ├── /api/*          → API Routes (auth required / public)
  ├── /workspace      → User Workspace (auth required)
  ├── /admin          → Admin Console (admin auth required)
  └── /*              → App Routes
     ↓
Prisma ORM → MySQL Docker Container (wallet-mysql)
```

Current Nginx config: `/etc/nginx/sites-available/nexai`

---

## 5. SSL Configuration

### Certbot Installation

```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d nexai.com -d www.nexai.com -d app.nexai.com -d api.nexai.com -d admin.nexai.com
```

### Auto-Renewal

Certbot adds a systemd timer automatically. Verify:

```bash
systemctl status certbot.timer
certbot renew --dry-run
```

### SSL Certificate Paths

```
SSL Certificate: /etc/letsencrypt/live/nexai.com/fullchain.pem
SSL Key:         /etc/letsencrypt/live/nexai.com/privkey.pem
```

---

## 6. Go-Live Checklist

- [ ] Domain `nexai.com` registered
- [ ] DNS A records created for `@`, `www`, `app`, `api`, `admin`
- [ ] DNS propagation verified (`dig nexai.com`)
- [ ] SSL certificate installed via Certbot
- [ ] Nginx SSL config enabled (port 443 with certificate paths)
- [ ] HTTP → HTTPS redirect active
- [ ] Security headers verified (HSTS, X-Frame-Options, etc.)
- [ ] Application accessible via HTTPS (`https://nexai.com`)
- [ ] All landing pages load correctly
- [ ] Health endpoints accessible (`/api/health/live`, `/api/health/ready`)
- [ ] Registration & Login flow works end-to-end
- [ ] Admin console accessible at `/admin`
- [ ] Database connection confirmed
- [ ] Resource usage within limits

---

## 7. Registrar Setup Guide

### Niagahoster

1. Login to Niagahoster panel
2. Go to **Domain** → **Kelola Domain**
3. Click **Nameserver** → **Ubah Nameserver**
4. For Direct DNS: Use Niagahoster default nameservers
5. For Cloudflare: Replace with Cloudflare nameservers
6. Go to **DNS Management** → Add A records as per table above

### Rumahweb

1. Login to cPanel / Rumahweb panel
2. Go to **Domains** → **Zone Editor**
3. Add A records for each subdomain
4. Point to `103.247.8.213`

### Cloudflare Registrar

1. Login to Cloudflare Dashboard
2. Select domain → **DNS** tab
3. Add A records (grey cloud / DNS only)
4. SSL/TLS → **Full (strict)**
5. Edge Certificates → **Auto HTTPS Rewrites** ON

### Namecheap

1. Login to Namecheap account
2. Go to **Domain List** → **Manage**
3. Under **Nameservers**, select Custom DNS
4. For Direct DNS: `dns1.registrar-servers.com` / `dns2.registrar-servers.com`
5. For Cloudflare: Enter Cloudflare nameservers
6. Go to **Advanced DNS** → Add A records

---

> **Next Step:** After DNS propagates and SSL is installed, run `certbot renew --dry-run` to confirm auto-renewal.
