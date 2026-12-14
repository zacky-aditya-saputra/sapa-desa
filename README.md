# SAPA Desa

Saluran Aspirasi dan Partisipasi Aktif Masyarakat Desa, untuk Kelurahan Patemon, Kecamatan Gunungpati, Kota Semarang.

Warga mengirim aspirasi (anonim atau dengan identitas), mendapat kode tiket, dan memantau statusnya. Admin kelurahan menindaklanjuti lewat panel admin.

**Mulai dari `SETUP.md`.** Berkas itu berisi langkah demi langkah dari nol sampai situs tayang.

## Dokumen
| Berkas | Isi |
|---|---|
| `SETUP.md` | Langkah pemasangan: database Neon, Turnstile, menjalankan lokal, Vercel, admin pertama |
| `prd.md` | Spesifikasi produk (versi 1.3) |
| `DESIGN.md` | Sistem desain: warna, huruf, komponen, aturan navbar |
| `docs/mockup/` | Tempat menyimpan tangkapan layar mockup (opsional) |

## Teknologi
Next.js 16 (App Router), TypeScript, Tailwind CSS 4, PostgreSQL murni (driver `pg`, dihosting di Neon), Leaflet + OpenStreetMap, Cloudflare Turnstile, exceljs. Tanpa Supabase: login admin dan penyimpanan foto dibuat sendiri.

## Perintah
```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm test           # tes unit logika murni (kode tiket, WhatsApp, foto, validasi, filter admin, kata sandi)
npm run db:siap    # menjalankan migrasi + data awal kategori ke DATABASE_URL
npm run admin:buat # membuat admin baru atau mengganti kata sandi admin
npm run build
```

## Struktur
```
src/app/            halaman: / (Beranda), /kirim, /cek-status, /aspirasi, /admin
src/app/api/kirim   penerima pengajuan (validasi, foto, simpan transaksional)
src/components/     komponen UI
src/lib/            logika: validasi, kode tiket, foto, database (db.ts), sesi admin
src/proxy.ts        pengalihan cepat ke halaman masuk (Next 16 menggantikan middleware)
db/                 migrasi SQL dan data awal kategori
scripts/            migrasi, pembuatan admin, hash kata sandi
```

## Prinsip keamanan singkat
- Browser tidak pernah berbicara langsung ke database. Semua akses lewat server, dengan kueri berparameter.
- Mode anonim tidak menyimpan baris identitas, alamat IP, user agent, atau penanda perangkat.
- Foto: metadata (termasuk GPS) dihapus di browser lalu diperiksa ulang di server; disimpan di database dan hanya tampil ke admin yang sedang masuk.
- Login admin: kata sandi di-hash scrypt, sesi 12 jam lewat cookie httpOnly (yang disimpan hanya hash token), akun terkunci 15 menit setelah 5 kali gagal.
- Teks yang belum diisi kelurahan ditandai `[ISI: ...]` (alamat, jam layanan, telepon, email).
