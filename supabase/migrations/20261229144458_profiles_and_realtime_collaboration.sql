
create or replace function public.handle_new_research_user()
returns trigger language plpgsql security definer set search_path=public as $$
declare base text;
begin
 base := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username',split_part(coalesce(new.email,'researcher'),'@',1)),'[^a-zA-Z0-9_]','','g'));
 if length(base)<3 then base := 'researcher'; end if;
 insert into public.profiles(id,username,display_name)
 values(new.id, left(base,18)||'_'||substr(replace(new.id::text,'-',''),1,5), coalesce(new.raw_user_meta_data->>'display_name',split_part(coalesce(new.email,'Researcher'),'@',1)))
 on conflict(id) do nothing;
 return new;
end $$;
drop trigger if exists on_auth_user_created_research_profile on auth.users;
create trigger on_auth_user_created_research_profile after insert on auth.users for each row execute function public.handle_new_research_user();
create policy "Project members can see project member list" on public.project_members for select to authenticated using(exists(select 1 from public.project_members self where self.project_id=project_members.project_id and self.user_id=(select auth.uid())));
do $$ begin
 alter publication supabase_realtime add table public.documents;
exception when duplicate_object then null; when undefined_object then null; end $$;
