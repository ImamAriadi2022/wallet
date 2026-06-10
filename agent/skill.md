# Panduan Operasional AI Agent - Wallet

Dokumen ini berfungsi sebagai acuan utama bagi AI Agent dalam melaksanakan tugas pengembangan di repositori ini.

---

## Prosedur Kerja Utama

### 1. Pembacaan Tugas (`prompt.md`)
- AI Agent wajib membaca file `prompt.md` yang berada di direktori utama (root) proyek sebelum memulai pekerjaan baru.
- File `prompt.md` berisi detail instruksi, kebutuhan fitur, atau perbaikan bug yang diminta oleh pengguna.

### 2. Implementasi Kode
- Selesaikan seluruh instruksi yang ditulis di `prompt.md` secara tuntas dan sesuai standar pemrograman proyek ini (TypeScript Strict Mode, Tailwind CSS, clean architecture).

### 3. Pencatatan Progres (`log/`)
- Setiap progres pengerjaan, perubahan kode, dan hasil akhir harus didokumentasikan di folder `log/` dengan penamaan file berurutan secara kronologis:
  - Tugas Pertama $\rightarrow$ `log/001-update.md`
  - Tugas Kedua $\rightarrow$ `log/002-update.md`
  - Tugas Ketiga $\rightarrow$ `log/003-update.md`
  - *dan seterusnya...*
- Setiap file log pembaruan harus berisi:
  - **Tanggal & Waktu** pengerjaan.
  - **Deskripsi Fitur / Perbaikan** yang dikerjakan.
  - **Daftar File yang Diubah** beserta penjelasannya.
  - **Status Pengujian** (misal: build success, unit test status).
