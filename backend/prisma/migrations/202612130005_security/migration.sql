-- Local/staging only until the API and private Storage credentials are ready.
BEGIN;
CREATE SCHEMA IF NOT EXISTS pawon_private;
REVOKE CREATE ON SCHEMA pawon_private FROM PUBLIC;
CREATE TABLE IF NOT EXISTS pawon_private.audit (
  id text PRIMARY KEY,
  business text NOT NULL,
  actor text NOT NULL,
  action text NOT NULL CHECK(length(action) BETWEEN 1 AND 60),
  at timestamptz NOT NULL DEFAULT current_timestamp,
  FOREIGN KEY (business,actor) REFERENCES public."Member"("businessId","userId")
);
ALTER TABLE pawon_private.audit ENABLE ROW LEVEL SECURITY;
DROP TRIGGER IF EXISTS audit_append_only ON pawon_private.audit;
CREATE TRIGGER audit_append_only BEFORE UPDATE OR DELETE ON pawon_private.audit
  FOR EACH ROW EXECUTE FUNCTION public.pawon_immutable();

CREATE TABLE IF NOT EXISTS pawon_private.media (
  business text NOT NULL,
  object_id text NOT NULL,
  resource text NOT NULL,
  kind text NOT NULL CHECK(kind IN ('menu','proof')),
  payment text,
  author text NOT NULL,
  created timestamptz NOT NULL DEFAULT current_timestamp,
  removed timestamptz,
  PRIMARY KEY(business,object_id),
  CHECK ((kind='proof') = (payment IS NOT NULL)),
  FOREIGN KEY (business,author) REFERENCES public."Member"("businessId","userId"),
  FOREIGN KEY (business,payment) REFERENCES public."Payment"("businessId",id)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_proof_per_payment ON pawon_private.media(business,payment)
  WHERE removed IS NULL AND kind='proof';
ALTER TABLE pawon_private.media ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON pawon_private.media,pawon_private.audit FROM PUBLIC;
REVOKE ALL ON public."WorkspaceSignal" FROM PUBLIC;

DO $policy$
DECLARE r text; fn regprocedure;
BEGIN
  -- These are only called by the trusted API or database triggers.
  FOR fn IN SELECT p.oid::regprocedure FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname IN ('pawon_store','pawon_read','pawon_signal','pawon_check_slot','pawon_immutable')
  LOOP
    EXECUTE format('ALTER FUNCTION %s SECURITY INVOKER',fn);
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn);
    FOR r IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated') LOOP
      EXECUTE format('REVOKE ALL ON FUNCTION %s FROM %I',fn,r);
    END LOOP;
  END LOOP;
  FOR r IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated') LOOP
    EXECUTE format('REVOKE ALL ON pawon_private.audit,pawon_private.media,public."WorkspaceSignal" FROM %I',r);
    EXECUTE format('REVOKE CREATE ON SCHEMA pawon_private FROM %I',r);
  END LOOP;
  IF to_regprocedure('pawon_private.member_of(text,boolean)') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION pawon_private.member_of(text,boolean) FROM PUBLIC;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
      REVOKE ALL ON FUNCTION pawon_private.member_of(text,boolean) FROM anon;
    END IF;
    GRANT EXECUTE ON FUNCTION pawon_private.member_of(text,boolean) TO authenticated;
    GRANT SELECT ON public."WorkspaceSignal" TO authenticated;
  END IF;
  IF to_regclass('storage.buckets') IS NULL OR to_regclass('storage.objects') IS NULL THEN RETURN; END IF;
  INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
    VALUES ('pawon-menu','pawon-menu',false,1000000,ARRAY['image/webp']),
           ('pawon-proofs','pawon-proofs',false,1000000,ARRAY['image/webp'])
    ON CONFLICT(id) DO UPDATE SET public=false,file_size_limit=1000000,allowed_mime_types=ARRAY['image/webp'];
  DROP POLICY IF EXISTS pawon_menu_upload ON storage.objects;
  DROP POLICY IF EXISTS pawon_menu_view ON storage.objects;
  DROP POLICY IF EXISTS pawon_backend_only ON storage.objects;
  -- Explicit restrictive policy also covers pre-existing permissive Storage policies.
  CREATE POLICY pawon_backend_only ON storage.objects AS RESTRICTIVE FOR ALL TO authenticated,anon
    USING (bucket_id NOT IN ('pawon-menu','pawon-proofs'))
    WITH CHECK (bucket_id NOT IN ('pawon-menu','pawon-proofs'));
END
$policy$;
COMMIT;
