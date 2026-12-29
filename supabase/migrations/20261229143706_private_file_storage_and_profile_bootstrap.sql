
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('research-files','research-files',false,52428800,
 array['application/pdf','image/png','image/jpeg','text/plain','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public=false, file_size_limit=52428800,
 allowed_mime_types=excluded.allowed_mime_types;

create policy "Users manage own research files"
on storage.objects for all to authenticated
using (bucket_id='research-files' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id='research-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name',''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
