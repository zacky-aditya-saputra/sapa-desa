-- Kategori awal (prd 4.2). Daftar ini usulan, perlu dikonfirmasi kelurahan.
-- "Lainnya" selalu di urutan terakhir. Aman dijalankan ulang.
insert into categories (name, sort_order) values
  ('Jalan dan Infrastruktur', 1),
  ('Drainase dan Banjir', 2),
  ('Kebersihan dan Sampah', 3),
  ('Lingkungan dan Penghijauan', 4),
  ('Penerangan Jalan', 5),
  ('Air Bersih', 6),
  ('Keamanan dan Ketertiban', 7),
  ('Kesehatan', 8),
  ('Pendidikan', 9),
  ('Sosial dan Kemasyarakatan', 10),
  ('Ekonomi dan UMKM', 11),
  ('Pelayanan Administrasi Kelurahan', 12),
  ('Lainnya', 99)
on conflict (name) do nothing;
