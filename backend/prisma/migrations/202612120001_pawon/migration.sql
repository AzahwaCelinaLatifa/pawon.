CREATE TABLE IF NOT EXISTS "Business" (
  id text PRIMARY KEY,
  name text NOT NULL,
  revision integer NOT NULL DEFAULT 0,
  data jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS "Member" (
  "businessId" text REFERENCES "Business"(id) NOT NULL,
  "userId" text NOT NULL,
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('owner','admin','worker')),
  active boolean NOT NULL DEFAULT true,
  PRIMARY KEY ("businessId","userId"),
  UNIQUE ("businessId",name)
);
CREATE INDEX IF NOT EXISTS member_by_user ON "Member" ("userId",active);
CREATE TABLE IF NOT EXISTS "Invite" (
  digest text PRIMARY KEY,
  "businessId" text REFERENCES "Business"(id) NOT NULL,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin','worker')),
  expires timestamp(3) NOT NULL
);
CREATE TABLE IF NOT EXISTS "Change" (
  "businessId" text REFERENCES "Business"(id) NOT NULL,
  "userId" text NOT NULL,
  "requestId" text NOT NULL,
  revision integer NOT NULL,
  operation text NOT NULL,
  digest text NOT NULL,
  "createdAt" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
  PRIMARY KEY ("businessId","userId","requestId"),
  UNIQUE ("businessId",revision)
);
ALTER TABLE "Business" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Member" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Invite" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Change" ENABLE ROW LEVEL SECURITY;
