# Panduan Pemasangan SAPA Desa

Ikuti urutan ini. Setiap langkah punya cara memastikan berhasil. Perkiraan waktu: 40 sampai 60 menit.

Yang perlu disiapkan: akun email aktif, Node.js 22 atau lebih baru (cek: `node -v`), dan akun GitHub (untuk Vercel).

**Gambaran besar:** situs berjalan di Vercel, datanya (termasuk foto) disimpan di database PostgreSQL di Neon. Neon hanyalah PostgreSQL biasa yang dihosting; situs ini tidak memakai fitur khusus Neon, jadi database bisa dipindah ke Postgres lain suatu saat dengan mengganti satu nilai (`DATABASE_URL`).

---

## Langkah 1. Siapkan proyek di komputer

1. Ekstrak `sapa-desa.zip` ke folder, misalnya `D:\Kuliah\Smt - 5\KKN\SAPA Desa\sapa-desa`.
2. Buka terminal di folder itu (di VS Code: menu Terminal > New Terminal).
3. Jalankan:
   ```bash
   npm install
   ```
4. Salin berkas contoh pengaturan:
   - Windows PowerShell: `Copy-Item .env.example .env.local`
   - Mac/Linux: `cp .env.example .env.local`

**Berhasil bila:** folder `node_modules` muncul dan berkas `.env.local` ada.

---

## Langkah 2. Buat database di Neon

1. Buka https://neon.com, daftar (bisa dengan akun Google atau GitHub), lalu buat **project** baru. Beri nama `sapa-desa`. Pilih region terdekat (mis. Singapore).
2. Setelah project jadi, klik tombol **Connect** di dashboard. Pilih **connection string** yang bertipe **pooled** (alamat host-nya mengandung `-pooler`). Salin seluruhnya; bentuknya `postgresql://...?sslmode=require`.
3. Tempel di `.env.local` sebagai nilai `DATABASE_URL=`.

> `DATABASE_URL` memuat kata sandi database. Jangan dibagikan dan jangan di-upload ke GitHub (berkas `.env.local` sudah diabaikan oleh `.gitignore`).

Catatan tentang paket gratis Neon: komputenya tidur setelah 5 menit tanpa pengunjung dan bangun otomatis (permintaan pertama bisa lambat beberapa detik). Data tidak hilang dan proyek tidak dijeda permanen. Batas penyimpanan 1 GB per proyek.

## Langkah 3. Siapkan tabel dan kategori (satu perintah)

```bash
npm run db:siap
```

**Berhasil bila** keluar tulisan `jalankan 0001_init.sql`, `seed kategori awal siap`, dan `Database siap.` Perintah ini aman dijalankan ulang (yang sudah dijalankan dilewati).

Daftar 13 kategori awal adalah usulan. Ubah lewat SQL Editor Neon (tabel `categories`) atau `db/seed.sql` bila kelurahan memutuskan lain.

## Langkah 4. Buat admin pertama

```bash
npm run admin:buat
```

Ikuti pertanyaannya: email, nama tampilan, lalu kata sandi (minimal 10 karakter; ketikan tidak tampil di layar, itu normal). Perintah yang sama dipakai lagi nanti untuk **mengganti kata sandi** admin atau menambah admin lain.

**Berhasil bila** muncul `Admin dibuat: email-anda`.

## Langkah 5. Cloudflare Turnstile (anti-spam)

1. Daftar di https://dash.cloudflare.com, buka **Turnstile > Add widget**.
2. Isi nama, tambahkan domain: `localhost` dulu (untuk uji lokal); domain produksi ditambahkan di Langkah 8. Mode: **Managed**.
3. Salin **Site Key** ke `NEXT_PUBLIC_TURNSTILE_SITE_KEY` dan **Secret Key** ke `TURNSTILE_SECRET_KEY` di `.env.local`.

Untuk uji cepat tanpa Turnstile, kosongkan kedua nilai itu (hanya berlaku di mode pengembangan; di produksi tanpa secret, pengiriman ditolak).

## Langkah 6. Titik pusat peta

Buka OpenStreetMap atau Google Maps, klik kanan pada kantor Kelurahan Patemon, salin angka lintang dan bujur ke `NEXT_PUBLIC_MAP_CENTER_LAT` dan `NEXT_PUBLIC_MAP_CENTER_LNG` (lintang Semarang bernilai negatif, sekitar -7). Jika dikosongkan, peta dibuka di pusat Kota Semarang.

## Langkah 7. Jalankan di komputer dan uji

```bash
npm run dev
```
Buka http://localhost:3000 lalu cek berurutan:

| Uji | Hasil yang benar |
|---|---|
| Beranda | Navbar transparan di atas hero; setelah digulir lebih dari 50 px berubah menjadi bilah krem, tata letak sama |
| `/kirim` kirim aspirasi anonim lengkap dengan foto | Muncul kode tiket `SAPA-XXXXXXXX` |
| `/cek-status` masukkan kode | Status "Diterima" dan riwayat tampil |
| `/admin/masuk` masuk dengan akun admin | Pengajuan tadi ada di daftar |
| Detail pengajuan: foto tampil, ubah ke "Diproses" + tanggapan | Di Cek Status tampil status dan tanggapan |
| Kirim satu lagi dengan identitas dan centang "boleh ditampilkan" | Muncul di `/aspirasi`; di detail admin ada tombol WhatsApp |
| Sembunyikan dari publik | Hilang dari `/aspirasi` dan Beranda |
| **Unduh Excel** | Muncul pengingat data pribadi, lalu file `sapa-desa-pengajuan-YYYYMMDD.xlsx` terunduh |

Alur ini sudah saya uji end-to-end di komputer virtual memakai PostgreSQL asli (kecuali Turnstile dan peta OpenStreetMap, yang butuh internet luas). Ujilah sekali lagi di komputer Anda. Bila ada yang gagal, salin pesan error dari terminal dan kirim kepada saya.

## Langkah 8. Tayang di Vercel

1. Unggah proyek ke GitHub (repositori **private**). Pastikan `.env.local` tidak ikut.
2. https://vercel.com > **Add New > Project** > pilih repositori > **Import**.
3. Di **Environment Variables**, isi semua variabel dari `.env.local` (termasuk `DATABASE_URL`). Ubah `NEXT_PUBLIC_SITE_URL` menjadi alamat Vercel (mis. `https://sapa-desa.vercel.app`).
4. **Deploy**. Setelah selesai, catat alamat situsnya.
5. Cloudflare Turnstile: tambahkan domain Vercel tadi ke daftar domain widget.
6. Bila memakai domain sendiri: Vercel > Settings > Domains, ikuti petunjuknya, lalu perbarui `NEXT_PUBLIC_SITE_URL` dan domain Turnstile, lalu **Redeploy**.
7. Ulangi tabel uji di Langkah 7 pada alamat produksi.

---

## Catatan serah terima (penting untuk kelurahan)

- **Cadangan data.** Paket gratis Neon hanya menyimpan riwayat pemulihan singkat (sekitar beberapa jam). Unduh Excel secara berkala sebagai cadangan. Foto tidak ikut di Excel; bila foto penting, simpan dari halaman detail.
- **Kapasitas.** Batas 1 GB sudah mencakup teks dan foto (foto dikecilkan di browser, biasanya di bawah 1 MB). Bila nyaris penuh, pengiriman baru gagal; naikkan paket Neon atau pindahkan foto ke penyimpanan objek.
- **Vercel Hobby** untuk penggunaan non-komersial. Jika situs resmi kelurahan perlu paket lain, tanyakan kebijakan terbarunya.
- **Peta OpenStreetMap** memakai server tile publik yang ada batas pemakaian wajarnya. Untuk lalu lintas besar, pakai penyedia tile sendiri.
- **Teks yang menunggu kelurahan:** alamat kantor, jam layanan, telepon/WhatsApp, email (ditandai `[ISI: ...]` di `src/lib/site.ts`), dan daftar kategori. Jawaban di bagian Panduan/FAQ Beranda saya susun dari isi `prd.md` dan **perlu ditinjau kelurahan** sebelum tayang (`src/app/page.tsx`).
- **Privasi:** file Excel berisi data pribadi pelapor. Simpan aman, jangan disebarkan.
- Penyedia hosting dapat mencatat lalu lintas di tingkat infrastruktur; aplikasi sendiri tidak menyimpan IP atau data perangkat.
- Batas pencarian gagal di Cek Status bersifat per instans server (tanpa menyimpan IP). Perlindungan utamanya adalah Turnstile dan kode tiket yang panjangnya sulit ditebak.
- **Pindah database.** Karena memakai PostgreSQL biasa, cukup buat database Postgres di tempat baru, jalankan `npm run db:siap`, salin data bila perlu, lalu ganti `DATABASE_URL`.

## Bila ada masalah

| Gejala | Penyebab umum |
|---|---|
| "Formulir belum bisa dimuat" | `DATABASE_URL` salah/kosong, atau `npm run db:siap` belum dijalankan |
| Halaman pertama lambat sekali setelah sepi | Database gratis sedang bangun dari tidur (normal, beberapa detik) |
| Pengiriman ditolak di produksi | `TURNSTILE_SECRET_KEY` kosong, atau domain belum ditambahkan di Turnstile |
| Tidak bisa masuk admin | Admin belum dibuat (Langkah 4), atau akun terkunci 15 menit setelah 5 kali salah. Jalankan `npm run admin:buat` untuk mengganti kata sandi dan membuka kunci |
| Foto tidak tampil di detail admin | Sesi admin habis (12 jam); masuk lagi |
| Peta abu-abu | Koneksi ke `tile.openstreetmap.org` terblokir |
