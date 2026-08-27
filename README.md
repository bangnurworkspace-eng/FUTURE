# Petunjuk Deployment Google Apps Script (REST API)

Google Spreadsheet ID: `1yA2n0_efg7EJALSMDry9sRAvw_gObzOVFMrZHTXtW48`

## Langkah-langkah Deploy ke Google Apps Script:

1. Buka spreadsheet Anda di browser:
   `https://docs.google.com/spreadsheets/d/1yA2n0_efg7EJALSMDry9sRAvw_gObzOVFMrZHTXtW48/edit`
2. Klik menu **Ekstensi** > **Apps Script** (Extensions > Apps Script).
3. Hapus seluruh isi default pada editor, lalu salin (copy) seluruh kode dari file `Code.gs`.
4. Beri nama proyek Apps Script, misalnya: `Bangnur Finance API`.
5. Klik ikon **Simpan** (Save project).
6. Klik tombol **Deploy** (Terapkan) di kanan atas > pilih **New deployment** (Penerapan baru).
7. Klik ikon gerigi (Select type) di sebelah "Select type", pilih **Web app**.
8. Isi konfigurasi sebagai berikut:
   - **Description**: `Bangnur Finance REST API v1`
   - **Execute as**: `Me (email Anda)`
   - **Who has access**: `Anyone` (Siapa saja - **Wajib agar aplikasi web dapat mengakses tanpa login Google setiap request**)
9. Klik tombol **Deploy** (Terapkan).
10. Berikan izin otorisasi (Review Permissions) akun Google Anda.
11. Salin **Web app URL** yang dihasilkan (contoh: `https://script.google.com/macros/s/.../exec`).
12. Masukkan URL tersebut ke dalam aplikasi pada menu **Pengaturan** > **URL Google Apps Script**, atau set variabel environment `.env` dengan:
    ```env
    VITE_GAS_API_URL=https://script.google.com/macros/s/AKfycbyfDvZvW4qg_SPREADSHEET_API/exec
    ```

---

## Struktur Kolom Spreadsheet (Otomatis dibuat):
1. **id**
2. **tanggal**
3. **jenis** (income / expense / saving)
4. **kategori**
5. **deskripsi**
6. **nominal**
7. **metode** (Cash / QRIS / Transfer / Debit / Kredit)
8. **catatan**
9. **createdAt**
10. **updatedAt**
