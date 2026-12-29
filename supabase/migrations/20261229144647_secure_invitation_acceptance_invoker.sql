
drop policy if exists "Invitees add themselves after accepting" on public.project_members;
create policy "Invitees add themselves after accepting" on public.project_members for insert to authenticated
with check(user_id=(select auth.uid()) and exists(select 1 from public.project_invitations i where i.project_id=project_members.project_id and i.invitee_id=(select auth.uid()) and i.status='accepted' and i.expires_at>now()));
create or replace function public.accept_project_invitation(p_invitation_id uuid)
returns void language plpgsql security invoker set search_path=public,auth as $$
declare inv public.project_invitations%rowtype;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select * into inv from public.project_invitations where id=p_invitation_id and invitee_id=auth.uid() and status='pending' and expires_at>now() for update;
 if not found then raise exception 'Invitation is invalid, expired, or already used'; end if;
 update public.project_invitations set status='accepted' where id=inv.id;
 insert into public.project_members(project_id,user_id,role) values(inv.project_id,auth.uid(),inv.role)
 on conflict(project_id,user_id) do update set role=excluded.role;
end $$;
revoke all on function public.accept_project_invitation(uuid) from public,anon;
grant execute on function public.accept_project_invitation(uuid) to authenticated;
