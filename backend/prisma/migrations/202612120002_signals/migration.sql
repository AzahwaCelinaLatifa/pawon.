-- A change signal contains no business content. Postgres without Supabase
-- (including local PGlite) continues to work with polling.
CREATE TABLE IF NOT EXISTS "WorkspaceSignal" (
  id text PRIMARY KEY REFERENCES "Business"(id),
  revision integer NOT NULL
);
ALTER TABLE "WorkspaceSignal" ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.pawon_signal() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  INSERT INTO public."WorkspaceSignal" (id,revision) VALUES (NEW.id,NEW.revision)
  ON CONFLICT (id) DO UPDATE SET revision = excluded.revision;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS pawon_signal ON "Business";
CREATE TRIGGER pawon_signal AFTER INSERT OR UPDATE OF revision ON "Business"
FOR EACH ROW EXECUTE FUNCTION public.pawon_signal();

DO $migration$
BEGIN
  IF to_regprocedure('auth.uid()') IS NULL OR NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN RETURN; END IF;
  CREATE SCHEMA IF NOT EXISTS pawon_private;
  GRANT USAGE ON SCHEMA pawon_private TO authenticated;
  CREATE OR REPLACE FUNCTION pawon_private.member_of(business text, kitchen boolean)
    RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $body$
      SELECT EXISTS (SELECT 1 FROM public."Member" m WHERE m."businessId" = business
        AND m."userId" = auth.uid()::text AND m.active AND (NOT kitchen OR m.role IN ('owner','admin')))
    $body$;
  REVOKE ALL ON FUNCTION pawon_private.member_of(text,boolean) FROM PUBLIC;
  GRANT EXECUTE ON FUNCTION pawon_private.member_of(text,boolean) TO authenticated;
  GRANT SELECT ON public."WorkspaceSignal" TO authenticated;
  DROP POLICY IF EXISTS pawon_signal_read ON public."WorkspaceSignal";
  CREATE POLICY pawon_signal_read ON public."WorkspaceSignal" FOR SELECT TO authenticated
    USING (pawon_private.member_of(id,false));
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname='supabase_realtime')
    AND NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='WorkspaceSignal') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public."WorkspaceSignal";
  END IF;
  IF to_regclass('storage.buckets') IS NULL THEN RETURN; END IF;
  INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
    VALUES ('pawon-menu','pawon-menu',false,1000000,ARRAY['image/webp'])
    ON CONFLICT (id) DO NOTHING;
  IF EXISTS (SELECT 1 FROM storage.buckets WHERE id='pawon-menu' AND public) THEN
    RAISE EXCEPTION 'Bucket pawon-menu harus privat';
  END IF;
  DROP POLICY IF EXISTS pawon_menu_view ON storage.objects;
  CREATE POLICY pawon_menu_view ON storage.objects FOR SELECT TO authenticated
    USING (bucket_id='pawon-menu' AND pawon_private.member_of(split_part(name,'/',1),true));
  DROP POLICY IF EXISTS pawon_menu_upload ON storage.objects;
  CREATE POLICY pawon_menu_upload ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (bucket_id='pawon-menu' AND name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.webp$'
      AND pawon_private.member_of(split_part(name,'/',1),true));
END;
$migration$;
