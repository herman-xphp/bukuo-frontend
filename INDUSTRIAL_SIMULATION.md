# Simulasi Kasus Nyata: Operasional PT Digital Future

Gunakan skenario ini untuk mencoba seluruh fitur BukuO dari awal hingga akhir.

## Skenario Bisnis

**PT Digital Future** adalah perusahaan baru yang bergerak di bidang jasa pembuatan website.
**Periode Simulasi:** Januari 2025.

---

## Langkah 1: Persiapan Dasar (Menu: Periods & Accounts)

### 1a. Buat Periode Akuntansi

1.  Buka menu **Periods**.
2.  Klik **New Period**.
    - **Nama:** Januari 2025
    - **Start Date:** 2025-01-01
    - **End Date:** 2025-01-31
3.  Simpan dan pastikan statusnya **OPEN**.

### 1b. Buat Akun yang Dibutuhkan (Menu: Accounts)

Gunakan tombol **Add Account** untuk membuat akun-akun berikut jika belum ada:

1.  **Bank BCA**
    - Kode: `1-1001` | Tipe: `Asset` | Postable: `Ya`
2.  **Modal Disetor**
    - Kode: `3-1001` | Tipe: `Equity` | Postable: `Ya`
3.  **Pendapatan Jasa**
    - Kode: `4-1001` | Tipe: `Revenue` | Postable: `Ya`
4.  **Beban Sewa**
    - Kode: `5-1001` | Tipe: `Expense` | Postable: `Ya`
5.  **Laba Ditahan** (Untuk proses Closing)
    - Kode: `3-2001` | Tipe: `Equity` | Postable: `Ya`

---

## Langkah 2: Suntikan Modal (Menu: Journals)

**Tanggal:** 1 Januari 2025
**Kejadian:** Pemilik menyetorkan modal awal sebesar Rp 100.000.000 ke rekening Bank perusahaan.

1.  Buat Jurnal Baru: **"Setoran Modal Awal"**
2.  Input Baris:
    - **Bank BCA:** Debit Rp 100.000.000
    - **Modal Disetor:** Kredit Rp 100.000.000
3.  **Proses:** Create -> Submit -> Approve -> Post.

---

## Langkah 3: Biaya Operasional (Menu: Journals)

**Tanggal:** 5 Januari 2025
**Kejadian:** Membayar sewa kantor untuk bulan Januari sebesar Rp 5.000.000 menggunakan uang di Bank.

1.  Buat Jurnal Baru: **"Pembayaran Sewa Kantor Jan 2025"**
2.  Input Baris:
    - **Beban Sewa:** Debit Rp 5.000.000
    - **Bank BCA:** Kredit Rp 5.000.000
3.  **Proses:** Create -> Submit -> Approve -> Post.

---

## Langkah 4: Pendapatan Proyek (Menu: Journals)

**Tanggal:** 20 Januari 2025
**Kejadian:** Menyelesaikan proyek website klien dan menerima pembayaran sebesar Rp 15.000.000 masuk ke Bank.

1.  Buat Jurnal Baru: **"Pendapatan Jasa Website - Klien A"**
2.  Input Baris:
    - **Bank BCA:** Debit Rp 15.000.000
    - **Pendapatan Jasa:** Kredit Rp 15.000.000
3.  **Proses:** Create -> Submit -> Approve -> Post.

---

## Langkah 5: Cek Kesehatan Keuangan (Menu: Reports)

Lihat hasil dari transaksi di atas:

1.  **Trial Balance**: Pastikan Bank bersaldo Rp 110.000.000.
2.  **Income Statement**: Anda harus melihat **Net Income Rp 10.000.000**.
3.  **Balance Sheet**: Aset (110jt) = Ekuitas (100jt Modal + 10jt Laba).

---

## Langkah 6: Tutup Buku (Menu: Closing)

**Kejadian:** Mengakhiri bulan Januari dan memindahkan laba ke Laba Ditahan.

1.  Pilih Periode: **Januari 2025**.
2.  Pilih Retained Earnings Account: **Laba Ditahan**.
3.  Klik **Preview Closing** -> Klik **Execute Closing**.
4.  Status Periode Januari 2025 sekarang menjadi **CLOSED**.
