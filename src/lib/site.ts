// Konten situs yang tidak boleh dikarang (prd 0, butir 3).
// Data yang belum diberikan kelurahan memakai penanda [ISI: ...].
export const SITE_NAME = "SAPA Desa";
export const SITE_LONG_NAME =
  "Saluran Aspirasi dan Partisipasi Aktif Masyarakat Desa";
export const SITE_REGION = "Kelurahan Patemon, Kecamatan Gunungpati, Kota Semarang";

export const CONTACT = {
  address: "[ISI: alamat]",
  hours: "[ISI: jam layanan]",
  phone: "[ISI: nomor]",
  email: "[ISI: email]",
};

export const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/aspirasi", label: "Daftar Aspirasi" },
  { href: "/cek-status", label: "Cek Status" },
  { href: "/#panduan", label: "Panduan" },
  { href: "/#kontak", label: "Kontak" },
] as const;

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // prd 5.3
