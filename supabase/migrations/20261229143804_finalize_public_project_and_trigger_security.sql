
 revoke execute on function public.handle_new_user() from public, anon, authenticated;
 drop policy if exists "project owner access" on public.projects;
 drop policy if exists "Public projects discoverable" on public.projects;
 create policy "Owners and public projects readable" on public.projects
 for select to authenticated
 using (owner_id=(select auth.uid()) or visibility='public');
 create policy "Owners create projects" on public.projects
 for insert to authenticated with check (owner_id=(select auth.uid()));
 create policy "Owners update projects" on public.projects
 for update to authenticated
 using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
 create policy "Owners delete projects" on public.projects
 for delete to authenticated using (owner_id=(select auth.uid()));
 