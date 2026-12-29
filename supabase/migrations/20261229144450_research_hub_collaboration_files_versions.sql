
alter table public.project_invitations alter column invitee_email drop not null;
alter table public.project_invitations add column if not exists invitee_id uuid references auth.users(id) on delete cascade;
create index if not exists project_invitations_invitee_idx on public.project_invitations(invitee_id,status);
create policy "Profiles usernames discoverable" on public.profiles for select to authenticated using (true);
create policy "Project members can read projects" on public.projects for select to authenticated using (exists(select 1 from public.project_members pm where pm.project_id=projects.id and pm.user_id=(select auth.uid())));
create policy "Invitees read own invitations" on public.project_invitations for select to authenticated using (invitee_id=(select auth.uid()));
create policy "Invitees update own invitations" on public.project_invitations for update to authenticated using (invitee_id=(select auth.uid()) and status='pending') with check (invitee_id=(select auth.uid()) and status in ('accepted','declined'));
create or replace function public.accept_project_invitation(p_invitation_id uuid)
returns void language plpgsql security definer set search_path=public,auth as $$
declare inv public.project_invitations%rowtype;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select * into inv from public.project_invitations where id=p_invitation_id and invitee_id=auth.uid() and status='pending' and expires_at>now() for update;
 if not found then raise exception 'Invitation is invalid, expired, or already used'; end if;
 insert into public.project_members(project_id,user_id,role) values(inv.project_id,auth.uid(),inv.role)
 on conflict(project_id,user_id) do update set role=excluded.role;
 update public.project_invitations set status='accepted' where id=inv.id;
end $$;
revoke all on function public.accept_project_invitation(uuid) from public,anon;
grant execute on function public.accept_project_invitation(uuid) to authenticated;
create or replace function public.snapshot_document_version()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if old.content is distinct from new.content then
  insert into public.document_versions(document_id,owner_id,content) values(old.id,old.owner_id,old.content);
 end if;
 return new;
end $$;
drop trigger if exists documents_version_snapshot on public.documents;
create trigger documents_version_snapshot before update on public.documents for each row execute function public.snapshot_document_version();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('research-files','research-files',false,52428800,array['application/pdf','image/png','image/jpeg','text/plain'])
on conflict(id) do update set public=false,file_size_limit=52428800,allowed_mime_types=array['application/pdf','image/png','image/jpeg','text/plain'];
drop policy if exists "Users upload own research files" on storage.objects;
create policy "Users upload own research files" on storage.objects for insert to authenticated with check(bucket_id='research-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users read own research files" on storage.objects;
create policy "Users read own research files" on storage.objects for select to authenticated using(bucket_id='research-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users update own research files" on storage.objects;
create policy "Users update own research files" on storage.objects for update to authenticated using(bucket_id='research-files' and (storage.foldername(name))[1]=(select auth.uid())::text) with check(bucket_id='research-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users delete own research files" on storage.objects;
create policy "Users delete own research files" on storage.objects for delete to authenticated using(bucket_id='research-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
