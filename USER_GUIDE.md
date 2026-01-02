# Panduan Penggunaan BukuO (User Guide)

Selamat datang di BukuO! Panduan ini akan membimbing Anda langkah demi langkah dalam menggunakan aplikasi akuntansi BukuO untuk mengelola keuangan bisnis Anda.

## 1. Persiapan Awal (Setup)

### Registrasi & Login

1.  Buka aplikasi dan pilih **Sign Up** jika Anda belum memiliki akun.
2.  Lengkapi data perusahaan, nama admin, email, dan password.
3.  Setelah berhasil, masuk menggunakan email dan password yang didaftarkan.

---

## 2. Pengaturan Dasar (Configuration)

Sebelum mencatat transaksi, pastikan Anda telah mengatur fondasi akuntansi Anda.

### Menyiapkan Periode Akuntansi

1.  Buka menu **Periods** pada sidebar.
2.  Klik tombol **New Period**.
3.  Masukkan nama periode (contoh: "Januari 2025") serta tanggal mulai dan tanggal berakhir.
4.  Simpan untuk membuka periode tersebut. Transaksi hanya dapat dicatat dalam periode yang berstatus **OPEN**.

### Mengelola Bagan Akun (Chart of Accounts)

1.  Buka menu **Accounts**.
2.  Di sini Anda dapat melihat daftar akun default (Aset, Kewajiban, Ekuitas, Pendapatan, Beban).
3.  Gunakan tombol **Download Template** jika Anda ingin menyiapkan saldo awal melalui dokumen terpisah secara offline.

---

## 3. Operasional Harian (Daily Operations)

### Mencatat Transaksi (Journal Entry)

1.  Buka menu **Journals**.
2.  Klik **New Journal** (kemungkinan ada di dashboard atau sub-menu).
3.  Isi deskripsi transaksi (contoh: "Bayar Sewa Kantor").
4.  Tambahkan minimal 2 baris akun:
    - Pilih akun yang di-debit dan isi jumlahnya.
    - Pilih akun yang di-kredit dan isi jumlahnya.
    - Pastikan Total Debit dan Total Kredit **seimbang** (balance).
5.  Klik **Create Journal**. Status awal adalah **DRAFT**.

### Alur Persetujuan (Workflow)

Untuk memastikan akurasi, setiap jurnal harus melalui proses berikut:

1.  **Draft**: Jurnal baru dibuat.
2.  **Submit**: Klik tombol **Review** pada daftar jurnal, lalu klik **Submit**. Status berubah menjadi **PENDING**.
3.  **Approve**: Manajer/Admin meninjau jurnal PENDING dan klik **Approve**. Status berubah menjadi **APPROVED**.
4.  **Post**: Setelah disetujui, klik **Post** untuk memasukkan transaksi ke buku besar dan memperbarui saldo akun.

---

## 4. Laporan Keuangan (Reporting)

Anda dapat memantau kesehatan keuangan perusahaan di menu **Reports**.

1.  **Trial Balance (Neraca Saldo)**: Pilih periode tertentu untuk melihat total saldo setiap akun.
2.  **Income Statement (Laba Rugi)**: Pilih rentang tanggal untuk melihat keuntungan atau kerugian perusahaan.
3.  **Balance Sheet (Neraca)**: Pilih tanggal spesifik untuk melihat posisi aset, hutang, dan modal Anda.

---

## 5. Penutupan Periode (Closing)

Di akhir periode akuntansi, Anda harus melakukan penutupan untuk memindahkan laba/rugi ke modal.

1.  Buka menu **Closing**.
2.  Pilih periode yang ingin ditutup.
3.  Pilih akun **Retained Earnings** (Laba Ditahan) sebagai tujuan penampungan laba.
4.  Klik **Preview Closing** untuk melihat draf jurnal penutup.
5.  Klik **Execute Closing** untuk mengunci periode tersebut.

---

> [!TIP]
> **Reversal**: Jika ada kesalahan pada jurnal yang sudah di-Post, gunakan tombol **Reverse** pada halaman detail jurnal untuk membatalkan efek transaksi tersebut secara otomatis.
