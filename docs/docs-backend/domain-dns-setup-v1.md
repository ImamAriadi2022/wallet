# Domain & DNS Setup Guide — NEXAI Phase 12 (Release Candidate)

> Panduan konfigurasi domain dan DNS record untuk production deployment.  
> Berlaku untuk domain baru maupun pointing ulang.

---

## Domain Provider

Beberapa contoh domain registrar / DNS provider yang umum digunakan:

| Provider | Tipe | Catatan |
|----------|------|---------|
| **Niagahoster** | Registrar + DNS | Bisa manage DNS langsung di panel |
| **Hostinger** | Registrar + DNS | DNS management di hPanel |
| **Namecheap** | Registrar + DNS | Free DNS, privacy protection |
| **Cloudflare** | DNS + CDN + Security | **Direkomendasikan** — DNS cepat, DDoS protection, SSL otomatis |
| **Domainesia** | Registrar Indonesia | DNS standar |
| **Rumahweb** | Registrar Indonesia | Support lokal baik |

> **Rekomendasi:** Gunakan **Cloudflare** sebagai DNS provider meskipun domain dibeli di registrar lain.  
> Caranya: update nameserver di registrar ke nameserver Cloudflare.

---

## DNS Records Yang Diperlukan

Setelah VPS siap (IP sudah didapat), buat DNS records berikut:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| **A** | `@` (root) | `IP_VPS` | 3600 (1 jam) |
| **A** | `www` | `IP_VPS` | 3600 |
| **CNAME** | `app` | `IP_VPS` | 3600 |
| **CNAME** | `admin` | `IP_VPS` | 3600 |
| **A** | `api` | `IP_VPS` | 3600 |
| **TXT** | `@` | `v=spf1 include:_spf.google.com ~all` | 3600 |
| **MX** | `@` | `aspmx.l.google.com` (priority 10) | 3600 |

> Ganti `IP_VPS` dengan alamat IP publik VPS kamu (contoh: `103.xxx.xxx.xxx`).

### Penjelasan Record

- **A Record `@`** → Mengarahkan `nexai.app` ke IP VPS
- **A Record `www`** → Mengarahkan `www.nexai.app` ke IP VPS (redirect ke `nexai.app` nanti di Nginx)
- **CNAME `app`** → Subdomain untuk aplikasi utama (opsional, bisa pakai A record)
- **CNAME `admin`** → Subdomain untuk admin panel
- **A `api`** → Subdomain untuk API (jika dipisah)
- **TXT + MX** → Untuk email (jika pakai Google Workspace)

> **Catatan:** Jika menggunakan **Cloudflare**, gunakan **Proxy** (orange cloud) untuk A/CNAME records agar traffic melewati CDN Cloudflare.

---

## Nameserver Configuration

### Jika menggunakan Cloudflare (direkomendasikan)

1. Add domain ke Cloudflare dashboard
2. Cloudflare akan memberikan 2 nameserver:
   - `dell.ns.cloudflare.com`
   - `sara.ns.cloudflare.com`
   *(nama aktual berbeda per domain)*
3. Login ke **registrar** (tempat beli domain)
4. Ganti nameserver ke milik Cloudflare
5. Tunggu propagasi DNS (bisa sampai 24 jam, biasanya 1–2 jam)

### Jika menggunakan registrar sebagai DNS

Biarkan nameserver default dari registrar:
- **Niagahoster:** `ns1.niagahoster.com`, `ns2.niagahoster.com`
- **Hostinger:** `ns1.hostinger.com`, `ns2.hostinger.com`
- **Namecheap:** `dns1.namecheap.com`, `dns2.namecheap.com`

Manage DNS langsung di panel registrar masing-masing.

### ⚠️ Peringatan Penting

> **JANGAN mengarang nameserver palsu atau asal-asalan.**  
> Menggunakan nameserver yang tidak terdaftar di registry domain akan menyebabkan:
> - Domain **tidak bisa diakses**
> - DNS **timeout** / not resolving
> - Butuh **waktu recovery** yang lama setelah diperbaiki
>
> Pastikan nama nameserver **valid** dan di-copy **tanpa typo** dari Cloudflare / registrar.

---

## Verifikasi DNS

Setelah DNS record dibuat, verifikasi propagasi:

### Menggunakan `dig`

```bash
dig +short nexai.app
# Output: 103.xxx.xxx.xxx  ← IP VPS

dig +short www.nexai.app
# Output: 103.xxx.xxx.xxx

dig +short app.nexai.app
# Output: 103.xxx.xxx.xxx
```

### Menggunakan `nslookup`

```bash
nslookup nexai.app
nslookup www.nexai.app
```

### Cek propagasi global (browser)

Buka: [https://whatsmydns.net/#A/nexai.app](https://whatsmydns.net/#A/nexai.app)

> Verifikasi bahwa semua lokasi menunjukkan IP yang sama.

### Troubleshooting DNS

| Problem | Kemungkinan | Solusi |
|---------|-------------|--------|
| DNS not resolving | Nameserver belum diupdate | Cek nameserver di registrar |
| IP lama masih muncul | Cache DNS | Tunggu propagasi (TTL 3600 = 1 jam maks) |
| `SERVFAIL` | NS record bermasalah | Konfirmasi nameserver valid |
| Cloudflare orange cloud error | SSL belum aktif | Set DNS-only (grey cloud) sementara |

---

## SSL Setup (Setelah DNS指向)

> **Syarat:** Domain sudah `dig` / `ping` ke IP VPS dengan benar.

Setelah DNS terverifikasi, lanjutkan ke setup SSL:

1. Pastikan port 80 (HTTP) terbuka di firewall VPS
2. Install Certbot (lihat [SSL Deployment Guide](./ssl-deployment-v1.md))
3. Jalankan: `certbot --nginx -d nexai.app -d www.nexai.app`

---

## Quick Reference

```mermaid
flowchart LR
    User[User Browser] --> CF[Cloudflare DNS]
    CF --> VPS[VPS :80/:443]
    VPS --> Nginx[Nginx Reverse Proxy]
    Nginx --> Next[Next.js :3000]
    Next --> DB[MySQL :3306]
    Next --> Redis[Redis :6379]
```

---

## Checklist DNS

- [ ] Domain sudah dibeli (masa aktif > 1 bulan)
- [ ] VPS IP sudah fix (bukan IP sementara)
- [ ] DNS records dibuat sesuai tabel di atas
- [ ] Nameserver sudah diupdate (jika pakai Cloudflare)
- [ ] DNS propagasi terverifikasi (`dig` / `nslookup`)
- [ ] SSL certificate valid (jika sudah setup)
- [ ] Coba akses `https://nexai.app` — harusnya landing page
