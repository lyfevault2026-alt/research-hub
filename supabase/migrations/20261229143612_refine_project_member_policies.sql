
 drop policy if exists "project owner manages members" on public.project_members;
 create policy "project owner inserts members" on public.project_members
 for insert to authenticated
 with check (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
 create policy "project owner updates members" on public.project_members
 for update to authenticated
 using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())))
 with check (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
 create policy "project owner deletes members" on public.project_members
 for delete to authenticated
 using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
 