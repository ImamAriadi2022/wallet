# SSL Deployment Guide — NEXAI Phase 12 (Release Candidate)

> Panduan installasi SSL certificate menggunakan Certbot + Nginx.  
> Target: Ubuntu 22.04 / 24.04 LTS dengan Nginx di Docker atau host langsung.

---

## Prerequisites

Sebelum memulai, pastikan:

| Requirement | Status |
|-------------|--------|
| Domain sudah **A record** ke IP VPS ✅ | `dig +short nexai.app` harus return IP VPS |
| Port **80 (HTTP)** terbuka ✅ | Firewall VPS dan security group (jika cloud) mengizinkan |
| Port **443 (HTTPS)** terbuka ✅ | Akan digunakan setelah SSL terinstall |
| Nginx sudah berjalan ✅ | Bisa di host langsung atau via Docker |

Uji koneksi HTTP:

```bash
curl -I http://nexai.app
# Harus return HTTP/1.1 200 OK
```

> Jika dapat `Connection refused` atau timeout, periksa:
> - firewall: `ufw status` atau `iptables -L`
> - cloud firewall ( jika AWS Security Group / GCP Firewall )
> - Nginx container status: `docker ps | grep nginx`

---

## Install Certbot

```bash
apt install -y certbot python3-certbot-nginx
```

Verifikasi instalasi:

```bash
certbot --version
# Output: certbot X.X.X
```

---

## Obtain Certificate

Jalankan Certbot dengan Nginx plugin:

```bash
certbot --nginx -d nexai.app -d www.nexai.app
```

### Alur interaktif:

1. **Email:** Masukkan email untuk notifikasi renewal
2. **Terms of Service:** Ketik `A` (agree)
3. **Share email:** Ketik `N` (no) — opsional
4. **Select redirect mode:**
   - Pilih `2` untuk **Redirect** — semua HTTP ke HTTPS otomatis
   - Atau `1` jika ingin handle redirect manual di Nginx

### Jika sukses, output seperti:

```
Congratulations! You have successfully enabled HTTPS on:
  - https://nexai.app
  - https://www.nexai.app
```

### Mode non-interactive (script / CI):

```bash
certbot --nginx -d nexai.app -d www.nexai.app --non-interactive --agree-tos -m admin@nexai.app
```

---

## Auto-Renewal

Certbot secara otomatis membuat **systemd timer** untuk renewal.

### Cek status timer:

```bash
systemctl list-timers | grep certbot
```

### Dry-run renewal (test):

```bash
certbot renew --dry-run
```

Output:

```
Cert not due for renewal, but simulating renewal for dry run...
Congratulations, all renewals succeeded.
```

### Cek log renewal:

```bash
journalctl -u certbot.timer --since "1 week ago"
```

### Konfigurasi renewal (default sudah optimal):

```
/etc/letsencrypt/cli.ini
```

Default renewal interval: **60 hari** (certificate berlaku 90 hari, renewal di 30 hari sebelum expire).

### Manual renewal jika perlu:

```bash
certbot renew
```

---

## Verify SSL

### Via curl:

```bash
curl -I https://nexai.app
```

**Expected output:**

```
HTTP/2 200
server: nginx/1.24.0
strict-transport-security: max-age=31536000; includeSubDomains
```

### Via browser:

Buka `https://nexai.app` — pastikan:
- 🔒 Gembok hijau / terkunci
- Certificate valid (tidak expired)
- Nama domain sesuai

### Via SSL checker:

Buka: [https://www.ssllabs.com/ssltest/analyze.html?d=nexai.app](https://www.ssllabs.com/ssltest/analyze.html?d=nexai.app)

Target: Rating **A** atau **A+**.

### Certificate details:

```bash
openssl s_client -connect nexai.app:443 -servername nexai.app < /dev/null 2>/dev/null | openssl x509 -noout -dates
```

Output:

```
notBefore=Jun 24 00:00:00 2026 GMT
notAfter=Sep 22 00:00:00 2026 GMT
```

---

## Troubleshooting

### Certbot error: "Could not bind to IPv4 or IPv6"

**Penyebab:** Port 80 sudah dipakai, atau Nginx tidak berjalan.

```bash
# Cek Nginx
systemctl status nginx

# Atau jika Nginx di Docker:
docker logs nexai-nginx --tail 20

# Stop service yang pakai port 80
netstat -tulpn | grep :80
```

### Certbot error: "Domain not found"

**Penyebab:** DNS belum指向 IP VPS.

```bash
# Verifikasi DNS
dig +short nexai.app

# Jika masih指向 IP lama, tunggu propagasi
# Jika belum指向 sama sekali, perbaiki DNS record dulu
```

### SSL not trusted di browser

**Penyebab:** Intermediate certificate tidak terkirim.

```bash
# Cek chain certificate
openssl s_client -connect nexai.app:443 -showcerts < /dev/null
```

Solusi: Pastikan Nginx config mengirim full chain:

```nginx
ssl_certificate /etc/letsencrypt/live/nexai.app/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/nexai.app/privkey.pem;
```

### Renewal gagal otomatis

```bash
# Cek log certbot
journalctl -u certbot.service --since "1 week ago"

# Coba renewal manual
certbot renew --force-renewal

# Jika error DNS, periksa nameserver masih valid
```

### HSTS tidak bekerja

Tambahkan di Nginx config:

```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

### Mixed content warning

Beberapa resource (gambar, JS, CSS) masih di-load via HTTP.

```bash
# Cari mixed content di database
grep -r "http://nexai.app" /opt/nexai/ --include="*.ts" --include="*.tsx" --include="*.json"
```

Ganti semua `http://` menjadi `https://` atau gunakan protocol-relative URL `//nexai.app`.

### Rate limited oleh Let's Encrypt

Let's Encrypt memiliki rate limit:
- 50 certificates per domain per week
- 300 pending authorizations per account

```bash
# Lihat status rate limit
certbot certificates
```

Solusi jika kena rate limit: Gunakan staging environment untuk testing:

```bash
certbot --nginx -d nexai.app --staging
```

---

## Certificate Paths (Let's Encrypt)

```
/etc/letsencrypt/
├── live/
│   └── nexai.app/
│       ├── fullchain.pem   ← Full certificate chain (untuk Nginx)
│       ├── privkey.pem     ← Private key (rahasia!)
│       └── cert.pem        ← Certificate only
├── archive/                ← Backup certificate
├── renewal/                ← Konfigurasi renewal
└── csr/                    ← Certificate signing requests
```

> **Warning:** Jangan pernah membagikan `privkey.pem`.  
> File ini adalah private key certificate.

---

## Nginx Config Snippet (setelah Certbot)

Setelah Certbot selesai, Nginx config akan otomatis di-update:

```nginx
server {
    listen 443 ssl;
    server_name nexai.app www.nexai.app;

    ssl_certificate /etc/letsencrypt/live/nexai.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/nexai.app/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name nexai.app www.nexai.app;
    return 301 https://$server_name$request_uri;
}
```

---

## Checklist SSL

- [ ] Domain DNS sudah指向 VPS IP
- [ ] Port 80/443 terbuka di firewall
- [ ] Certbot terinstall
- [ ] Certificate berhasil di-obtain
- [ ] Redirect HTTP → HTTPS berfungsi
- [ ] Auto-renewal timer aktif
- [ ] Dry-run renewal sukses
- [ ] SSL Labs rating minimal A
- [ ] HSTS header terpasang
- [ ] Mixed content tidak ada
