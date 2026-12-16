-- Instal sekali pada proyek Supabase tujuan, di luar siklus build Vercel.
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule(
  'pawon-expired-invites',
  '15 * * * *',
  $$DELETE FROM public."Invite" WHERE expires <= now()$$
);
