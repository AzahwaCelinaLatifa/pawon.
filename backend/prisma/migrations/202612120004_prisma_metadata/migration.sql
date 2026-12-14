-- Prisma maintains its migration ledger in public on Supabase.
-- The database owner still manages migrations. The browser never needs this table.
DO $protect$
DECLARE api_role text;
BEGIN
  IF to_regclass('public."_prisma_migrations"') IS NULL THEN RETURN; END IF;
  ALTER TABLE public."_prisma_migrations" ENABLE ROW LEVEL SECURITY;
  REVOKE ALL ON TABLE public."_prisma_migrations" FROM PUBLIC;
  FOR api_role IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated') LOOP
    EXECUTE format('REVOKE ALL ON TABLE public."_prisma_migrations" FROM %I',api_role);
  END LOOP;
END $protect$;
