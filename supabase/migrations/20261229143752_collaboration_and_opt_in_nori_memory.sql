
create table public.project_invitations (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 inviter_id uuid not null references auth.users(id) on delete cascade,
 invitee_email text not null,
 role text not null default 'viewer' check (role in ('editor','viewer')),
 token_hash text not null unique,
 status text not null default 'pending' check (status in ('pending','accepted','declined','revoked','expired')),
 expires_at timestamptz not null default now() + interval '7 days',
 created_at timestamptz not null default now()
);
create table public.project_join_requests (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 requester_id uuid not null references auth.users(id) on delete cascade,
 message text,
 status text not null default 'pending' check (status in ('pending','approved','declined')),
 created_at timestamptz not null default now(),
 unique(project_id, requester_id)
);
create table public.nori_memories (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 memory text not null,
 category text not null default 'research',
 consented_at timestamptz not null default now(),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.project_invitations enable row level security;
alter table public.project_join_requests enable row level security;
alter table public.nori_memories enable row level security;

create policy "Project owners manage invitations" on public.project_invitations
for all to authenticated
using (exists (select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())))
with check (inviter_id=(select auth.uid()) and exists (select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())));

create policy "Users manage their join requests" on public.project_join_requests
for all to authenticated
using (requester_id=(select auth.uid()) or exists (select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())))
with check (requester_id=(select auth.uid()));

create policy "Users manage their Nori memories" on public.nori_memories
for all to authenticated
using (owner_id=(select auth.uid()))
with check (owner_id=(select auth.uid()));

create policy "Public projects discoverable" on public.projects
for select to authenticated
using (visibility='public');

create index project_invitations_project_idx on public.project_invitations(project_id);
create index project_join_requests_project_idx on public.project_join_requests(project_id);
create index nori_memories_owner_idx on public.nori_memories(owner_id, active);
