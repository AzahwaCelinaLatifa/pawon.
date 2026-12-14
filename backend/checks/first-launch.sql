-- Preflight for a NEW dedicated production project, before opening registrations.
-- Run with read access to auth, storage and PAWON. Never create/delete/modify users.
-- A missing table or insufficient visibility must block release, never count as empty.
DO $preflight$
BEGIN
  IF row_security_active('auth.users') OR row_security_active('storage.objects')
    OR row_security_active('storage.buckets') OR row_security_active('public."Business"')
    OR row_security_active('public."Member"') OR row_security_active('public."Invite"')
    OR row_security_active('pawon_private.media') OR row_security_active('pawon_private.audit')
  THEN RAISE EXCEPTION 'Pemeriksaan memerlukan visibilitas penuh pada database tujuan';
  END IF;
  IF EXISTS (SELECT FROM auth.users)
    OR EXISTS (SELECT FROM public."Business")
    OR EXISTS (SELECT FROM public."Member")
    OR EXISTS (SELECT FROM public."Invite")
    OR EXISTS (SELECT FROM pawon_private.media)
    OR EXISTS (SELECT FROM pawon_private.audit)
    OR EXISTS (SELECT FROM storage.objects WHERE bucket_id IN ('pawon-menu','pawon-proofs'))
  THEN RAISE EXCEPTION 'Tunda pembukaan. Proyek sudah berisi akun, ruang, riwayat, undangan atau file';
  END IF;
  IF (SELECT count(*) FROM storage.buckets WHERE id IN ('pawon-menu','pawon-proofs')
    AND public IS FALSE AND file_size_limit=1000000 AND allowed_mime_types=ARRAY['image/webp']) <> 2
  THEN RAISE EXCEPTION 'Dua bucket privat wajib siap sebelum rilis';
  END IF;
END
$preflight$;
