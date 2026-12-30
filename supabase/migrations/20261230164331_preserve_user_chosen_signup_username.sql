create or replace function public.handle_new_research_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base text;
  chosen text;
begin
  base := lower(regexp_replace(
    coalesce(new.raw_user_meta_data->>'username', split_part(coalesce(new.email,'researcher'),'@',1)),
    '[^a-zA-Z0-9_]', '', 'g'
  ));
  if length(base) < 3 then base := 'researcher'; end if;
  chosen := left(base, 24);

  if exists (select 1 from public.profiles p where lower(p.username) = lower(chosen)) then
    chosen := left(base, 18) || '_' || substr(replace(new.id::text,'-',''),1,5);
  end if;

  insert into public.profiles(id, username, display_name)
  values(new.id, chosen, coalesce(new.raw_user_meta_data->>'display_name', chosen))
  on conflict(id) do nothing;

  return new;
end;
$$;
