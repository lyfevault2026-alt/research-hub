
CREATE OR REPLACE FUNCTION public.guard_document_owner_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF NEW.owner_id IS DISTINCT FROM OLD.owner_id
     AND OLD.owner_id IS DISTINCT FROM (SELECT auth.uid()) THEN
    RAISE EXCEPTION 'Only the document owner may change document ownership';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS guard_document_owner_id_trigger ON public.documents;
CREATE TRIGGER guard_document_owner_id_trigger
BEFORE UPDATE OF owner_id ON public.documents
FOR EACH ROW EXECUTE FUNCTION public.guard_document_owner_id();

DROP POLICY IF EXISTS "Project editors update own documents" ON public.documents;
CREATE POLICY "Project collaborators update documents" ON public.documents
FOR UPDATE TO authenticated
USING (
  project_id IS NOT NULL AND (
    EXISTS (SELECT 1 FROM public.projects p WHERE p.id = documents.project_id AND p.owner_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM public.project_members m WHERE m.project_id = documents.project_id AND m.user_id = (SELECT auth.uid()) AND m.role IN ('owner','editor'))
  )
)
WITH CHECK (
  project_id IS NOT NULL AND (
    EXISTS (SELECT 1 FROM public.projects p WHERE p.id = documents.project_id AND p.owner_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM public.project_members m WHERE m.project_id = documents.project_id AND m.user_id = (SELECT auth.uid()) AND m.role IN ('owner','editor'))
  )
);
