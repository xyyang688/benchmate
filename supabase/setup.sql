-- Run once in the Supabase SQL Editor AFTER `npx drizzle-kit push`.
-- Creates the public `resumes` bucket. Anyone with the link can read a resume
-- (the app shows it to PIs via getPublicUrl), but a signed-in user can only
-- upload / delete files inside their own folder: resumes/<user id>/...
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', true, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = true, file_size_limit = 5242880, allowed_mime_types = array['application/pdf'];

drop policy if exists benchmate_resume_insert on storage.objects;
create policy benchmate_resume_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists benchmate_resume_delete on storage.objects;
create policy benchmate_resume_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists benchmate_resume_read on storage.objects;
create policy benchmate_resume_read on storage.objects
  for select to public
  using (bucket_id = 'resumes');
