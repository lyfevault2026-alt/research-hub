
 drop policy if exists "Users manage their join requests" on public.project_join_requests;
 create policy "Requesters view their join requests" on public.project_join_requests
 for select to authenticated using (requester_id=(select auth.uid()));
 create policy "Requesters create join requests" on public.project_join_requests
 for insert to authenticated with check (requester_id=(select auth.uid()));
 create policy "Project owners review join requests" on public.project_join_requests
 for update to authenticated
 using (exists (select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())))
 with check (exists (select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())));
 create policy "Requesters withdraw join requests" on public.project_join_requests
 for delete to authenticated using (requester_id=(select auth.uid()));
 