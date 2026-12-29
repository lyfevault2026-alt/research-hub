
drop policy if exists "versions owner access" on public.document_versions;
drop policy if exists "versions collaborators read" on public.document_versions;
drop policy if exists "versions editors create" on public.document_versions;
drop policy if exists "versions editors update" on public.document_versions;
drop policy if exists "versions editors delete" on public.document_versions;
create policy "versions collaborators read" on public.document_versions
for select to authenticated
using (
 exists (
  select 1 from public.documents d
  where d.id = document_versions.document_id
  and (
   d.owner_id = (select auth.uid())
   or (
    d.project_id is not null
    and (
     exists (select 1 from public.projects p where p.id=d.project_id and p.owner_id=(select auth.uid()))
     or exists (select 1 from public.project_members m where m.project_id=d.project_id and m.user_id=(select auth.uid()))
    )
   )
  )
 )
);
create policy "versions editors create" on public.document_versions
for insert to authenticated
with check (
 owner_id=(select auth.uid())
 and exists (
  select 1 from public.documents d
  where d.id=document_versions.document_id
  and (
   d.owner_id=(select auth.uid())
   or (
    d.project_id is not null
    and (
     exists (select 1 from public.projects p where p.id=d.project_id and p.owner_id=(select auth.uid()))
     or exists (select 1 from public.project_members m where m.project_id=d.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor'))
    )
   )
  )
 )
);
create policy "versions editors update" on public.document_versions
for update to authenticated
using (
 exists (
  select 1 from public.documents d
  where d.id=document_versions.document_id
  and (
   d.owner_id=(select auth.uid())
   or (
    d.project_id is not null
    and (
     exists (select 1 from public.projects p where p.id=d.project_id and p.owner_id=(select auth.uid()))
     or exists (select 1 from public.project_members m where m.project_id=d.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor'))
    )
   )
  )
 )
)
with check (
 exists (
  select 1 from public.documents d
  where d.id=document_versions.document_id
  and (
   d.owner_id=(select auth.uid())
   or (
    d.project_id is not null
    and (
     exists (select 1 from public.projects p where p.id=d.project_id and p.owner_id=(select auth.uid()))
     or exists (select 1 from public.project_members m where m.project_id=d.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor'))
    )
   )
  )
 )
);
create policy "versions editors delete" on public.document_versions
for delete to authenticated
using (
 exists (
  select 1 from public.documents d
  where d.id=document_versions.document_id
  and (
   d.owner_id=(select auth.uid())
   or (
    d.project_id is not null
    and (
     exists (select 1 from public.projects p where p.id=d.project_id and p.owner_id=(select auth.uid()))
     or exists (select 1 from public.project_members m where m.project_id=d.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor'))
    )
   )
  )
 )
);
