-- PDFs a client opens from a link in WhatsApp. Anyone who has the link can open that one file; nobody can list the files.
-- Only the owner can add or remove them. The name holds 128 random bits.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('docs', 'docs', true, 5242880, array['application/pdf']) on conflict (id) do nothing;
drop policy if exists docs_owner on storage.objects;
create policy docs_owner on storage.objects for all to authenticated
  using (bucket_id = 'docs' and my_role(((storage.foldername(name))[1])::uuid) = 'owner')
  with check (bucket_id = 'docs' and my_role(((storage.foldername(name))[1])::uuid) = 'owner');
