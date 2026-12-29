
create table if not exists public.document_comments (
 id uuid primary key default gen_random_uuid(),
 document_id uuid not null references public.documents(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete cascade,
 parent_id uuid references public.document_comments(id) on delete cascade,
 body text not null check (length(trim(body)) between 1 and 10000),
 anchor jsonb not null default '{}'::jsonb,
 resolved_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists document_comments_document_created_idx on public.document_comments(document_id,created_at);
alter table public.document_comments enable row level security;
drop policy if exists "document comments readable by collaborators" on public.document_comments;
create policy "document comments readable by collaborators" on public.document_comments for select to authenticated
using (exists(select 1 from public.documents d where d.id=document_id and (d.owner_id=(select auth.uid()) or (d.project_id is not null and (exists(select 1 from public.projects p where p.id=d.project_id and p.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=d.project_id and m.user_id=(select auth.uid())))))));
drop policy if exists "document collaborators add comments" on public.document_comments;
create policy "document collaborators add comments" on public.document_comments for insert to authenticated
with check (author_id=(select auth.uid()) and exists(select 1 from public.documents d where d.id=document_id and (d.owner_id=(select auth.uid()) or (d.project_id is not null and (exists(select 1 from public.projects p where p.id=d.project_id and p.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=d.project_id and m.user_id=(select auth.uid())))))));
drop policy if exists "authors and editors update comments" on public.document_comments;
create policy "authors and editors update comments" on public.document_comments for update to authenticated
using (author_id=(select auth.uid()) or exists(select 1 from public.documents d join public.projects p on p.id=d.project_id where d.id=document_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members m where m.project_id=p.id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))))
with check (author_id=(select auth.uid()) or exists(select 1 from public.documents d join public.projects p on p.id=d.project_id where d.id=document_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members m where m.project_id=p.id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))));
drop policy if exists "authors and editors delete comments" on public.document_comments;
create policy "authors and editors delete comments" on public.document_comments for delete to authenticated
using (author_id=(select auth.uid()) or exists(select 1 from public.documents d join public.projects p on p.id=d.project_id where d.id=document_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members m where m.project_id=p.id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))));

create table if not exists public.pdf_documents (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 project_id uuid references public.projects(id) on delete cascade,
 source_id uuid references public.sources(id) on delete set null,
 storage_path text not null unique,
 file_name text not null,
 file_size bigint,
 page_count integer,
 extracted_at timestamptz,
 created_at timestamptz not null default now()
);
create index if not exists pdf_documents_owner_idx on public.pdf_documents(owner_id);
create index if not exists pdf_documents_project_idx on public.pdf_documents(project_id);
alter table public.pdf_documents enable row level security;
drop policy if exists "pdf documents collaborators read" on public.pdf_documents;
create policy "pdf documents collaborators read" on public.pdf_documents for select to authenticated
using (owner_id=(select auth.uid()) or (project_id is not null and (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=project_id and m.user_id=(select auth.uid())))));
drop policy if exists "users upload own pdf metadata" on public.pdf_documents;
create policy "users upload own pdf metadata" on public.pdf_documents for insert to authenticated
with check (owner_id=(select auth.uid()) and (project_id is null or exists(select 1 from public.projects p where p.id=project_id and (p.owner_id=(select auth.uid()) or exists(select 1 from public.project_members m where m.project_id=p.id and m.user_id=(select auth.uid()) and m.role in ('owner','editor'))))));
drop policy if exists "owners and editors update pdf metadata" on public.pdf_documents;
create policy "owners and editors update pdf metadata" on public.pdf_documents for update to authenticated
using (owner_id=(select auth.uid()) or (project_id is not null and (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))))
with check (owner_id=(select auth.uid()) or (project_id is not null and (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))));
drop policy if exists "owners and editors delete pdf metadata" on public.pdf_documents;
create policy "owners and editors delete pdf metadata" on public.pdf_documents for delete to authenticated
using (owner_id=(select auth.uid()) or (project_id is not null and (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))));

create table if not exists public.pdf_pages (
 id uuid primary key default gen_random_uuid(),
 pdf_document_id uuid not null references public.pdf_documents(id) on delete cascade,
 page_number integer not null check(page_number>0),
 text_content text not null default '',
 created_at timestamptz not null default now(),
 unique(pdf_document_id,page_number)
);
alter table public.pdf_pages enable row level security;
drop policy if exists "pdf pages follow document access" on public.pdf_pages;
create policy "pdf pages follow document access" on public.pdf_pages for select to authenticated
using (exists(select 1 from public.pdf_documents p where p.id=pdf_document_id and (p.owner_id=(select auth.uid()) or (p.project_id is not null and (exists(select 1 from public.projects pr where pr.id=p.project_id and pr.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=p.project_id and m.user_id=(select auth.uid())))))));
drop policy if exists "pdf owners and editors manage pages" on public.pdf_pages;
create policy "pdf owners and editors manage pages" on public.pdf_pages for all to authenticated
using (exists(select 1 from public.pdf_documents p where p.id=pdf_document_id and (p.owner_id=(select auth.uid()) or (p.project_id is not null and (exists(select 1 from public.projects pr where pr.id=p.project_id and pr.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=p.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))))))
with check (exists(select 1 from public.pdf_documents p where p.id=pdf_document_id and (p.owner_id=(select auth.uid()) or (p.project_id is not null and (exists(select 1 from public.projects pr where pr.id=p.project_id and pr.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=p.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))))));

create table if not exists public.pdf_annotations (
 id uuid primary key default gen_random_uuid(),
 pdf_document_id uuid not null references public.pdf_documents(id) on delete cascade,
 page_number integer not null check(page_number>0),
 author_id uuid not null references auth.users(id) on delete cascade,
 annotation_type text not null default 'note' check(annotation_type in ('highlight','note','underline','bookmark')),
 quote text,
 note text not null default '',
 bounds jsonb not null default '{}'::jsonb,
 color text not null default 'yellow',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists pdf_annotations_doc_page_idx on public.pdf_annotations(pdf_document_id,page_number);
alter table public.pdf_annotations enable row level security;
drop policy if exists "pdf annotations collaborators read" on public.pdf_annotations;
create policy "pdf annotations collaborators read" on public.pdf_annotations for select to authenticated
using (exists(select 1 from public.pdf_documents p where p.id=pdf_document_id and (p.owner_id=(select auth.uid()) or (p.project_id is not null and (exists(select 1 from public.projects pr where pr.id=p.project_id and pr.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=p.project_id and m.user_id=(select auth.uid())))))));
drop policy if exists "pdf collaborators create annotations" on public.pdf_annotations;
create policy "pdf collaborators create annotations" on public.pdf_annotations for insert to authenticated
with check (author_id=(select auth.uid()) and exists(select 1 from public.pdf_documents p where p.id=pdf_document_id and (p.owner_id=(select auth.uid()) or (p.project_id is not null and (exists(select 1 from public.projects pr where pr.id=p.project_id and pr.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=p.project_id and m.user_id=(select auth.uid())))))));
drop policy if exists "annotation authors and editors update" on public.pdf_annotations;
create policy "annotation authors and editors update" on public.pdf_annotations for update to authenticated
using (author_id=(select auth.uid()) or exists(select 1 from public.pdf_documents p where p.id=pdf_document_id and (p.owner_id=(select auth.uid()) or (p.project_id is not null and (exists(select 1 from public.projects pr where pr.id=p.project_id and pr.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=p.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))))))
with check (author_id=(select auth.uid()) or exists(select 1 from public.pdf_documents p where p.id=pdf_document_id and (p.owner_id=(select auth.uid()) or (p.project_id is not null and (exists(select 1 from public.projects pr where pr.id=p.project_id and pr.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=p.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))))));
drop policy if exists "annotation authors and editors delete" on public.pdf_annotations;
create policy "annotation authors and editors delete" on public.pdf_annotations for delete to authenticated
using (author_id=(select auth.uid()) or exists(select 1 from public.pdf_documents p where p.id=pdf_document_id and (p.owner_id=(select auth.uid()) or (p.project_id is not null and (exists(select 1 from public.projects pr where pr.id=p.project_id and pr.owner_id=(select auth.uid())) or exists(select 1 from public.project_members m where m.project_id=p.project_id and m.user_id=(select auth.uid()) and m.role in ('owner','editor')))))));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('research-files','research-files',false,52428800,array['application/pdf'])
on conflict(id) do update set public=false,file_size_limit=52428800,allowed_mime_types=array['application/pdf'];
drop policy if exists "research files owner upload" on storage.objects;
create policy "research files owner upload" on storage.objects for insert to authenticated
with check(bucket_id='research-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "research files owner read" on storage.objects;
create policy "research files owner read" on storage.objects for select to authenticated
using(bucket_id='research-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "research files owner delete" on storage.objects;
create policy "research files owner delete" on storage.objects for delete to authenticated
using(bucket_id='research-files' and (storage.foldername(name))[1]=(select auth.uid())::text);

do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='documents') then alter publication supabase_realtime add table public.documents; end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='document_comments') then alter publication supabase_realtime add table public.document_comments; end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='pdf_annotations') then alter publication supabase_realtime add table public.pdf_annotations; end if;
end $$;
