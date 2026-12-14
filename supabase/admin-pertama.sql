-- Mendaftarkan admin pertama.
-- 1) Di dashboard Supabase: Authentication > Users > Add user > Create new user
--    (isi email dan kata sandi, centang Auto Confirm User).
-- 2) Ganti email di bawah dengan email tadi, lalu jalankan.
insert into admins (user_id, display_name)
select id, 'Admin Kelurahan'
from auth.users
where email = 'GANTI-DENGAN-EMAIL-ADMIN@contoh.id';
