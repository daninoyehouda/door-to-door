-- private photo store: the first folder of each file is the business, only its owner can reach it
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('job-photos', 'job-photos', false, 5242880, array['image/jpeg']) on conflict (id) do nothing;
drop policy if exists job_photos_owner on storage.objects;
create policy job_photos_owner on storage.objects for all to authenticated
  using (bucket_id = 'job-photos' and my_role(((storage.foldername(name))[1])::uuid) = 'owner')
  with check (bucket_id = 'job-photos' and my_role(((storage.foldername(name))[1])::uuid) = 'owner');
create index if not exists photo_job on photo (job_id);
create index if not exists time_entry_job on time_entry (job_id);
create index if not exists invoice_job on invoice (job_id);
