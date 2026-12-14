ALTER TABLE "MemberPreference"
  DROP CONSTRAINT IF EXISTS "MemberPreference_size_check";

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = '"MemberPreference"'::regclass
      AND conname = 'member_preference_size_valid'
  ) THEN
    ALTER TABLE "MemberPreference"
      ADD CONSTRAINT member_preference_size_valid
      CHECK ("size" IN ('small', 'normal', 'large'));
  END IF;
END
$$;
