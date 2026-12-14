# DESIGN.md: SAPA Desa

Arahan visual untuk web SAPA Desa (Kelurahan Patemon). File ini hanya berisi arahan desain: identitas, kepribadian, palet, tipografi, suasana, dan dial. Fitur dan alur ada di `prd.md`.

Kolom **Sumber** di setiap tabel menunjukkan asal keputusan:
- **Pemilik**: jawaban langsung pemilik proyek.
- **Gambar latar**: diambil dari piksel `latar-beranda.jpg` yang dikirim pemilik.
- **Usulan**: usulan penyusun di dalam batas jawaban pemilik, boleh diganti.

---

## 1. Design Read

> Reading this as: layanan publik aspirasi warga untuk masyarakat Kelurahan Patemon dari semua kalangan, dalam bahasa visual hangat dan tenang berlatar alam, dial ENERGY 1 / RHYTHM 1 / MOTION 2.

```
Dial: ENERGY 1 / RHYTHM 1 / MOTION 2
```

| Dial | Nilai | Artinya untuk web ini | Sumber |
|---|---|---|---|
| ENERGY | 1 (tenang) | Tidak berteriak. Satu fokus per layar, banyak ruang kosong, tanpa dekorasi tambahan | Pemilik |
| RHYTHM | 1 (seragam) | Tata letak konsisten dan mudah ditebak. Rata kiri, satu kolom teks, kisi sederhana | Pemilik |
| MOTION | 2 (seimbang) | Transisi halus dan muncul-saat-digulir yang tipis. Tanpa paralaks atau animasi panjang | Pemilik |

---

## 2. Identitas dan kepribadian

| Aspek | Arahan | Sumber |
|---|---|---|
| Kepribadian | **Hangat, tenang, sederhana** | Pemilik |
| Logo | Cukup tulisan **SAPA Desa** (wordmark), tanpa ikon | Pemilik |
| Tema | Alam, hijau, ramah lingkungan | Pemilik |
| Prinsip utama | Ramah dan mudah dipakai semua kalangan | Pemilik |
| Suasana | Gambar alam dominan di Beranda. Halaman lain polos dan terang | Pemilik |
| Motif khas | Tidak ada. Identitas datang dari foto latar, palet dari foto itu, dan wordmark | Pemilik |
| Mode gelap | Tidak ada. Hanya mode terang, tanpa tombol ganti tema | Usulan |

**Wordmark:** "SAPA" dan "Desa" ditulis dengan huruf judul (§4), berat 600, warna `hijau-900`. Di atas foto Beranda (navbar transparan), wordmark berwarna putih (§6.1). Favicon memakai huruf "S" dari huruf judul, putih di atas `hijau-600`.

---

## 3. Palet warna

Semua warna dasar diambil dari piksel gambar latar (embung, pepohonan, langit pagi, pagar biru, jalan setapak). Rona terang (`-100`, `surface`) adalah campuran warna dasar dengan putih.

### 3.1 Token

| Token | Hex | Asal di gambar | Peran |
|---|---|---|---|
| `hijau-900` | `#2D3126` | Bayangan pepohonan | Teks utama, judul, wordmark |
| `hijau-700` | `#394637` | Rimbun daun gelap | Hover tombol utama, latar footer |
| `hijau-600` | `#4E583D` | Daun | Tombol utama, penanda aktif |
| `hijau-500` | `#5A6934` | Daun terkena cahaya | Garis/ikon dekoratif, penanda peta. **Bukan untuk teks** |
| `hijau-100` | `#E1E4DA` | Campuran `hijau-500` + putih | Latar chip "Selesai", latar pilihan terpilih |
| `krem` | `#F9F1E0` | Langit dekat matahari | Latar halaman |
| `surface` | `#FDF9F3` | Campuran `krem` + putih | Kartu, isian formulir, panel admin |
| `garis` | `#D4CEBF` | Campuran `hijau-900` + `krem` | Garis pemisah, tepi kartu |
| `garis-input` | `#89877A` | Campuran `hijau-900` + `krem` | Tepi isian formulir (kontras 3,45:1) |
| `tanah` | `#524935` | Tanah dan batang pohon | Teks sekunder, keterangan, tanggal |
| `senja` | `#F1C9AE` | Awan jingga | **Satu-satunya aksen** (§3.3) |
| `senja-100` | `#F7E1D2` | Campuran `senja` + putih | Latar chip "Diproses" |
| `langit` | `#9BB5CD` | Langit biru | Sumber rona `langit-100` |
| `langit-100` | `#D7E1EB` | Campuran `langit` + putih | Latar chip "Diterima" |
| `pagar` | `#023F66` | Tiang pagar biru | Tautan, cincin fokus, teks chip "Diterima" |
| `merah` | `#9A3324` | **Bukan dari gambar** | Pesan galat dan teks chip "Ditolak" |
| `merah-100` | `#EEDFDC` | Campuran awan merah muda + putih | Latar chip "Ditolak", latar ringkasan galat |

`merah` sengaja ditambahkan di luar gambar karena galat formulir dan status Ditolak butuh warna peringatan yang jelas. Kebutuhan ini fungsional, bukan dekorasi.

### 3.2 Pasangan teks yang sudah diuji (WCAG 2.2 AA)

| Teks | Latar | Kontras | Status |
|---|---|---|---|
| `hijau-900` | `krem` | 11,84 | Lolos |
| `hijau-900` | `surface` | 12,68 | Lolos |
| `tanah` | `krem` | 7,91 | Lolos |
| putih | `hijau-600` | 7,53 | Lolos |
| putih | `hijau-700` | 9,98 | Lolos |
| `pagar` | `krem` | 9,81 | Lolos |
| `pagar` | `langit-100` | 8,32 | Lolos |
| `hijau-900` | `senja` | 8,68 | Lolos |
| `hijau-900` | `senja-100` | 10,55 | Lolos |
| `hijau-900` | `hijau-100` | 10,33 | Lolos |
| `merah` | `merah-100` | 5,65 | Lolos |
| `merah` | `surface` | 6,97 | Lolos |
| `garis-input` | `surface` | 3,45 | Lolos (batas komponen non-teks 3:1) |

Larangan:
- `hijau-500`, `senja`, `langit`, dan `garis` tidak dipakai sebagai warna teks.
- Teks putih tidak diletakkan langsung di atas foto tanpa lapisan gelap (§5.2).

### 3.3 Aksen tunggal: `senja`
Satu aksen, dipakai hanya di momen terpenting:
- Panel **kode tiket** di layar sukses setelah mengirim (latar `senja`, teks `hijau-900`).
- Kotak hasil di halaman **Cek Status** yang menampilkan status terkini.

Di luar dua tempat itu, `senja` hanya muncul sebagai rona `senja-100` di chip "Diproses". Tidak untuk tombol, ikon, garis, atau latar bagian.

### 3.4 Warna status
Warna tidak pernah menjadi satu-satunya penanda: chip selalu berisi teks status dan ikon.

| Status | Latar | Teks | Ikon |
|---|---|---|---|
| Diterima | `langit-100` | `pagar` | Kotak masuk |
| Diproses | `senja-100` | `hijau-900` | Jam |
| Selesai | `hijau-100` | `hijau-900` | Centang |
| Ditolak | `merah-100` | `merah` | Silang |

---

## 4. Tipografi

Jawaban pemilik: **judul berkarakter, isi tetap polos**. Nama huruf berikut adalah usulan di dalam arahan itu.

| Peran | Huruf | Alasan | Sumber |
|---|---|---|---|
| Judul dan wordmark | **Fraunces** (serif lembut, variabel) | Ujung hurufnya membulat, terasa hangat dan bersahabat tanpa terkesan main-main. Membuat judul berkarakter sementara isi tetap polos | Usulan |
| Isi, tombol, formulir, admin | **Plus Jakarta Sans** | Huruf sans yang jernih dan mudah dibaca di layar kecil, dirancang studio huruf Indonesia (Tokotype). Mendukung semua karakter Bahasa Indonesia | Usulan |

Pengaturan Fraunces: `SOFT` 100, `WONK` 0, `opsz` otomatis, berat 600. Huruf judul tidak dipakai untuk teks panjang, isian formulir, atau tabel.

Keduanya gratis di Google Fonts dan dimuat lewat `next/font` (di-*host* sendiri, `display: swap`, hanya *subset* latin).

### 4.1 Skala

| Gaya | Huruf | Ukuran (ponsel → desktop) | Tinggi baris | Berat |
|---|---|---|---|---|
| H1 | Fraunces | 32 → 52 px (`clamp(2rem, 1.4rem + 3vw, 3.25rem)`) | 1,12 | 600 |
| H2 | Fraunces | 26 → 36 px | 1,2 | 600 |
| H3 | Plus Jakarta Sans | 19 → 21 px | 1,35 | 700 |
| Isi | Plus Jakarta Sans | 16 → 17 px | 1,65 | 400 |
| Isi tebal / label | Plus Jakarta Sans | 16 px | 1,5 | 600 |
| Keterangan | Plus Jakarta Sans | 14 px | 1,5 | 500 |
| Tombol | Plus Jakarta Sans | 16 px | 1 | 600 |
| Kode tiket | Plus Jakarta Sans | 28 → 34 px, `letter-spacing: 0.06em`, `tabular-nums` | 1,2 | 700 |

Aturan:
- Teks isi tidak pernah di bawah 16 px. Ukuran 14 px hanya untuk keterangan pendek (tanggal, catatan isian).
- Lebar baris teks maksimal 68 karakter (`max-width: 68ch`).
- Judul memakai huruf kapital biasa, bukan huruf besar semua. Tidak ada label huruf besar dengan spasi lebar.
- Kode tiket tidak memakai huruf *monospace*. Alfabet kode sudah membuang karakter yang mirip.

---

## 5. Gambar latar Beranda

### 5.1 Berkas
- Sumber: foto embung berpagar biru dengan pepohonan saat matahari terbit, dikirim pemilik (2576 × 1438 px).
- Simpan sebagai `public/images/latar-beranda.jpg`. Sajikan lewat `next/image` dalam format AVIF/WebP dengan lebar 640, 1280, 1920, dan 2576 px, `priority` aktif.
- Foto bersifat suasana: `alt=""`, karena judul di atasnya sudah menyampaikan isi.
- Lokasi foto **[PERLU DIKONFIRMASI]**. Jika benar di Patemon, tambahkan keterangan kecil di pojok bawah, misalnya "Foto: [ISI: nama tempat], Patemon". Jika bukan, jangan beri keterangan lokasi.

### 5.2 Penempatan dan keterbacaan
- Hero setinggi layar: `min-height: 82svh` di ponsel, `min(88vh, 760px)` di desktop.
- Titik fokus: `object-position: 50% 45%` di desktop, `50% 55%` di ponsel agar embung dan barisan pohon tetap terlihat.
- Judul, kalimat pengantar, dan tombol diletakkan **rata kiri di bagian bawah** hero, bukan di tengah.
- Lapisan gelap untuk keterbacaan:
  ```css
  linear-gradient(to top,
    rgba(45,49,38,0.85) 0%,
    rgba(45,49,38,0.75) 40%,
    rgba(45,49,38,0) 75%)
  ```
  Seluruh blok teks (judul, pengantar, tombol) wajib berada di 40% bagian bawah hero, termasuk di ponsel. Di area itu, teks putih tetap ≥ 6,3:1 walaupun berada di atas bagian foto yang paling terang. Bersama lapisan gelap atas untuk navbar (§6.1), ini satu-satunya gradasi di seluruh situs, dan fungsinya hanya menjaga keterbacaan.
- Foto tidak diberi efek *zoom*, paralaks, *blur*, atau filter warna tambahan.

---

## 6. Komponen

### 6.1 Navbar
- **Di atas hero Beranda: transparan, mengikuti referensi pemilik.** Tanpa latar, tanpa tepi, tanpa *blur*. Wordmark dan tautan berwarna putih (berat 500) langsung di atas foto. Pada keadaan ini efek kaca ada di **tombol** Kirim Aspirasi, bukan di bilah navbar.
- Keterbacaan teks navbar dijaga lapisan gelap tipis di bagian atas hero (tinggi 220px):
  ```css
  linear-gradient(to bottom,
    rgba(45,49,38,0.70) 0%,
    rgba(45,49,38,0.62) 45%,
    rgba(45,49,38,0) 100%)
  ```
  Di tinggi teks navbar, kontras teks putih ≥ 5:1 walaupun berada di atas bagian langit yang paling terang. Lapisan ini bersama lapisan bawah (§5.2) adalah satu-satunya gradasi di seluruh situs.
- **Navbar selalu menempel di atas layar** (`position: fixed; top: 0`) di semua halaman, dan konten halaman diberi jarak atas setinggi navbar (72px), kecuali Beranda yang navbarnya melayang di atas foto hero.
- **Berubah setelah digulir 50 px.** Begitu `window.scrollY` lebih dari 50, navbar langsung berpindah dari keadaan transparan ke **keadaan bilah**. Susunan tidak berubah sama sekali: tinggi tetap 72px, posisi wordmark, tautan, dan tombol tidak bergeser. Yang berubah hanya warna dan latar:
  - Latar `rgba(253,249,243,0.88)` (`surface`) + `backdrop-filter: blur(16px)`, tepi bawah 1px `garis`.
  - Wordmark dan tautan `hijau-900`, penanda aktif garis bawah 2px `hijau-600`.
  - Tombol **Kirim Aspirasi** berganti dari kaca ke varian **utama** (`hijau-600`, teks putih).
  - Kontras teks gelap di atas bilah ≥ 11:1, karena bilah hampir buram sehingga foto di bawahnya tidak mengganggu.
  - Kembali ke ≤ 50 px, navbar kembali transparan. Pakai satu *threshold* yang sama untuk naik dan turun, dengan `requestAnimationFrame` agar tidak berat.
  - Di halaman selain Beranda (tidak ada foto hero), navbar langsung dalam keadaan bilah sejak awal.
  - Bila `prefers-reduced-motion` aktif, perubahan terjadi tanpa transisi.
- Isi: wordmark di kiri, lalu tautan Beranda, Daftar Aspirasi, Cek Status, Panduan (`/#panduan`), dan Kontak (`/#kontak`) di tengah/kanan. Tombol **Kirim Aspirasi** di paling kanan: varian **kaca** saat navbar transparan di atas hero (seperti tombol Install pada referensi), varian **utama** setelah digulir 50 px.
- Tautan Panduan dan Kontak menuju bagian di Beranda, bukan halaman sendiri. P1: saat berada di Beranda, tautan bagian yang sedang terlihat diberi penanda aktif berupa garis bawah 2px `hijau-600`. Penanda ini bukan latar kapsul.
- Ponsel (< 768 px): perilaku sama. Transparan di atas hero (wordmark dan ikon menu putih), lalu menjadi bilah setelah digulir 50 px (wordmark dan ikon menu `hijau-900`). Wordmark di kiri, lalu tombol **Kirim Aspirasi** versi ringkas (tinggi 40px, area sentuh tetap 44px, varian kaca di atas hero), lalu tombol menu (ikon tiga garis, 44 × 44 px) di paling kanan. Di layar di bawah 360px, label tombol disingkat menjadi "Kirim". Jadi tombol kirim selalu terlihat tanpa membuka menu.
- Menu ponsel terbuka sebagai panel padat `surface` dari atas, bukan kaca. Isinya tautan dalam daftar bertumpuk dengan area sentuh penuh selebar layar. Memilih tautan jangkar menutup panel lalu menggulir ke bagian itu.

### 6.2 Tombol
Bentuk tombol membulat penuh (`border-radius: 9999px`), mengikuti referensi yang disukai pemilik. Bentuk membulat penuh **hanya untuk tombol**. Isian, kartu, dan chip memakai sudut yang lebih kecil (§7).

| Varian | Tampilan | Dipakai untuk |
|---|---|---|
| Utama | Latar `hijau-600`, teks putih. Hover `hijau-700` | Satu aksi terpenting per layar: Kirim Aspirasi, Kirim, Simpan status. Juga tombol Kirim Aspirasi di navbar setelah digulir 50 px |
| **Kaca** | Latar `rgba(45,49,38,0.40)` + `backdrop-filter: blur(12px)`, tepi 1px `rgba(255,255,255,0.45)`, teks putih (kontras ≥ 6,7:1 di area teks hero dan navbar). Hover: latar 0,55 | **Paling banyak dua elemen terlihat bersamaan.** Di paling atas: tombol **Kirim Aspirasi** di navbar (ke-1) dan tombol **Cek Status** di hero (ke-2). Setelah digulir 50 px: **bilah navbar** (ke-1, bukan tombolnya) dan tombol Cek Status selama masih terlihat (ke-2) |
| Sekunder | Latar transparan, tepi 1,5px `hijau-600`, teks `hijau-900`. Hover latar `hijau-100` | Aksi kedua di luar hero: Salin Kode, Unduh Excel, Batal |
| Teks | Teks `pagar` bergaris bawah | Aksi ringan di dalam kalimat |
| Bahaya | Latar `merah`, teks putih | Konfirmasi Ditolak di admin |

Ukuran: tinggi minimal 48 px (ponsel dan desktop), padding horizontal 24 px. Semua tombol punya keadaan hover, aktif (sedikit lebih gelap), fokus (§6.8), dan nonaktif (opasitas 0,5, `cursor: not-allowed`).

**Batas efek kaca:** tidak pernah lebih dari dua elemen kaca terlihat bersamaan. Elemen yang boleh berkaca hanya tombol Kirim Aspirasi di navbar (selama transparan), bilah navbar (setelah digulir 50 px), dan tombol Cek Status di hero. Kartu, modal, panel menu ponsel, formulir, dan panel admin tidak memakai kaca. Saat navbar berubah menjadi bilah, tombolnya sudah berganti ke varian utama, sehingga totalnya tetap dua.

### 6.3 Kartu
- Latar `surface`, tepi 1px `garis`, sudut 14px, tanpa bayangan.
- Padding 20px (ponsel) / 24px (desktop).
- Kartu aspirasi di Daftar Aspirasi: chip status di atas kanan, kategori sebagai teks keterangan `tanah` (bukan chip), judul H3, potongan isi 3 baris, tanggal di bawah. Seluruh kartu dapat diklik, ditandai garis bawah pada judul saat hover.

### 6.4 Formulir
- Satu kolom, lebar maksimal 640px, rata kiri.
- Dikelompokkan per bagian bernomor dengan judul H3: "1. Isi pengajuan" (kategori, judul, isi), "2. Lokasi", "3. Foto", "4. Pengirim" (mode pengirim dan, jika memilih identitas, data diri), "5. Kirim". Tidak ada pilihan jenis pengajuan (aspirasi, kritik, saran, pengaduan disatukan).
- Label selalu tampil di atas isian (`hijau-900`, 600). Petunjuk di bawah label (`tanah`, 14px).
- Isian: latar `surface`, tepi 1,5px `garis-input`, sudut 10px, tinggi minimal 48px. Fokus: tepi `pagar` + cincin fokus (§6.8).
- **Mode pengirim** (Anonim / Dengan identitas) ditampilkan sebagai pilihan besar (kotak pilihan berukuran sentuh lebar), bukan dropdown. Pilihan terpilih: latar `hijau-100`, tepi 2px `hijau-600`, tanda centang.
- Kategori memakai `<select>` bawaan agar nyaman di ponsel.
- Galat: teks `merah` dengan ikon di bawah isian, tepi isian `merah`. Jika ada lebih dari satu galat setelah menekan Kirim, tampilkan ringkasan di atas formulir (latar `merah-100`) yang berisi tautan ke setiap isian bermasalah.
- Unggah foto: area seret-atau-pilih dengan tepi putus-putus `garis-input`, sudut 14px. Setelah dipilih, tampil pratinjau kecil dengan tombol Hapus.

### 6.5 Peta
- Tinggi 280px di ponsel, 360px di desktop, sudut 14px, tepi 1px `garis`.
- Penanda lokasi berwarna `hijau-600` dengan titik putih.
- Tombol "Gunakan lokasi saya" adalah tombol sekunder di atas peta, bukan di dalam peta.
- Atribusi OpenStreetMap tetap terlihat.

### 6.6 Chip status
- Sudut 6px (bukan membulat penuh), padding 4 × 10px, teks 14px berat 600, ikon 16px di kiri.
- Warna sesuai §3.4.
- Ini satu-satunya "label kecil" di situs, karena fungsinya menunjukkan status nyata. Tidak ada label kecil di atas judul.

### 6.7 Panel kode tiket dan riwayat status
- **Panel kode tiket** (layar sukses): latar `senja`, sudut 14px, padding 24px. Isinya label "Kode tiket Anda", kode dengan gaya kode tiket (§4.1), dan tombol sekunder **Salin**. Setelah disalin, label tombol berubah menjadi "Tersalin" selama 2 detik.
- **Riwayat status** (Cek Status dan admin): garis waktu vertikal, garis 2px `garis`. Titik berwarna sesuai status, terbaru di atas. Setiap entri berisi status, tanggal dan waktu WIB, dan tanggapan admin (jika ada).

### 6.8 Fokus dan interaksi
- Cincin fokus: `outline: 3px solid #023F66; outline-offset: 2px` untuk semua elemen interaktif. Pakai `:focus-visible`.
- Semua elemen interaktif memakai `cursor: pointer`, dan yang nonaktif memakai `cursor: not-allowed`.
- Area sentuh minimal 44 × 44 px.

### 6.9 Ikon
- Satu set ikon garis yang konsisten (misalnya Lucide), ketebalan 1,75, ukuran 20px (16px di chip).
- Ikon selalu ditemani teks. Satu-satunya ikon tanpa teks adalah tombol menu ponsel, dan tombol itu wajib memiliki `aria-label`.
- Tidak memakai emoji sebagai ikon.

### 6.10 Footer
- Latar `hijau-700`, teks `krem`. Isinya wordmark, nama Kelurahan Patemon, dan tautan yang sama dengan navbar (termasuk `/#panduan` dan `/#kontak`). Rincian kontak tidak diulang di footer, karena sudah ada di bagian Kontak tepat di atasnya.
- Tanpa formulir langganan, ikon media sosial (kecuali kelurahan memang punya akun resmi **[PERLU DIKONFIRMASI]**), atau teks hak cipta yang berlebihan.

### 6.11 Daftar tanya-jawab (FAQ)
- Memakai `<details>`/`<summary>` bawaan browser.
- Setiap butir dipisah garis bawah 1px `garis`, tanpa kartu atau latar.
- Baris pertanyaan: tinggi minimal 56px, teks Plus Jakarta Sans 17px berat 600 `hijau-900`, ikon tambah di kanan yang berputar 45° (menjadi silang) dalam 150ms saat dibuka.
- Jawaban: teks isi `hijau-900`, maksimal 68ch, jarak bawah 20px.
- Fokus keyboard memakai cincin fokus (§6.8) pada baris pertanyaan.

### 6.12 Panel admin
- Memakai token yang sama, tanpa foto latar, tanpa efek kaca, dan tanpa animasi muncul-saat-digulir.
- Latar `krem`, tabel di atas `surface`. Baris tabel dipisah garis 1px `garis`, dan hover baris berlatar `hijau-100`.
- Kerapatan lebih tinggi: padding sel 12 × 16px, teks isi 15px boleh dipakai **hanya di tabel admin**.
- Di ponsel, tabel berubah menjadi daftar kartu bertumpuk (satu kartu per pengajuan), bukan tabel yang digulir ke samping.

---

## 7. Bentuk, ruang, dan tata letak

| Elemen | Sudut |
|---|---|
| Tombol | Membulat penuh (9999px) |
| Kartu, panel, peta, area unggah | 14px |
| Isian formulir | 10px |
| Chip status | 6px |

**Bayangan:** hampir tidak ada. Hanya satu bayangan lembut untuk lapisan yang melayang (menu ponsel, dialog konfirmasi): `0 8px 24px rgba(45,49,38,0.12)`.

**Ruang** (kelipatan 4px):
- Jarak antarbagian: 64px di ponsel, 96px di desktop.
- Lebar kontainer maksimal 1120px, dengan padding samping 20px (ponsel) / 32px (desktop).
- Teks panjang (jawaban FAQ, detail aspirasi) maksimal 68ch.

**Responsif:**
- Rancang dari lebar 320px ke atas. Titik henti mengikuti Tailwind: `sm` 640, `md` 768, `lg` 1024, `xl` 1280.
- Tidak boleh ada gulir horizontal di lebar mana pun.
- Daftar Aspirasi: 1 kolom (ponsel), 2 kolom (`md`), 3 kolom (`lg`).
- Formulir dan Cek Status tetap satu kolom di semua ukuran.

**Beranda satu halaman gulir** (RHYTHM 1: konsisten, tetapi tidak setiap bagian memakai pola "judul tengah + kisi kartu"). Urutan bagian:

1. **Hero** (`#beranda`): foto latar (§5).
2. **Cara kerja** (`#cara-kerja`): daftar bernomor 1–3, satu baris di desktop dan bertumpuk di ponsel. Angka memakai huruf judul. Tanpa kartu.
3. **Anonim atau dengan identitas** (`#anonim`): dua kolom teks berdampingan (bertumpuk di ponsel) dengan garis pemisah vertikal `garis`. Di bawahnya satu tombol utama **Kirim Aspirasi**. Tanpa kartu.
4. **Aspirasi terbaru** (`#aspirasi-terbaru`, P1): 3 kartu (§6.3) dan tautan teks "Lihat semua aspirasi".
5. **Panduan dan FAQ** (`#panduan`): di desktop (`lg`) dua kolom. Kolom kiri (sepertiga) berisi judul bagian dan satu kalimat pengantar, menempel saat digulir. Kolom kanan berisi daftar tanya-jawab (§6.11). Di ponsel menjadi satu kolom.
6. **Kontak** (`#kontak`): berlatar pita `surface` selebar layar, dibatasi garis `garis` di atas dan bawah, sebagai penanda akhir halaman. Isinya daftar label dan nilai (alamat, jam layanan, telepon/WA, email) dalam dua kolom di desktop dan satu kolom di ponsel. Tautan telepon memakai `tel:`, WhatsApp memakai `https://wa.me/`, dan email memakai `mailto:`.
7. **Footer** (§6.10).

Aturan Beranda:
- Semua judul bagian rata kiri dan memakai H2.
- Setiap bagian punya `scroll-margin-top` setinggi navbar + 16px.
- Jarak antarbagian mengikuti aturan ruang di atas. Pemisah antarbagian cukup ruang kosong, kecuali pita Kontak.

---

## 8. Gerak (MOTION 2)

| Gerak | Aturan |
|---|---|
| Transisi hover/fokus | Warna, latar, dan tepi berubah dalam 150ms `ease-out` |
| Muncul saat digulir | Hanya bagian-bagian di Beranda (kecuali hero): `opacity` 0→1 dan `translateY` 8px→0, 300ms `ease-out`, sekali per bagian. Tidak per kartu, tidak bertahap satu per satu. Bagian yang dituju lewat tautan jangkar langsung tampil tanpa menunggu animasi |
| Gulir ke jangkar | `scroll-behavior: smooth` untuk tautan Panduan/Kontak, dimatikan bila `prefers-reduced-motion` aktif |
| Buka-tutup FAQ | Ikon berputar 150ms. Tinggi jawaban tidak dianimasikan |
| Navbar transparan → bilah (setelah gulir 50 px) | Transisi latar, warna teks, dan varian tombol dalam 200ms. Susunan tidak bergeser |
| Menu ponsel | Geser turun 200ms |
| Konfirmasi salin | Label tombol berganti, tanpa animasi tambahan |
| Dilarang | Paralaks, *zoom* foto, animasi berulang, penghitung angka berjalan, animasi lebih dari 400ms |

Semua gerak dimatikan bila `prefers-reduced-motion: reduce` aktif (elemen langsung tampil).

---

## 9. Hal yang dihindari

Dari jawaban pemilik:
- Gaya terlalu ramai.
- Tampilan tidak rapi.
- Tampilan tidak responsif di ponsel.
- Gelembung atau kapsul kecil di atas judul atau teks.

Turunan dari jawaban di atas dan aturan anti-slop:
- Efek kaca di lebih dari dua elemen (§6.2).
- Gradasi selain lapisan gelap hero, termasuk latar gradasi, teks gradasi, bulatan buram, atau *mesh gradient*.
- Efek *glow*, *noise*, pola titik/kisi dekoratif.
- Semua elemen berbentuk kapsul. Bentuk membulat penuh hanya untuk tombol.
- Label huruf besar dengan spasi lebar di atas judul.
- Angka statistik, testimoni, atau klaim yang tidak berdasar data.
- Ilustrasi 3D, gambar stok orang tersenyum, dan emoji sebagai ikon.
- Setiap bagian berpola sama (judul tengah + subjudul + kisi kartu identik).

---

## 10. Referensi

| Referensi | Yang diambil | Yang tidak diambil | Sumber |
|---|---|---|---|
| Halaman beranda situs antislop (tangkapan layar dari pemilik) | Navbar transparan dengan teks putih langsung di atas foto, satu tombol kaca di kanan atas, dan foto latar penuh layar. Judul besar langsung di atas foto | Palet merah gelap, ilustrasi, suasana dramatis, judul raksasa di tengah, kotak perintah bergaya terminal | Pemilik |

---

## 11. Belum diputuskan

| # | Hal | Default sementara |
|---|---|---|
| 1 | Pengganti huruf judul dan isi, jika Fraunces / Plus Jakarta Sans tidak disukai | Fraunces + Plus Jakarta Sans |
| 2 | Lokasi foto latar (apakah di Patemon) | Tanpa keterangan lokasi |
| 3 | Akun media sosial resmi kelurahan untuk footer | Tidak ditampilkan |
