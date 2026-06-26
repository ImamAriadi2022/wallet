# TASK: Instrumentasi Logging untuk Menemukan React Crash pada Workspace

## Tujuan

Jangan melakukan refactor besar.

Jangan mengubah business logic.

Jangan mengubah database.

Jangan menjalankan build, test, ataupun development server.

Tugas utama adalah **menambahkan logging yang sangat detail** agar penyebab React crash dapat terlihat pada docker logs setelah deployment.

---

## Gejala

* Login berhasil.
* Refresh token berhasil.
* Semua endpoint backend berjalan normal.
* Query Prisma berhasil.
* Crash hanya terjadi pada akun tertentu.
* Crash mulai muncul setelah user memiliki beberapa transaksi/catatan.
* Browser hanya menampilkan React Error #310 (production).
* Docker log tidak menunjukkan exception pada backend.
* Dugaan kuat: exception terjadi saat frontend me-render data.

---

# PRIORITAS 1

Cari seluruh halaman yang dirender setelah login.

Kemungkinan berada pada:

* app/workspace/**
* app/dashboard/**
* components/workspace/**
* components/finance/**
* components/dashboard/**

Temukan komponen root yang pertama kali dirender setelah login.

Tambahkan logging:

```ts
console.log("[WORKSPACE] Workspace mounted");

console.log("[WORKSPACE] Current pathname", pathname);

console.log("[WORKSPACE] User loaded", user?.id);
```

---

# PRIORITAS 2

Cari seluruh pemanggilan endpoint:

/api/finance/transactions

/api/finance/accounts

/api/dashboard

/api/workspace

/api/me

Tambahkan logging sebelum dan sesudah request.

Contoh:

```ts
logger.info("Fetching transactions");

const result = ...

logger.info("Transactions received", {
    count: result.length,
});
```

Apabila response bukan array, log seluruh struktur response.

---

# PRIORITAS 3

Cari seluruh:

transactions.map(...)

accounts.map(...)

projects.map(...)

goals.map(...)

wishlist.map(...)

debts.map(...)

holdings.map(...)

tasks.map(...)

Tambahkan logging sebelum proses render.

Contoh:

```ts
console.log("[RENDER] Transactions", {
    total: transactions.length,
});
```

Kemudian di dalam map:

```ts
transactions.forEach((transaction, index) => {
    console.log("[TRANSACTION]", {
        index,
        id: transaction.id,
        accountId: transaction.accountId,
        type: transaction.type,
        amount: transaction.amount,
        category: transaction.category,
        hasNotes: transaction.notes != null,
    });
});
```

Jangan hanya log jumlah data.

Log isi field penting.

---

# PRIORITAS 4

Cari seluruh akses properti yang berpotensi null.

Misalnya:

```
category.name
account.name
icon.name
currency.code
profile.avatar.url
```

Sebelum properti tersebut digunakan, tambahkan logging:

```ts
console.log("Rendering category", category);
```

Tujuannya untuk mengetahui object mana yang undefined atau null.

---

# PRIORITAS 5

Cari seluruh proses decrypt.

Misalnya:

decrypt()

decryptTransaction()

decryptAccount()

decryptData()

crypto.decrypt()

Tambahkan:

```ts
try {
    ...
}
catch (error) {
    logger.error("Decrypt failed", {
        transactionId,
        accountId,
        userId,
        error,
    });

    throw error;
}
```

---

# PRIORITAS 6

Cari seluruh:

JSON.parse()

Tambahkan:

```ts
try {
    ...
}
catch(error){
    logger.error("JSON parse failed", {
        rawValue,
        error,
    });

    throw error;
}
```

---

# PRIORITAS 7

Cari seluruh:

useMemo

useEffect

useCallback

yang memproses transaksi.

Tambahkan logging sebelum callback dijalankan.

---

# PRIORITAS 8

Cari seluruh operasi seperti:

sort()

filter()

reduce()

groupBy()

aggregate()

yang menggunakan transaksi.

Tambahkan logging terhadap input sebelum diproses.

---

# PRIORITAS 9

Tambahkan Error Boundary pada level Workspace.

Apabila belum ada Error Boundary, buat satu.

Ketika terjadi error render:

* tampilkan fallback UI sederhana
* log:

```
Component name
Stack trace
Error message
React component stack
```

Menggunakan:

```
componentDidCatch()
```

atau

```
error.tsx
```

sesuai App Router Next.js.

---

# PRIORITAS 10

Jangan menutupi error.

Jangan menggunakan:

```
optional chaining
?? ""
|| ""
```

hanya supaya aplikasi tidak crash.

Tujuan saat ini adalah menemukan akar penyebabnya, bukan menyembunyikan gejalanya.

---

# OUTPUT

Berikan daftar seluruh file yang dimodifikasi.

Untuk setiap file jelaskan:

* mengapa file tersebut dipilih
* logging apa yang ditambahkan
* kondisi apa yang ingin diverifikasi

Jangan melakukan build.

Jangan menjalankan test.

Jangan menjalankan aplikasi.

Hanya lakukan perubahan source code sehingga setelah deployment melalui GitHub Actions, docker logs akan memberikan informasi yang cukup untuk menemukan penyebab crash.
