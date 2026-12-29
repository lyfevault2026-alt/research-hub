
drop policy if exists "research files owner read" on storage.objects;
create policy "research files collaborators read" on storage.objects for select to authenticated
using (
 bucket_id='research-files' and exists(
  select 1 from public.pdf_documents f
  where f.storage_path=name and (
   f.owner_id=(select auth.uid()) or
   (f.project_id is not null and (
    exists(select 1 from public.projects p where p.id=f.project_id and p.owner_id=(select auth.uid())) or
    exists(select 1 from public.project_members m where m.project_id=f.project_id and m.user_id=(select auth.uid()))
   ))
  )
 )
);
drop policy if exists "Realtime document collaborators receive" on realtime.messages;
create policy "Realtime document collaborators receive" on realtime.messages for select to authenticated
using (
 exists(select 1 from public.documents d
  where ('doc:'||d.id::text)=realtime.topic()
  and (d.owner_id=(select auth.uid()) or
   (d.project_id is not null and (
    exists(select 1 from public.projects p where p.id=d.project_id and p.owner_id=(select auth.uid())) or
    exists(select 1 from public.project_members m where m.project_id=d.project_id and m.user_id=(select auth.uid()))
   ))
  )
 )
);
drop policy if exists "Realtime document editors send" on realtime.messages;
create policy "Realtime document editors send" on realtime.messages for insert to authenticated
with check (
 exists(select 1 from public.documents d
  where ('doc:'||d.id::text)=realtime.topic()
  and (d.owner_id=(select auth.uid()) or
   (d.project_id is not null and (
    exists(select 1 from public.projects p where p.id=d.project_id and p.owner_id=(select auth.uid())) or
    exists(select 1 from public.project_members m where m.project_id=d.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor'))
   ))
  )
 )
);
