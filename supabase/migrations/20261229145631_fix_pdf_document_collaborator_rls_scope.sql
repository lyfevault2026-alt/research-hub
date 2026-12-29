
DROP POLICY IF EXISTS "pdf documents collaborators read" ON public.pdf_documents;
CREATE POLICY "pdf documents collaborators read" ON public.pdf_documents
FOR SELECT TO authenticated
USING (
  owner_id = (SELECT auth.uid())
  OR (
    project_id IS NOT NULL AND (
      EXISTS (SELECT 1 FROM public.projects p WHERE p.id = pdf_documents.project_id AND p.owner_id = (SELECT auth.uid()))
      OR EXISTS (SELECT 1 FROM public.project_members m WHERE m.project_id = pdf_documents.project_id AND m.user_id = (SELECT auth.uid()))
    )
  )
);
DROP POLICY IF EXISTS "owners and editors update pdf metadata" ON public.pdf_documents;
CREATE POLICY "owners and editors update pdf metadata" ON public.pdf_documents
FOR UPDATE TO authenticated
USING (
  owner_id = (SELECT auth.uid())
  OR (
    project_id IS NOT NULL AND (
      EXISTS (SELECT 1 FROM public.projects p WHERE p.id = pdf_documents.project_id AND p.owner_id = (SELECT auth.uid()))
      OR EXISTS (SELECT 1 FROM public.project_members m WHERE m.project_id = pdf_documents.project_id AND m.user_id = (SELECT auth.uid()) AND m.role IN ('owner','editor'))
    )
  )
)
WITH CHECK (
  owner_id = (SELECT auth.uid())
  OR (
    project_id IS NOT NULL AND (
      EXISTS (SELECT 1 FROM public.projects p WHERE p.id = pdf_documents.project_id AND p.owner_id = (SELECT auth.uid()))
      OR EXISTS (SELECT 1 FROM public.project_members m WHERE m.project_id = pdf_documents.project_id AND m.user_id = (SELECT auth.uid()) AND m.role IN ('owner','editor'))
    )
  )
);
DROP POLICY IF EXISTS "owners and editors delete pdf metadata" ON public.pdf_documents;
CREATE POLICY "owners and editors delete pdf metadata" ON public.pdf_documents
FOR DELETE TO authenticated
USING (
  owner_id = (SELECT auth.uid())
  OR (
    project_id IS NOT NULL AND (
      EXISTS (SELECT 1 FROM public.projects p WHERE p.id = pdf_documents.project_id AND p.owner_id = (SELECT auth.uid()))
      OR EXISTS (SELECT 1 FROM public.project_members m WHERE m.project_id = pdf_documents.project_id AND m.user_id = (SELECT auth.uid()) AND m.role IN ('owner','editor'))
    )
  )
);
