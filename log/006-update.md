# Pembaruan Log: NEXAI v2.4 - Mobile Layout Optimization (Sidebar Trip Tabs)
Tanggal & Waktu: 21 Juni 2026, 21:30 WIB

Pemberlakuan pembaruan ini meningkatkan **NEXAI OS ke versi 2.4** dengan fokus mengoptimalkan tata letak antarmuka Travel Planning System untuk perangkat mobile (viewport kecil).

---

## Ringkasan Perubahan Fitur

### 1. Segmentasi Daftar Rencana Perjalanan (Sidebar Trip Tabs)
*   **Permasalahan**: Pada layar ponsel, seluruh daftar perjalanan (*Trip Sedang Berjalan*, *Trip Terdekat*, *Ide Rencana*, *Riwayat Selesai*) tersusun menumpuk secara vertikal di bagian atas sebelum detail area perencanaan (*Planning Workspace*). Hal ini menyebabkan pengguna harus melakukan scroll yang sangat jauh hanya untuk melihat detail trip yang aktif.
*   **Solusi**: Memperkenalkan kontrol tab tersegmentasi (*Segmented Tab Control*) dengan 4 tab di bagian atas sidebar:
    *   **Tab 1: Berjalan** (`berjalan`): Menampilkan trip dengan status `Active`.
    *   **Tab 2: Terdekat** (`terdekat`): Menampilkan trip dengan status `Saving` atau `Ready`.
    *   **Tab 3: Rencana** (`rencana`): Menampilkan trip dengan status `Planning` (ide/draf).
    *   **Tab 4: Riwayat** (`riwayat`): Menampilkan trip dengan status `Completed` atau `Archived` (selesai).
*   **Sinkronisasi State Otomatis**: Menambahkan pendeteksian state `selectedTripId` sehingga saat pengguna memilih sebuah trip, sidebar tab akan secara otomatis berpindah ke tab yang sesuai dengan status trip tersebut (misalnya, jika mengklik trip selesai, tab otomatis bergeser ke 'Riwayat'). Hal ini memastikan penyorotan item aktif tetap terlihat.
*   **Tampilan Status Kosong**: Menyediakan antarmuka status kosong (*empty state*) yang bersih dengan gaya *dashed-border* jika tidak ada perjalanan yang sesuai dengan tab yang sedang aktif.

---

## Daftar File yang Diubah

1.  **[src/app/travel/page.tsx](file:///c:/programming/wallet/src/app/travel/page.tsx)**:
    *   Menambahkan state `sidebarTab` dan efek `useEffect` untuk otomatisasi sinkronisasi tab berdasarkan status `selectedTripId`.
    *   Menyisipkan segmented control UI dengan gaya modern, hover effects, dan penanda pulsing dot pada tab "Berjalan & Terdekat".
    *   Mengatur perenderan kondisional untuk memisahkan daftar kelompok trip dan menambahkan *empty state* untuk masing-masing tab.

---

## Status Pengujian & Verifikasi Teknis

*   **TypeScript Check**: Sukses (0 error).
*   **Next.js Hot-Reload Dev Server**: Sukses.
