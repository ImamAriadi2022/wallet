# Pembaruan Log: NEXAI v2.8 - Kustomisasi Visual Card: Foto Dokumentasi Perjuangan (Polaroid Style) & Kata Motivasi Editable
Tanggal & Waktu: 22 Juni 2026, 02:30 WIB

Pemberlakuan pembaruan ini meningkatkan **NEXAI OS ke versi 2.8** dengan menghadirkan kustomisasi tingkat lanjut pada visual sharing card pencapaian sasaran (goals), antara lain:
1. Dukungan opsional untuk input **Foto Dokumentasi Perjuangan** (URL foto eksternal, lengkap dengan preset cerdas Unsplash) di dashboard, form input, dan share modal.
2. Render frame **Polaroid bergaya retro** yang estetik (lengkap dengan rotasi -2 derajat, white padding, dan tulisan tangan) di tengah visual card apabila gambar disematkan.
3. Kustomisasi **Kata-Kata Motivasi (Quotes)** secara langsung (editable) dari halaman detail target maupun tepat di dalam generator modal sebelum diunduh/dibagikan secara instan.

---

## Ringkasan Perubahan Fitur

### 1. Frame Polaroid Foto Dokumentasi Perjuangan (Polaroid Style)
*   **Visual Swap**: Jika URL gambar disediakan pada target (`imageUrl`), emblem Trophy default akan diganti dengan sebuah slot frame foto polaroid yang berotasi sedikit (`rotate-[-2deg]`) dengan tulisan tangan *"Dokumentasi Perjuangan"* di bawahnya.
*   **Presets Unsplash**: Menyediakan preset URL cepat untuk mempermudah pemilihan kategori gambar:
    *   *Laptop* (untuk target belajar/karier)
    *   *Travel* (untuk target liburan/jalan-jalan)
    *   *Nikah* (untuk target hubungan/keluarga)
    *   *Belajar* (untuk target edukasi/sertifikasi)
    *   *Uang* (untuk target menabung/finansial)

### 2. Kolom Quote Motivasi yang Dapat Diedit (Editable Quotes)
*   Menghadirkan kolom masukan teks di dalam generator preview modal share, sehingga sebelum diunduh atau dipublikasikan, pengguna dapat menyesuaikan teks motivasi yang dicantumkan pada kartu.
*   Perubahan teks quote atau foto di dalam modal share secara instan disimpan langsung ke basis data target (`updateGoal`) dan menyelaraskan data `localStorage` (untuk sinkronisasi pratinjau link lokal).

### 3. Halaman Viewer Publik yang Selaras
*   Memperbarui berkas `/goals/share` dan `/share/goal/[id]` agar membaca properti `imageUrl` dan `quote` dari data parameter tautan.
*   Halaman sertifikat publik dan share page visual kini menampilkan Polaroid foto perjuangan serta quote persis seperti yang diatur oleh pengguna saat generator dibagikan.

---

## Daftar File yang Dibuat & Diubah

1.  **[src/types/index.ts](file:///c:/programming/wallet/src/types/index.ts)** [MODIFY]:
    *   Menambahkan property opsional `imageUrl` dan `quote` pada interface `Goal`.
2.  **[src/components/GoalShareCard.tsx](file:///c:/programming/wallet/src/components/GoalShareCard.tsx)** [MODIFY]:
    *   Menerima prop `imageUrl` dan merender layout foto Polaroid miring (rotate -2deg) dengan white border dan bayangan 3D di tengah-tengah kartu visual.
    *   Menambahkan tag `crossOrigin="anonymous"` pada elemen `img` agar dapat dirender dengan CORS yang aman saat diekspor menjadi berkas PNG (menggunakan `html-to-image`).
3.  **[src/app/goals/page.tsx](file:///c:/programming/wallet/src/app/goals/page.tsx)** [MODIFY]:
    *   Merancang ulang visual Share Modal (`max-w-3xl`) menjadi 2 kolom: Preview interaktif di sebelah kiri dan form customizer (Quote input, Image URL, & quick presets buttons) di sebelah kanan.
    *   Menghubungkan edit form modal share secara langsung ke state generator, database global, dan `localStorage`.
    *   Meneruskan property `imageUrl` dan `quote` ke seluruh instance pratinjau dan penampung ekspor visual `GoalShareCard`.
4.  **[src/app/goals/share/page.tsx](file:///c:/programming/wallet/src/app/goals/share/page.tsx)** [MODIFY]:
    *   Memperbarui render kartu sertifikat publik agar menampilkan polaroid dokumentasi perjuangan (jika ada) dan quote motivasi custom secara responsif.
5.  **[src/app/share/goal/[id]/page.tsx](file:///c:/programming/wallet/src/app/share/goal/[id]/page.tsx)** [MODIFY]:
    *   Meneruskan properti `imageUrl` dari payload target yang dibagikan ke komponen visual `GoalShareCard` pada halaman render publik.

---

## Status Pengujian & Verifikasi Teknis

*   **TypeScript Check**: Sukses (0 error).
*   **Next.js Production Build**: Terkompilasi Bersih (Sukses).
