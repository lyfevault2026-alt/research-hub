-- Reconcile local migration history with the already-applied production migration.
-- Remove the self-referential SELECT policy that caused recursive RLS evaluation.
drop policy if exists "Project members can see project member list" on public.project_members;

-- Keep member visibility limited to the signed-in member's own row.
drop policy if exists "project member self read" on public.project_members;
create policy "project member self read"
on public.project_members for select to authenticated
using ((select auth.uid()) = user_id);

-- Project owners manage membership through explicit, non-recursive project ownership checks.
drop policy if exists "project owner manages members" on public.project_members;
drop policy if exists "project owner inserts members" on public.project_members;
drop policy if exists "project owner updates members" on public.project_members;
drop policy if exists "project owner deletes members" on public.project_members;

create policy "project owner inserts members"
on public.project_members for insert to authenticated
with check (exists (
  select 1 from public.projects p
  where p.id = project_id and p.owner_id = (select auth.uid())
));

create policy "project owner updates members"
on public.project_members for update to authenticated
using (exists (
  select 1 from public.projects p
  where p.id = project_id and p.owner_id = (select auth.uid())
))
with check (exists (
  select 1 from public.projects p
  where p.id = project_id and p.owner_id = (select auth.uid())
));

create policy "project owner deletes members"
on public.project_members for delete to authenticated
using (exists (
  select 1 from public.projects p
  where p.id = project_id and p.owner_id = (select auth.uid())
));
