
CREATE OR REPLACE FUNCTION public.guard_pdf_document_identity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF OLD.owner_id IS DISTINCT FROM (SELECT auth.uid())
     AND (
       NEW.owner_id IS DISTINCT FROM OLD.owner_id
       OR NEW.storage_path IS DISTINCT FROM OLD.storage_path
     ) THEN
    RAISE EXCEPTION 'Only the PDF owner may change its owner or storage path';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS guard_pdf_document_identity_trigger ON public.pdf_documents;
CREATE TRIGGER guard_pdf_document_identity_trigger
BEFORE UPDATE OF owner_id, storage_path ON public.pdf_documents
FOR EACH ROW EXECUTE FUNCTION public.guard_pdf_document_identity();
