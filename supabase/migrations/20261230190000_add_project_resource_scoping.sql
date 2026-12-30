alter table public.notes add column if not exists project_id uuid references public.projects(id) on delete set null;
alter table public.documents add column if not exists project_id uuid references public.projects(id) on delete set null;
alter table public.sources add column if not exists project_id uuid references public.projects(id) on delete set null;

create index if not exists notes_project_id_idx on public.notes(project_id);
create index if not exists documents_project_id_idx on public.documents(project_id);
create index if not exists sources_project_id_idx on public.sources(project_id);

comment on column public.notes.project_id is 'Optional parent research project for this note.';
comment on column public.documents.project_id is 'Optional parent research project for this paper.';
comment on column public.sources.project_id is 'Optional parent research project for this saved source.';
