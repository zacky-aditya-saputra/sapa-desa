-- Bucket foto privat (prd 6.4): maksimal 5 MB, hanya JPEG dan WebP.
-- Tanpa kebijakan pada storage.objects: hanya server (service role) yang bisa mengakses.
-- Foto dibuka admin lewat signed URL berumur pendek.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-pengajuan', 'foto-pengajuan', false, 5242880, array['image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
