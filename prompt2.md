Lakukan revisi terhadap implementasi Wallet AI yang sudah dibuat.

JANGAN membuat halaman baru yang tidak diperlukan.

JANGAN melakukan redesign total UI yang sudah ada.

Fokus pada penyempurnaan UX dan alur transaksi.

## Masalah Yang Harus Diperbaiki

Saat ini aplikasi terlihat seperti dashboard dan laporan statis.

User hanya dapat melihat data.

User belum dapat melakukan input data seperti aplikasi keuangan sungguhan.

Ini adalah masalah utama yang harus diperbaiki.

Wallet AI harus berorientasi pada pencatatan transaksi terlebih dahulu, baru kemudian analitik dan laporan.

---

# Prioritas Utama

Tambahkan fitur input pada seluruh modul yang relevan.

Saat ini hampir semua halaman hanya menampilkan data dummy.

Ubah sehingga user dapat melakukan simulasi penggunaan aplikasi.

Untuk tahap ini tetap gunakan state lokal dan mock data.

BELUM perlu database.

BELUM perlu backend.

BELUM perlu API.

BELUM perlu Prisma.

BELUM perlu MySQL.

Semua data cukup menggunakan:

* useState
* Context
* Local Mock Store

Tujuannya agar seluruh alur aplikasi bisa diuji terlebih dahulu.

---

# Revisi Modul Pengeluaran

Ini adalah modul terpenting dalam aplikasi.

Tambahkan tombol:

```text
+ Tambah Pengeluaran
```

Ketika diklik tampilkan modal atau drawer.

Field:

* Judul
* Nominal
* Kategori
* Tanggal
* Akun Sumber Dana
* Catatan

Kategori:

* Makanan
* Minuman
* Transportasi
* Rokok
* Belanja
* Hiburan
* Kesehatan
* Pendidikan
* Rumah Tangga
* Internet & Pulsa
* Tagihan
* Traveling
* Hadiah
* Lainnya

Akun:

* Cash Fisik
* DANA
* GoPay
* OVO
* ShopeePay
* Seabank
* Jago
* Blu

Saat transaksi dibuat:

* transaksi langsung muncul di tabel
* statistik langsung berubah
* saldo akun berkurang

Gunakan state management lokal.

---

# Revisi OCR

OCR TIDAK BOLEH menjadi menu terpisah.

OCR adalah metode input transaksi.

Hapus menu:

```text
OCR Scanner
```

Dari sidebar.

Sebagai gantinya tambahkan di halaman Pengeluaran:

```text
Tambah Pengeluaran
```

dan

```text
Scan Struk
```

Flow:

Pengeluaran
↓
Scan Struk
↓
Preview Hasil OCR
↓
Konfirmasi
↓
Simpan Pengeluaran

Untuk fase ini:

JANGAN implementasikan OCR sungguhan.

Buat simulasi OCR.

Contoh:

User upload gambar
↓
Sistem menampilkan hasil dummy

Merchant:
Indomaret

Kategori:
Belanja

Nominal:
25000

Tanggal:
Hari Ini

User dapat mengedit hasil tersebut sebelum menyimpan.

---

# Revisi Modul Pemasukan

Tambahkan:

```text
+ Tambah Pemasukan
```

Field:

* Judul
* Nominal
* Kategori
* Tanggal
* Akun Tujuan

Kategori:

* Gaji
* Freelance
* Bonus
* THR
* Hadiah
* Penjualan
* Dividen
* Lainnya

Saat disimpan:

* masuk tabel pemasukan
* saldo akun bertambah
* statistik diperbarui

---

# Revisi Modul Kondangan

Saat ini hanya statistik.

Tambahkan:

```text
+ Tambah Kondangan
```

Field:

* Nama Orang
* Jenis Acara
* Tanggal
* Lokasi
* Nominal Amplop
* Akun Pembayaran
* Catatan

Saat disimpan:

* data masuk daftar kondangan
* otomatis membuat transaksi pengeluaran
* otomatis mengurangi saldo akun

Tambahkan pengalaman penggunaan yang benar-benar terasa seperti fitur utama.

---

# Revisi Cash Fisik

Tambahkan:

```text
+ Tambah Saldo
```

```text
- Tarik Tunai
```

```text
Transfer
```

Buat modal interaktif.

Saldo harus berubah secara realtime.

---

# Revisi Saldo Digital

Tambahkan:

```text
+ Tambah Akun
```

```text
Transfer Antar Akun
```

User harus dapat:

* membuat akun baru
* edit akun
* transfer saldo

Walaupun masih mock data.

---

# Revisi Tabungan

Tambahkan:

```text
Setor Tabungan
```

```text
Tarik Tabungan
```

```text
Transfer ke Investasi
```

Gunakan simulasi state lokal.

---

# Revisi Investasi

Tambahkan:

```text
+ Beli Asset
```

Field:

Crypto:

* BTC
* ETH
* SOL

Saham:

* AAPL
* NVDA
* MSFT

Field:

* Asset
* Qty
* Harga Beli

Saat disimpan:

* masuk portfolio
* statistik berubah

Gunakan harga mock.

Belum perlu API.

---

# Revisi Financial Goals

Tambahkan:

```text
+ Buat Goal
```

Contoh:

* Dana Nikah
* Dana Laptop
* Dana Traveling

User dapat:

* membuat goal
* edit goal
* menambah progress goal

---

# Revisi Travel Budget

Tambahkan:

```text
+ Buat Trip
```

Field:

* Nama Trip
* Budget
* Tanggal Mulai
* Tanggal Selesai

Tambahkan:

```text
+ Tambah Pengeluaran Trip
```

Statistik harus berubah otomatis.

---

# Dashboard

Dashboard harus mengambil data dari seluruh state aplikasi.

Bukan data hardcoded.

Ketika user menambah:

* pemasukan
* pengeluaran
* kondangan
* investasi
* goal

Dashboard harus langsung berubah.

---

# UX Requirement

Target aplikasi bukan dashboard analitik.

Target aplikasi adalah:

Personal Finance Application yang benar-benar bisa digunakan.

Prinsip:

Input First
Analysis Second

User harus bisa melakukan simulasi penggunaan aplikasi dari awal sampai akhir tanpa backend.

---

# Deliverables

Setelah revisi selesai:

* seluruh modul memiliki form input
* seluruh statistik menggunakan state nyata
* dashboard terhubung ke state
* OCR dipindahkan ke alur input pengeluaran
* menu OCR dihapus dari sidebar
* seluruh fitur dapat dicoba tanpa backend
* aplikasi terasa seperti produk yang dapat digunakan, bukan sekadar dashboard presentasi
