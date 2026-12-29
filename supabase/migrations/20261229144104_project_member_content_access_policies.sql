
-- Project collaborators can read project-scoped work; private, unassigned records remain owner-only.
create policy "Project members read documents" on public.documents for select to authenticated
using (project_id is not null and exists (select 1 from public.projects p where p.id=documents.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid())))));
create policy "Project editors add documents" on public.documents for insert to authenticated
with check (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=documents.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));
create policy "Project editors update own documents" on public.documents for update to authenticated
using (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=documents.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))))
with check (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=documents.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));
create policy "Project editors delete own documents" on public.documents for delete to authenticated
using (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=documents.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));

create policy "Project members read notes" on public.notes for select to authenticated
using (project_id is not null and exists (select 1 from public.projects p where p.id=notes.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid())))));
create policy "Project editors add notes" on public.notes for insert to authenticated
with check (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=notes.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));
create policy "Project editors update own notes" on public.notes for update to authenticated
using (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=notes.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))))
with check (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=notes.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));
create policy "Project editors delete own notes" on public.notes for delete to authenticated
using (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=notes.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));

create policy "Project members read tasks" on public.tasks for select to authenticated
using (project_id is not null and exists (select 1 from public.projects p where p.id=tasks.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid())))));
create policy "Project editors add tasks" on public.tasks for insert to authenticated
with check (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=tasks.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));
create policy "Project editors update own tasks" on public.tasks for update to authenticated
using (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=tasks.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))))
with check (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=tasks.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));
create policy "Project editors delete own tasks" on public.tasks for delete to authenticated
using (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=tasks.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));

create policy "Project members read daily logs" on public.daily_logs for select to authenticated
using (project_id is not null and exists (select 1 from public.projects p where p.id=daily_logs.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid())))));
create policy "Project editors add daily logs" on public.daily_logs for insert to authenticated
with check (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=daily_logs.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));
create policy "Project editors update own daily logs" on public.daily_logs for update to authenticated
using (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=daily_logs.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))))
with check (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=daily_logs.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));
create policy "Project editors delete own daily logs" on public.daily_logs for delete to authenticated
using (owner_id=(select auth.uid()) and project_id is not null and exists (select 1 from public.projects p where p.id=daily_logs.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));

create policy "Project members read linked sources" on public.project_sources for select to authenticated
using (exists (select 1 from public.projects p where p.id=project_sources.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid())))));
create policy "Project editors link sources" on public.project_sources for insert to authenticated
with check (added_by=(select auth.uid()) and exists (select 1 from public.projects p where p.id=project_sources.project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members pm where pm.project_id=p.id and pm.user_id=(select auth.uid()) and pm.role in ('owner','editor')))));
