# SSL/TLS Strategy — NEXAI Backend

> **Document Version:** v1.0  
> **Last Updated:** 24 Juni 2026  
> **Status:** Planning (deferred to production deployment)

---

## Overview — Why SSL is deferred to production deployment

SSL/TLS termination is **not enabled during development** because:

- Development uses HTTP on localhost (no certificate needed)
- Next.js dev server does not support native TLS
- Nginx is only used in production Docker Compose
- Let's Encrypt certificates require a public DNS record
- Development environment has no public-facing domain

SSL will be activated **immediately when deploying to a VPS** with a public domain.

---

## Let's Encrypt Setup

### Certbot (Standalone)

```bash
# Install certbot
apt install certbot -y

# Obtain certificate
certbot certonly --standalone -d nexai.app -d www.nexai.app

# Certificate location:
# /etc/letsencrypt/live/nexai.app/fullchain.pem
# /etc/letsencrypt/live/nexai.app/privkey.pem
```

### Docker Approach (Nginx + Certbot sidecar)

```
services:
  certbot:
    image: certbot/certbot
    container_name: nexai-certbot
    volumes:
      - certbot-etc:/etc/letsencrypt
      - certbot-var:/var/lib/letsencrypt
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - nginx
    command: certonly --webroot --webroot-path=/var/www/html -d nexai.app
```

---

## Certificate Management

### Renewal Flow

Let's Encrypt certificates expire every **90 days**. Automatic renewal is critical.

```bash
certbot renew --quiet
```

### Auto-Renewal with Cron

```bash
# Run twice daily (Let's Encrypt recommends)
0 0,12 * * * /usr/bin/certbot renew --quiet
```

### Auto-Renewal with Systemd Timer

```ini
# /etc/systemd/system/certbot-renew.service
[Unit]
Description=Certbot Renewal

[Service]
Type=oneshot
ExecStart=/usr/bin/certbot renew --quiet
ExecStartPost=/usr/sbin/nginx -s reload
```

```ini
# /etc/systemd/system/certbot-renew.timer
[Unit]
Description=Run certbot renewal twice daily

[Timer]
OnCalendar=0/12:00:00
RandomizedDelaySec=3600

[Install]
WantedBy=timers.target
```

---

## Nginx SSL Integration

### Server Block with SSL

```nginx
server {
    listen 443 ssl http2;
    server_name nexai.app;

    ssl_certificate /etc/letsencrypt/live/nexai.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/nexai.app/privkey.pem;

    # Existing security headers + proxy config...
    location / {
        proxy_pass http://nextjs_upstream;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### HTTP → HTTPS Redirect

```nginx
server {
    listen 80;
    server_name nexai.app www.nexai.app;
    return 301 https://$host$request_uri;
}
```

---

## Security Considerations

### TLS Version

```
ssl_protocols TLSv1.2 TLSv1.3;
ssl_prefer_server_ciphers on;
```

- **TLS 1.0 and 1.1**: Disabled (deprecated, insecure)
- **TLS 1.2**: Minimum acceptable version
- **TLS 1.3**: Preferred (faster, more secure)

### Ciphers

```
ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305:DHE-RSA-AES128-GCM-SHA256:DHE-RSA-AES256-GCM-SHA384;
```

- Strong, modern ciphers only
- No RC4, DES, 3DES, or SSLv3 ciphers
- Forward secrecy (ECDHE/DHE) required

### HSTS (HTTP Strict Transport Security)

```
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
```

- `max-age=31536000`: 1 year
- `includeSubDomains`: Apply to all subdomains
- `preload`: Eligible for browser preload list (submit to hstspreload.org)

### Additional SSL Headers

```nginx
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
```

---

## Production Deployment — Step-by-Step SSL Activation

### Step 1: DNS Configuration
- Point domain `nexai.app` to VPS IP address via A record
- Verify propagation with `dig nexai.app`

### Step 2: Obtain Certificate
```bash
# Stop nginx temporarily (port 80 must be free)
docker compose stop nginx
certbot certonly --standalone -d nexai.app -d www.nexai.app
docker compose start nginx
```

### Step 3: Mount Certificates in Nginx
```yaml
# docker-compose.yml
nginx:
  volumes:
    - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    - /etc/letsencrypt:/etc/letsencrypt:ro
```

### Step 4: Update Nginx Config
- Add SSL server block (443)
- Add HTTP redirect (80 → 443)
- Reload nginx: `docker compose exec nginx nginx -s reload`

### Step 5: Verify SSL
```bash
curl -I https://nexai.app
# Check with SSL Labs: https://www.ssllabs.com/ssltest/
```

### Step 6: Enable Auto-Renewal
- Install certbot cron job or systemd timer
- Test renewal: `certbot renew --dry-run`

### Step 7: Monitor Expiry
```bash
openssl x509 -enddate -noout -in /etc/letsencrypt/live/nexai.app/fullchain.pem
```

---

## References

- [Let's Encrypt Documentation](https://letsencrypt.org/docs/)
- [Mozilla SSL Configuration Generator](https://ssl-config.mozilla.org/)
- [HSTS Preload List](https://hstspreload.org/)
