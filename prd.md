# PRD: SAPA Desa

**Saluran Aspirasi dan Partisipasi Aktif Masyarakat Desa**
Kelurahan Patemon, Kecamatan Gunungpati, Kota Semarang

| | |
|---|---|
| Versi dokumen | 1.4 (draf), database diganti ke PostgreSQL murni (Neon) tanpa Supabase; foto di database; login admin sendiri. Sebelumnya 1.3: Beranda satu halaman gulir, tanpa pilihan jenis pengajuan, navbar menempel dan berubah setelah gulir 50 px |
| Tanggal | 5 Desember 2026 |
| Penyusun | Zacky Aditya Saputra |
| Konteks | Program KKN, pihak kelurahan sudah dilibatkan |
| Pembaca utama | AI coding agent yang membangun web ini |
| Target selesai | 7 Desember 2026 (fleksibel) |

---

## 0. Cara membaca dokumen ini (untuk AI coding agent)

1. Dokumen ini adalah sumber kebenaran untuk fitur, data, dan alur. Jangan menambah fitur yang tidak tertulis di sini.
2. Bagian bertanda **[PERLU DIKONFIRMASI]** belum diputuskan. Pakai **default** yang tertulis, lalu sebutkan di laporan akhir bahwa default itu dipakai.
3. Jangan mengarang konten: alamat kantor, nomor telepon, jam layanan, statistik, testimoni, nama pejabat, atau angka apa pun. Pakai penanda `[ISI: ...]` yang terlihat jelas.
4. Semua pekerjaan UI dan teks mengikuti aturan **anti-slop** (`https://github.com/miqdadbadjuber/anti-slop`). Arahan visual (warna, huruf, gaya) menyusul di `DESIGN.md`. Sebelum `DESIGN.md` tersedia, tampilan diperlakukan sebagai *draft without direction* dan bukan hasil akhir.
5. Seluruh teks antarmuka berbahasa Indonesia.

---

## 1. Ringkasan

SAPA Desa adalah web tempat masyarakat Kelurahan Patemon menyampaikan **aspirasi, kritik, saran, dan pengaduan** terkait lingkungan dan pembangunan kelurahan. Warga tidak perlu membuat akun. Setiap pengajuan mendapat **kode tiket** untuk mengecek perkembangannya. Pengajuan bisa dikirim **secara anonim** atau **dengan identitas**. Admin kelurahan mengelola pengajuan lewat panel admin.

Nama "SAPA Desa" dipakai dengan sengaja walaupun Patemon berstatus kelurahan.

## 2. Latar belakang dan tujuan

### 2.1 Latar belakang
Program ini menyediakan sarana digital bagi masyarakat untuk menyampaikan aspirasi, kritik, dan saran terkait lingkungan serta pembangunan kelurahan, melalui platform yang mudah diakses sehingga mendorong partisipasi aktif dalam pembangunan wilayah.

Kanal penyampaian aspirasi yang dipakai warga saat ini dan kendalanya: **[PERLU DIKONFIRMASI]**.

### 2.2 Tujuan
- Warga dari semua kalangan bisa mengirim pengajuan dari perangkat apa pun tanpa membuat akun.
- Warga yang ingin merahasiakan diri bisa mengirim tanpa identitas, dan admin pun tidak mengetahui pengirimnya.
- Warga bisa memantau tindak lanjut pengajuannya lewat kode tiket.
- Admin kelurahan bisa mencatat tindak lanjut, menyembunyikan kiriman yang tidak pantas, dan mengunduh data ke Excel.
- Web bisa dijalankan tanpa biaya untuk tahap demo, dan bisa di-*upgrade* tanpa membangun ulang.

### 2.3 Di luar cakupan versi pertama
- Akun atau login untuk warga.
- Dukungan (*vote*), komentar, atau balasan publik dari warga lain.
- Unggahan video atau dokumen. Hanya foto yang diizinkan.
- Notifikasi WhatsApp otomatis melalui API berbayar.
- Integrasi dengan SP4N-LAPOR! atau kanal pengaduan Pemkot Semarang. Web ini berdiri sendiri.
- Halaman statistik, berita, dan profil kelurahan.
- Bahasa selain Bahasa Indonesia.
- Target waktu respons (SLA).
- Pilihan jenis pengajuan (aspirasi, kritik, saran, pengaduan). Semuanya disatukan (§4.1).

---

## 3. Pengguna

| Peran | Akses | Kebutuhan utama |
|---|---|---|
| **Warga** (umum, ditujukan untuk warga Patemon termasuk yang berdomisili) | Tanpa akun | Mengirim pengajuan, menyimpan kode tiket, mengecek status, melihat aspirasi publik |
| **Admin kelurahan** | Login ke panel admin | Melihat semua pengajuan, mengubah status, memberi tanggapan, menyembunyikan kiriman, mengirim kabar via WhatsApp, mengunduh Excel |

Akun admin dibuat manual oleh pengembang. Tidak ada pendaftaran admin terbuka. Jumlah akun admin dan siapa saja pemegangnya: **[PERLU DIKONFIRMASI]**.

---

## 4. Konsep inti

### 4.1 Satu formulir untuk semua jenis
Aspirasi, kritik, saran, dan pengaduan disatukan. Formulir **tidak memiliki pilihan jenis pengajuan**: warga cukup memilih kategori topik (§4.2) dan menceritakan isinya di kolom Isi.
- Seluruh bagian web menyebut kiriman warga sebagai **pengajuan**.
- Tidak ada kolom, filter, atau label jenis di database, daftar publik, Cek Status, panel admin, maupun ekspor Excel.
- Admin memilah pengajuan lewat kategori, status, dan pencarian kata kunci (§5.9).

### 4.2 Kategori topik
Dropdown, wajib dipilih, dengan pilihan **Lainnya** di urutan terakhir. Kategori disimpan di tabel database agar bisa diubah tanpa mengubah kode.

Daftar awal (usulan, **[PERLU DIKONFIRMASI]** oleh kelurahan):

1. Jalan dan Infrastruktur
2. Drainase dan Banjir
3. Kebersihan dan Sampah
4. Lingkungan dan Penghijauan
5. Penerangan Jalan
6. Air Bersih
7. Keamanan dan Ketertiban
8. Kesehatan
9. Pendidikan
10. Sosial dan Kemasyarakatan
11. Ekonomi dan UMKM
12. Pelayanan Administrasi Kelurahan
13. Lainnya

### 4.3 Mode pengirim

| | Anonim | Dengan identitas |
|---|---|---|
| Data diri disimpan | Tidak ada sama sekali | Nama, No. WhatsApp, Email, Alamat |
| Admin tahu pengirimnya | Tidak | Ya |
| Cara mengetahui perkembangan | Hanya lewat kode tiket | Kode tiket dan kabar WhatsApp dari admin |
| Kode tiket hilang | Tidak bisa dipulihkan | Admin bisa mencari berdasarkan nama atau nomor |

Aturan anonim (wajib dipatuhi):
- Tidak ada kolom identitas yang terisi, dan tabel identitas tidak mendapat baris untuk pengajuan itu.
- Aplikasi tidak menyimpan alamat IP, *user agent*, atau penanda perangkat apa pun di database maupun log aplikasi.
- Metadata foto (EXIF, termasuk koordinat GPS dan tipe perangkat) dihapus **di browser sebelum diunggah**.
- Formulir memberi tahu pengirim anonim bahwa isi tulisan, titik lokasi, dan foto tetap bisa membuat orang lain menebak siapa pengirimnya.
- Catatan jujur untuk Panduan/FAQ: penyedia hosting dapat mencatat lalu lintas di tingkat infrastruktur. Aplikasi SAPA Desa sendiri tidak menyimpan data tersebut.

Aturan mode identitas:
- **Nama** dan **No. WhatsApp** wajib diisi (No. WA dibutuhkan untuk kabar tindak lanjut).
- **Email** dan **Alamat**: wajib atau opsional **[PERLU DIKONFIRMASI]**. Default: opsional.
- Identitas **tidak pernah** ditampilkan di halaman publik.

### 4.4 Kode tiket
- Format: `SAPA-XXXXXXXX` (8 karakter acak).
- Alfabet tanpa karakter yang mirip: `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (tanpa 0, O, 1, I, L).
- Dibuat di server dengan generator acak yang aman secara kriptografis, dan dijamin unik.
- Input tidak peka huruf besar/kecil. Spasi dan tanda hubung diabaikan saat dicocokkan.
- Kode tiket **tidak pernah** muncul di halaman publik, di URL, atau di log.

### 4.5 Status dan alur tindak lanjut

```
Diterima ──► Diproses ──► Selesai
    │            │
    └────────────┴──────► Ditolak
```

- Pengajuan baru otomatis berstatus **Diterima**.
- Setiap perubahan status dicatat di riwayat beserta waktu dan admin yang mengubah.
- Admin bisa menambahkan **tanggapan untuk pelapor** di setiap perubahan status. Tanggapan ini terlihat oleh pelapor di halaman Cek Status.
- Tanggapan **wajib** saat status diubah ke **Ditolak**, agar pelapor tahu alasannya.
- Perubahan ke Selesai atau Ditolak meminta konfirmasi. Admin tetap bisa mengoreksi status jika salah klik, dan koreksi itu tercatat di riwayat.
- Tidak ada target waktu respons.

### 4.6 Tampil publik dan moderasi
- Pengirim memilih apakah pengajuannya **boleh ditampilkan di Daftar Aspirasi**. Default: tidak dicentang.
- Pengajuan yang diizinkan tampil langsung muncul tanpa persetujuan admin terlebih dahulu.
- Admin bisa **menyembunyikan** pengajuan dari publik dengan alasan: spam, kata kasar, fitnah, promosi, atau memuat data pribadi orang lain. Pengajuan yang disembunyikan tetap ada di panel admin dan tetap bisa dicek pelapor lewat kode tiket.
- Admin bisa menampilkan kembali pengajuan yang disembunyikan.
- Yang tampil di publik: kategori, judul, isi, RT/RW, status, dan tanggal.
- Foto dan titik lokasi di halaman publik: **[PERLU DIKONFIRMASI]**. Default: **tidak** ditampilkan, karena foto bisa memuat wajah atau data pribadi orang lain.

### 4.7 Kabar via WhatsApp
- Tidak memakai WhatsApp Business API, karena pesan template berbayar.
- Di halaman detail pengajuan (khusus mode identitas), admin menekan tombol **Kirim kabar via WhatsApp**. Tombol membuka `https://wa.me/<nomor>?text=<pesan>` di tab baru dengan pesan yang sudah terisi sesuai status terakhir. Admin mengirimnya dari WhatsApp kelurahan.
- Nomor dinormalisasi ke format internasional: `08xx` → `628xx`, `+628xx` → `628xx`, hapus spasi dan tanda hubung.
- Nomor WhatsApp kelurahan yang dipakai admin: **[PERLU DIKONFIRMASI]**.

Template pesan (bisa diubah admin sebelum dikirim):

**Diterima**
```
Halo {nama}, pengajuan Anda di SAPA Desa Kelurahan Patemon sudah kami terima.

Kode tiket: {kode_tiket}
Judul: {judul}

Simpan kode tiket ini untuk mengecek perkembangannya di {url_cek_status}.
```

**Diproses**
```
Halo {nama}, pengajuan Anda dengan kode {kode_tiket} sedang kami tindak lanjuti.

{tanggapan}

Perkembangan berikutnya bisa dicek di {url_cek_status}.
```

**Selesai**
```
Halo {nama}, pengajuan Anda dengan kode {kode_tiket} sudah selesai ditindaklanjuti.

{tanggapan}

Terima kasih sudah ikut membangun Kelurahan Patemon.
```

**Ditolak**
```
Halo {nama}, pengajuan Anda dengan kode {kode_tiket} tidak dapat kami tindak lanjuti.

Alasan: {tanggapan}

Jika ada pertanyaan, silakan hubungi kantor Kelurahan Patemon.
```

Baris `{tanggapan}` dihapus jika tanggapan kosong.

---

## 5. Halaman dan fitur

Prioritas: **P0** = wajib di versi pertama, **P1** = dikerjakan bila waktu cukup, **P2** = nanti.

### 5.1 Struktur situs

Situs memakai **struktur gabungan**:
- **Beranda adalah satu halaman gulir** yang memuat semua informasi (pengenalan, cara kerja, panduan dan FAQ, kontak).
- **Halaman terpisah hanya untuk tugas utama**: Kirim Aspirasi, Cek Status, dan Daftar Aspirasi beserta detailnya. Halaman ini punya alamat sendiri agar bisa dibagikan lewat WhatsApp dan agar peta serta verifikasi anti-spam tidak ikut dimuat di Beranda.

**Halaman**

| Rute | Halaman | Prioritas |
|---|---|---|
| `/` | Beranda (satu halaman gulir) | P0 |
| `/kirim` | Form Aspirasi | P0 |
| `/cek-status` | Cek Status | P0 |
| `/aspirasi` | Daftar Aspirasi | P0 |
| `/aspirasi/[id]` | Detail aspirasi publik | P0 |
| `/admin/masuk` | Login admin | P0 |
| `/admin` | Daftar pengajuan (admin) | P0 |
| `/admin/pengajuan/[id]` | Detail pengajuan (admin) | P0 |

`[id]` memakai UUID pengajuan, bukan kode tiket.

**Bagian di Beranda** (urutan dari atas ke bawah)

| Jangkar | Bagian | Prioritas |
|---|---|---|
| `#beranda` | Hero dengan foto, dua tombol utama | P0 |
| `#cara-kerja` | Cara kerja dalam 3 langkah | P0 |
| `#anonim` | Anonim atau dengan identitas | P0 |
| `#aspirasi-terbaru` | Cuplikan aspirasi publik terbaru | P1 |
| `#panduan` | Panduan dan FAQ (§5.7) | P0 |
| `#kontak` | Kontak (§5.8) | P0 |

**Navigasi**
- Menu navbar: Beranda (`/`), Daftar Aspirasi (`/aspirasi`), Cek Status (`/cek-status`), Panduan (`/#panduan`), Kontak (`/#kontak`), dan tombol **Kirim Aspirasi** (`/kirim`) yang selalu terlihat.
- Tautan jangkar bekerja dari halaman mana pun: dari `/aspirasi`, menu Panduan membuka Beranda lalu langsung menuju bagian `#panduan`.
- Navbar selalu menempel di atas layar saat halaman digulir. Di Beranda navbar transparan di atas foto, lalu setelah digulir lebih dari 50 px langsung berubah menjadi bilah terang dengan teks gelap dan tombol hijau, tanpa mengubah susunan menu. Rincian visual ada di DESIGN.md §6.1.
- Setiap bagian memakai `scroll-margin-top` setinggi navbar agar judul bagian tidak tertutup navbar yang menempel.
- Gulir halus ke jangkar hanya jika `prefers-reduced-motion` tidak aktif.
- P1: di Beranda, menu yang sesuai dengan bagian yang sedang terlihat diberi penanda aktif.

### 5.2 Beranda (`/`) — P0
Satu halaman gulir dengan bagian sesuai tabel §5.1.

**Hero (`#beranda`)**
- Latar memakai **gambar dari pemilik proyek** (aset menyusul). Gambar dioptimalkan (WebP/AVIF, ukuran responsif) dan teks di atasnya tetap terbaca (kontras memenuhi WCAG AA).
- Penjelasan singkat apa itu SAPA Desa dan apa yang bisa dikirim.
- Dua tombol utama: **Kirim Aspirasi** dan **Cek Status**.

**Cara kerja (`#cara-kerja`)**
- Alur singkat 3 langkah: kirim → simpan kode tiket → pantau status.

**Anonim atau dengan identitas (`#anonim`)**
- Penjelasan singkat dua mode pengirim dan bedanya (§4.3), disertai tautan ke Form Aspirasi.

**Aspirasi terbaru (`#aspirasi-terbaru`) — P1**
- Cuplikan 3 aspirasi publik terbaru dengan tautan ke Daftar Aspirasi.
- Jika belum ada aspirasi publik, bagian ini tidak ditampilkan.

**Panduan dan FAQ (`#panduan`)** dan **Kontak (`#kontak`)**: lihat §5.7 dan §5.8.

Aturan umum Beranda:
- Tanpa angka statistik, testimoni, atau klaim yang tidak berdasar data.
- Beranda tidak memuat peta Leaflet maupun Turnstile.

### 5.3 Form Aspirasi (`/kirim`) — P0

Urutan isian:

| # | Isian | Wajib | Aturan |
|---|---|---|---|
| 1 | Kategori | Ya | Dropdown dari tabel kategori, Lainnya di akhir |
| 2 | Judul | Ya | 5–100 karakter |
| 3 | Isi | Ya | 20–2.000 karakter, dengan penghitung karakter |
| 4 | Titik lokasi | Ya **[PERLU DIKONFIRMASI]** | Pilih titik di peta. Tombol "Gunakan lokasi saya" (izin lokasi browser). Penanda bisa digeser |
| 5 | RT / RW | Tidak | Dua isian angka, masing-masing 1–3 digit |
| 6 | Foto | Tidak | Lihat aturan foto di bawah |
| 7 | Mode pengirim | Ya | Pilihan: Anonim atau Dengan identitas |
| 8 | Nama, No. WA, Email, Alamat | Sesuai §4.3 | Muncul hanya jika memilih Dengan identitas |
| 9 | Izin tampil publik | Tidak | Kotak centang, default tidak dicentang |
| 10 | Persetujuan | Ya | Kotak centang persetujuan penggunaan data, dengan tautan ke `/#privasi` yang dibuka di **tab baru** agar isian formulir tidak hilang |
| 11 | Verifikasi anti-spam | Ya | Cloudflare Turnstile |

Catatan isian:
- Titik lokasi wajib mengikuti jawaban awal. Perlu dikonfirmasi apakah tetap wajib untuk pengajuan yang tidak terkait tempat (misalnya saran soal pelayanan). Jika diputuskan opsional, cukup ubah validasi.
- Peta berpusat di wilayah Kelurahan Patemon. Koordinat pusat diatur lewat variabel lingkungan.
- Validasi No. WA: diawali `08`, `628`, atau `+628`, total 10–15 digit setelah dinormalisasi.
- Validasi email memakai format standar.
- Ada *honeypot* tersembunyi untuk menangkap bot.

Aturan foto:
- Hanya gambar: JPEG, PNG, atau WebP.
- Maksimal **5 MB per foto**, dicek di browser dan di server.
- Jumlah foto per pengajuan: **[PERLU DIKONFIRMASI]**. Default: **1 foto**.
- Sebelum diunggah, foto digambar ulang di `<canvas>` lalu diekspor ulang sebagai JPEG atau WebP. Langkah ini menghapus EXIF dan sekaligus memperkecil ukuran. Sisi terpanjang dibatasi 2.000 px.
- Ada pratinjau dan tombol hapus sebelum dikirim.

Setelah tombol Kirim ditekan:
- Tombol terkunci dan menampilkan status mengirim agar tidak terkirim dua kali.
- Jika gagal, isian tidak hilang dan pesan galat menjelaskan apa yang perlu diperbaiki.
- Jika berhasil, tampil layar sukses di halaman yang sama (kode tiket tidak dimasukkan ke URL):
  - Kode tiket berukuran besar dengan tombol **Salin**.
  - Anjuran menyimpan kode (salin atau tangkapan layar).
  - Untuk anonim: peringatan bahwa kode yang hilang tidak bisa dipulihkan.
  - Tautan ke Cek Status.

### 5.4 Cek Status (`/cek-status`) — P0
- Satu isian kode tiket, dilindungi Turnstile.
- Dikirim dengan metode POST/server action agar kode tidak masuk URL atau riwayat browser.
- Hasil yang ditampilkan: kategori, judul, tanggal kirim, status sekarang, riwayat status beserta waktu dan tanggapan admin.
- Identitas pelapor tidak ditampilkan di halaman ini.
- Jika kode tidak ditemukan: pesan netral "Kode tiket tidak ditemukan. Periksa kembali penulisannya." tanpa petunjuk tambahan.

### 5.5 Daftar Aspirasi (`/aspirasi`) — P0
- Menampilkan pengajuan yang **diizinkan tampil oleh pengirim** dan **tidak disembunyikan admin**.
- Filter: kategori dan status. Urutan default: terbaru.
- Paginasi 12 item per halaman.
- Kartu menampilkan kategori, judul, potongan isi, RT/RW (jika ada), status, dan tanggal.
- Tidak menampilkan identitas, kode tiket, foto, atau titik lokasi (lihat §4.6).
- Keadaan kosong: pesan singkat dan tautan ke Form Aspirasi.

### 5.6 Detail aspirasi publik (`/aspirasi/[id]`) — P0
- Isi lengkap dari data yang boleh tampil (§4.6), status, dan tanggapan admin terakhir.
- Pengajuan yang disembunyikan atau tidak diizinkan tampil mengembalikan halaman 404.

### 5.7 Bagian Panduan dan FAQ (`/#panduan`) — P0
Bagian di Beranda, bukan halaman terpisah.

- Ditampilkan sebagai daftar pertanyaan yang bisa dibuka-tutup memakai elemen bawaan `<details>`/`<summary>`. Semua pertanyaan tertutup pada awalnya.
- Setiap pertanyaan punya `id` sendiri. Jika alamat memuat jangkar ke pertanyaan tertentu (misalnya `/#privasi`), pertanyaan itu otomatis terbuka lalu digulir ke tampilan.

Isi minimal:
- Apa saja yang bisa disampaikan: aspirasi, kritik, saran, dan pengaduan, semuanya lewat satu formulir tanpa perlu memilih jenis (§4.1).
- Beda mode anonim dan dengan identitas, termasuk batasannya (§4.3).
- Cara menyimpan dan memakai kode tiket, serta apa yang terjadi jika kode hilang.
- Arti setiap status.
- Kapan pengajuan disembunyikan dari publik.
- Data apa yang disimpan, untuk apa, dan siapa yang bisa melihatnya (`id="privasi"`).

Langkah mengirim pengajuan tidak diulang di sini, karena sudah ada di bagian Cara kerja.

Draf FAQ ditulis oleh pengembang lalu ditinjau pihak kelurahan **[PERLU DIKONFIRMASI]**.

### 5.8 Bagian Kontak (`/#kontak`) — P0
Bagian terakhir di Beranda sebelum footer, bukan halaman terpisah. Isi berasal dari kelurahan, jangan dikarang:
- Alamat kantor Kelurahan Patemon: `[ISI: alamat]`
- Jam layanan: `[ISI: jam layanan]`
- Telepon / WhatsApp kelurahan: `[ISI: nomor]`
- Email (jika ada): `[ISI: email]`
- P1: tautan "Buka lokasi di peta" ke OpenStreetMap atau Google Maps. Jangan menyematkan peta di Beranda agar halaman tetap ringan.

### 5.9 Panel admin — P0

**Login (`/admin/masuk`)**
- Email dan kata sandi. Kata sandi disimpan sebagai hash scrypt; sesi lewat cookie `httpOnly` yang tokennya disimpan sebagai hash di tabel `admin_sessions` (berlaku 12 jam). Lima kali gagal mengunci akun 15 menit.
- Admin dibuat lewat perintah `npm run admin:buat` (juga dipakai untuk mengganti kata sandi), bukan lewat situs.
- Tidak ada tautan pendaftaran.
- Semua rute `/admin/*` mengalihkan ke halaman login jika belum masuk, dan menolak akun yang tidak terdaftar sebagai admin.

**Daftar pengajuan (`/admin`)**
- Tabel: kode tiket, tanggal, kategori, judul, mode (anonim/identitas), status, tampil publik, disembunyikan.
- Filter: status, kategori, rentang tanggal, mode, tampil publik, disembunyikan.
- Pencarian: kode tiket, judul, nama pelapor, atau No. WA.
- Urutan default: terbaru. Paginasi 20 item.
- Tombol **Unduh Excel** sesuai filter yang sedang aktif.
- P1: ringkasan jumlah pengajuan per status di bagian atas.

**Detail pengajuan (`/admin/pengajuan/[id]`)**
- Semua isian pengajuan, termasuk titik lokasi di peta dan foto (ditampilkan lewat rute `/admin/foto/[id]` yang hanya melayani admin yang sedang masuk).
- Identitas pelapor (jika ada).
- Ubah status dengan tanggapan untuk pelapor (§4.5).
- Tombol **Kirim kabar via WhatsApp** (khusus mode identitas, §4.7).
- Sembunyikan / tampilkan kembali dari publik, dengan pilihan alasan (§4.6).
- Riwayat status lengkap.

**Unduh Excel**
- Format `.xlsx`, nama file `sapa-desa-pengajuan-YYYYMMDD.xlsx`.
- Kolom: kode tiket, tanggal kirim, kategori, judul, isi, RT, RW, lintang, bujur, mode, nama, No. WA, email, alamat, status, tanggapan terakhir, tampil publik, disembunyikan, alasan disembunyikan.
- Kolom identitas kosong untuk pengajuan anonim.
- Sebelum mengunduh, tampil pengingat bahwa file berisi data pribadi dan tidak boleh disebarkan.
- Ekspor ini juga berfungsi sebagai cadangan manual, karena paket gratis Neon hanya menyimpan riwayat pemulihan singkat (sekitar beberapa jam).

### 5.10 Fitur P2 (bukan untuk versi pertama)
- Kelola kategori dari panel admin (sementara diubah langsung di tabel `categories`).
- Kelola akun admin dari panel.
- Hapus permanen pengajuan spam.
- Filter kata kasar otomatis.
- Halaman statistik.

---

## 6. Kebutuhan non-fungsional

### 6.1 Tampilan dan pengalaman pengguna
- Prinsip utama: **ramah dan mudah dipakai semua kalangan**, termasuk warga yang jarang memakai web.
- Tema visual: **alam / hijau / ramah lingkungan**, dengan latar gambar dari pemilik proyek. Detail warna, huruf, dan gaya ditetapkan di `DESIGN.md` (menyusul).
- Responsif di semua perangkat, mulai lebar layar 320 px hingga desktop. Rancang untuk ponsel terlebih dahulu.
- Teks isi minimal 16 px. Target sentuh minimal 44 × 44 px.
- Label isian selalu terlihat (bukan hanya *placeholder*). Pesan galat muncul di dekat isian yang bermasalah dan menjelaskan cara memperbaikinya.
- Bahasa sehari-hari yang sopan dan jelas. Hindari istilah teknis.

### 6.2 Aksesibilitas
- Mengikuti WCAG 2.2 level AA: kontras warna, navigasi keyboard, fokus yang terlihat, label untuk pembaca layar.
- Peta bukan satu-satunya cara memahami lokasi: tampilkan juga koordinat dalam teks di panel admin.

### 6.3 Kinerja
- Halaman publik tetap ringan di jaringan seluler. Gambar latar dioptimalkan dan dimuat sesuai ukuran layar.
- Peta (Leaflet) hanya dimuat di halaman yang membutuhkannya.

### 6.4 Keamanan dan privasi
- Browser tidak pernah berbicara langsung ke database. Semua baca/tulis publik melewati server (route handler / server action) yang memakai `DATABASE_URL`, dan kueri selalu berparameter.
- `DATABASE_URL` dan kunci rahasia Turnstile hanya ada di server, tidak pernah dikirim ke browser.
- Foto tersimpan di database dan hanya bisa dibuka admin yang sedang masuk.
- Verifikasi token Turnstile di server untuk Form Aspirasi dan Cek Status.
- Validasi semua input di server (panjang, tipe, ukuran file, jenis MIME).
- Tidak menyimpan IP atau penanda perangkat (§4.3). Log galat tidak boleh memuat isi pengajuan, identitas, atau kode tiket.
- Header keamanan dasar: `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (izinkan geolokasi hanya untuk situs sendiri).
- Pengelolaan data pribadi mempertimbangkan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi: kumpulkan hanya data yang diperlukan, jelaskan tujuannya, dan minta persetujuan (§5.3 isian 11).

### 6.5 Format waktu dan bahasa
- Zona waktu tampilan: WIB (Asia/Jakarta). Simpan waktu di database dalam UTC.
- Format tanggal Indonesia, misalnya "5 Desember 2026, 14.30 WIB".

### 6.6 Dukungan browser
Chrome dan Samsung Internet di Android, Safari di iOS, serta Chrome, Edge, Firefox, dan Safari versi terbaru di desktop.

---

## 7. Arsitektur dan teknologi

| Bagian | Pilihan | Catatan |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Versi stabil terbaru saat pembangunan |
| Styling | Tailwind CSS | Token desain diambil dari `DESIGN.md` |
| Database | PostgreSQL murni lewat driver `pg` (dihosting di Neon, paket gratis tidak pernah dijeda) | Dapat dipindah ke Postgres mana pun dengan mengganti `DATABASE_URL` |
| Login admin | Buatan sendiri: scrypt + tabel sesi | Tanpa layanan pihak ketiga |
| Penyimpanan foto | Kolom `bytea` di database, maksimal 5 MB per foto | Batas 1 GB paket gratis Neon; bisa dipindah ke penyimpanan objek (mis. Cloudflare R2) bila kapasitas kurang |
| Peta | Leaflet + tile OpenStreetMap | Wajib mencantumkan atribusi OpenStreetMap |
| Anti-spam | Cloudflare Turnstile | Gratis |
| Ekspor Excel | Pustaka seperti `exceljs`, dijalankan di server | |
| Hosting demo | Vercel (paket Hobby) | Lihat risiko di §10 |

### 7.1 Variabel lingkungan

```
NEXT_PUBLIC_SITE_URL=
DATABASE_URL=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_MAP_CENTER_LAT=
NEXT_PUBLIC_MAP_CENTER_LNG=
NEXT_PUBLIC_MAP_DEFAULT_ZOOM=15
```

Koordinat pusat Kelurahan Patemon diisi saat penyiapan. Sertakan `.env.example` tanpa nilai rahasia.

---

## 8. Model data

### 8.1 Tipe enum
```sql
create type submission_status as enum ('diterima', 'diproses', 'selesai', 'ditolak');
create type hide_reason as enum ('spam', 'kata_kasar', 'fitnah', 'promosi', 'data_pribadi', 'lainnya');
```

### 8.2 Tabel

**`categories`**
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | smallint, PK | |
| name | text, unik | Nama tampilan |
| sort_order | smallint | "Lainnya" selalu terakhir |
| is_active | boolean, default true | |

**`submissions`**
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | Dipakai di URL publik dan admin |
| ticket_code | text, unik, not null | Format §4.4 |
| category_id | smallint, FK → categories | |
| title | text | 5–100 karakter |
| body | text | 20–2.000 karakter |
| latitude | double precision | |
| longitude | double precision | |
| rt | text, null | 1–3 digit |
| rw | text, null | 1–3 digit |
| is_anonymous | boolean | |
| is_public | boolean, default false | Pilihan pengirim |
| is_hidden | boolean, default false | Keputusan admin |
| hidden_reason | hide_reason, null | |
| hidden_note | text, null | |
| status | submission_status, default 'diterima' | Status terkini |
| created_at | timestamptz, default now() | |
| updated_at | timestamptz | |

**`submission_identities`** (hanya ada untuk mode identitas)
| Kolom | Tipe | Keterangan |
|---|---|---|
| submission_id | uuid, PK, FK → submissions (on delete cascade) | |
| name | text | Wajib |
| whatsapp | text | Wajib, tersimpan dalam format `628...` |
| email | text, null | |
| address | text, null | |

**`submission_photos`**
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| submission_id | uuid, FK → submissions (on delete cascade) | |
| data | bytea | Isi foto (sudah dibersihkan metadata-nya) |
| mime_type | text | |
| size_bytes | integer | ≤ 5.242.880 |
| created_at | timestamptz | |

**`status_history`**
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | bigint, PK | |
| submission_id | uuid, FK → submissions (on delete cascade) | |
| status | submission_status | |
| response_note | text, null | Tanggapan untuk pelapor. Wajib jika status 'ditolak' |
| changed_by | uuid, null, FK → admins | Null untuk entri otomatis 'diterima' |
| created_at | timestamptz | |

**`admins`**
| Kolom | Tipe | Keterangan |
|---|---|---|
| user_id | uuid, PK, FK → auth.users | |
| display_name | text | |
| created_at | timestamptz | |

### 8.3 Aturan data
- Saat pengajuan dibuat, satu baris `status_history` berstatus 'diterima' ikut dibuat dalam transaksi yang sama.
- Mengubah status = memperbarui `submissions.status` dan menambah baris `status_history` dalam satu transaksi.
- Indeks: `submissions(created_at desc)`, `submissions(status)`, `submissions(is_public, is_hidden)`, `submissions(category_id)`.
- Seed: isi tabel `categories` dengan daftar §4.2.

---

## 9. Kriteria penerimaan

### Form Aspirasi
- [ ] Pengajuan anonim tersimpan tanpa baris di `submission_identities`, dan tidak ada IP atau penanda perangkat di tabel mana pun.
- [ ] Pengajuan dengan identitas menolak kiriman tanpa nama atau No. WA yang valid.
- [ ] Foto di atas 5 MB atau bukan JPEG/PNG/WebP ditolak di browser dan di server.
- [ ] Foto yang tersimpan tidak lagi memuat metadata EXIF.
- [ ] Kiriman tanpa token Turnstile yang valid ditolak server.
- [ ] Setelah berhasil, kode tiket tampil dan bisa disalin, dan tidak muncul di URL.
- [ ] Menekan Kirim dua kali dengan cepat hanya menghasilkan satu pengajuan.

### Cek Status
- [ ] Kode tiket yang benar (huruf besar/kecil bebas) menampilkan status dan riwayat lengkap.
- [ ] Kode salah menampilkan pesan netral.
- [ ] Identitas pelapor tidak pernah tampil.

### Daftar Aspirasi
- [ ] Hanya menampilkan pengajuan dengan `is_public = true` dan `is_hidden = false`.
- [ ] Tidak menampilkan identitas, kode tiket, foto, atau titik lokasi.
- [ ] Filter kategori dan status berjalan dan bisa digabung.
- [ ] Tidak ada pilihan atau label jenis pengajuan di formulir, kartu, Cek Status, panel admin, maupun file Excel.
- [ ] Membuka detail pengajuan yang disembunyikan menghasilkan 404.

### Panel admin
- [ ] Rute `/admin/*` tidak bisa dibuka tanpa login sebagai admin terdaftar.
- [ ] Mengubah status menambah baris riwayat, dan tanggapan langsung terlihat di Cek Status.
- [ ] Status Ditolak tidak bisa disimpan tanpa tanggapan.
- [ ] Menyembunyikan pengajuan langsung menghilangkannya dari Daftar Aspirasi.
- [ ] Tombol WhatsApp hanya muncul untuk mode identitas dan membuka pesan sesuai status terakhir.
- [ ] Unduh Excel menghasilkan `.xlsx` sesuai filter aktif, dengan kolom identitas kosong untuk pengajuan anonim.

### Beranda dan navigasi
- [ ] Menu Panduan dan Kontak dari halaman mana pun membuka Beranda tepat di bagiannya, dan judul bagian tidak tertutup navbar.
- [ ] Membuka `/#privasi` langsung membuka pertanyaan tentang data pribadi.
- [ ] Beranda tidak memuat skrip peta maupun Turnstile.
- [ ] Tombol Kirim Aspirasi terlihat di navbar pada semua halaman publik, termasuk di ponsel.
- [ ] Navbar tetap di atas saat digulir. Di Beranda, setelah digulir lebih dari 50 px navbar berubah ke tampilan bilah (latar terang, teks gelap, tombol hijau) tanpa menggeser susunan menu, dan kembali transparan saat gulir ≤ 50 px.

### Umum
- [ ] Semua halaman nyaman dipakai di lebar 320 px tanpa gulir horizontal.
- [ ] Semua isian bisa dioperasikan dengan keyboard dan memiliki label.
- [ ] Tidak ada teks atau angka karangan. Data yang belum ada memakai penanda `[ISI: ...]`.
- [ ] UI dan teks lolos pemeriksaan anti-slop.

---

## 10. Risiko dan batasan paket gratis

| Risiko | Dampak | Penanganan |
|---|---|---|
| Database gratis tertidur saat sepi (Neon: komputenya tidur setelah 5 menit, data tetap) | Permintaan pertama setelah sepi terasa lebih lambat beberapa detik | Tidak ada tindakan; proyek tidak dijeda permanen |
| Paket gratis Neon: batas 1 GB dan riwayat pemulihan singkat | Penulisan gagal bila penuh; data lama tidak bisa dipulihkan jauh ke belakang | Admin rutin mengunduh Excel sebagai cadangan; foto menyumbang paling banyak ukuran |
| Penyimpanan file gratis 1 GB | Foto bisa memenuhi kuota | Batas 5 MB, kompresi di browser, dan default 1 foto per pengajuan |
| Vercel Hobby dibatasi untuk pemakaian personal non-komersial | Kelayakan untuk layanan resmi kelurahan belum pasti | Aman untuk demo. Sebelum dipakai resmi, pastikan kelayakannya atau pindahkan hosting |
| Ketentuan layanan Vercel Hobby mengatur pemakaian konten pengguna | Perlu dipahami sebelum dipakai resmi | Baca ketentuan layanan Vercel sebelum dipakai resmi |
| Kiriman tampil publik tanpa persetujuan awal | Spam, kata kasar, fitnah, atau promosi sempat terlihat | Admin menyembunyikan kiriman (§4.6) dan memantau secara berkala |
| Pelapor anonim kehilangan kode tiket | Tidak bisa mengecek status | Peringatan jelas di layar sukses dan di Panduan |
| Tanpa jenis pengajuan, admin tidak bisa menyaring pengaduan dari saran | Pengaduan mendesak bisa tenggelam di antara pengajuan lain | Admin memakai filter kategori, urutan terbaru, dan pencarian kata kunci. Jika kelak dibutuhkan, kolom jenis dapat ditambahkan lagi tanpa mengubah alur warga |
| Kabar WhatsApp dikirim manual | Bergantung pada kedisiplinan admin | Tombol pesan siap kirim di halaman detail |

---

## 11. Rencana pengerjaan

Target 7 Desember 2026, dapat mundur.

1. **Fondasi:** inisialisasi Next.js + Tailwind, database PostgreSQL, skema, seed kategori, login admin, Turnstile.
2. **Alur warga:** Form Aspirasi (termasuk peta dan foto), layar sukses, Cek Status.
3. **Panel admin:** login, daftar pengajuan, detail, ubah status, sembunyikan, tombol WhatsApp, unduh Excel.
4. **Halaman publik lain:** Beranda satu halaman gulir (termasuk bagian Panduan/FAQ dan Kontak), Daftar Aspirasi, dan detail publik.
5. **Penyelesaian:** pemeriksaan kriteria penerimaan (§9), pemeriksaan anti-slop, uji di ponsel, deploy ke Vercel.
6. **Setelah `DESIGN.md` tersedia:** terapkan arahan visual dan gambar latar.

---

## 12. Keputusan yang masih terbuka

| # | Pertanyaan | Default sementara |
|---|---|---|
| 1 | Kanal aspirasi yang dipakai warga saat ini dan kendalanya | Dikosongkan di §2.1 |
| 2 | Daftar kategori final | Daftar usulan §4.2 |
| 3 | Email dan Alamat wajib atau opsional | Opsional |
| 4 | Titik lokasi wajib untuk semua pengajuan | Wajib |
| 5 | Jumlah foto per pengajuan | 1 foto |
| 6 | Foto dan titik lokasi tampil di halaman publik | Tidak tampil |
| 7 | Alamat, jam layanan, telepon, dan email kelurahan | Penanda `[ISI: ...]` |
| 8 | Nomor WhatsApp kelurahan untuk mengirim kabar | Nomor perangkat admin |
| 9 | Jumlah dan nama pemegang akun admin | 1 akun |
| 10 | Logo atau identitas visual resmi | Menunggu `DESIGN.md` |
| 11 | Peninjau isi Panduan/FAQ dari pihak kelurahan | Draf pengembang |
| 12 | Pengelola web setelah program KKN selesai | Belum ditentukan |
| 13 | Domain dan hosting untuk pemakaian resmi | Subdomain Vercel untuk demo |
