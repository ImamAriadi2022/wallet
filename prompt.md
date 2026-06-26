TASK: Implement Full Support for Negative Balances in Finance Module

Implement dukungan penuh terhadap nilai saldo negatif pada seluruh modul Finance.

Mulai saat ini, saldo negatif merupakan kondisi bisnis yang valid dan harus diperlakukan sebagai data normal.

Contoh:

Dana = Rp500
Pengeluaran = Rp600.000
Saldo = -Rp599.500

Nilai tersebut harus tetap dihitung, diproses, disimpan, dan dirender apa adanya.

Requirements
Seluruh halaman Finance harus dapat merender saldo negatif tanpa React crash.
Seluruh komponen Finance harus menerima nilai negatif sebagai input yang valid.
Seluruh formatter mata uang harus dapat menampilkan nilai negatif dengan benar (misalnya -Rp599.500).
Seluruh kalkulasi (summary, balance, total asset, net worth, statistik, dan komponen keuangan lainnya) harus tetap menggunakan nilai negatif yang sebenarnya.
Progress bar, chart, gauge, atau komponen visual lainnya tidak boleh melempar exception ketika menerima nilai negatif. Jika suatu visual memang tidak mendukung nilai negatif, tampilkan fallback UI tanpa mengubah nilai bisnis.
Seluruh integrasi Finance (termasuk Kondangan, Digital Wallet, Cash, Savings, Investment, Debt, Income, Expense, dan modul terkait lainnya) harus tetap bekerja dengan saldo negatif.
Jangan lakukan hal berikut

Jangan mengubah business logic.

Jangan mengubah hasil perhitungan.

Jangan mengubah data transaksi.

Jangan mengubah isi database.

Jangan menggunakan pendekatan seperti:

Math.abs(balance)

Math.max(balance, 0)

balance = 0

if (balance < 0) throw new Error(...)

Saldo negatif bukan error dan tidak boleh dinormalisasi menjadi nol atau positif.

Target Akhir

Seluruh modul Finance harus tetap berfungsi normal meskipun terdapat kondisi seperti:

Dana = -Rp599.500
OVO = -Rp10.000
GoPay = -Rp250.000
Cash = -Rp5.000
Net Worth = -Rp2.500.000
Total Asset = -Rp100.000

Tidak boleh terjadi:

React Error
White Screen
Runtime Exception
Rendering Failure

Lakukan implementasi langsung pada source code tanpa menjalankan build, test, atau aplikasi. Berikan ringkasan file yang diubah beserta perubahan yang dilakukan setelah implementasi selesai.