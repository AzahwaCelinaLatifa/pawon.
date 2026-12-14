-- PAWON v2.2. Run as the backend schema owner, in one transaction.
BEGIN;

CREATE TABLE "Customer" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "subscription" text NOT NULL,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  CHECK (subscription IN ('Ya','Tidak'))
);
ALTER TABLE "Customer" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Ingredient" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "unit" text NOT NULL,
  "stock" double precision NOT NULL,
  "price" double precision,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  CHECK (unit IN ('g','ml','buah')),
  CHECK (stock >= 0),
  CHECK (price >= 0)
);
ALTER TABLE "Ingredient" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Menu" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "price" bigint NOT NULL,
  "ingredients" jsonb NOT NULL,
  "batchSize" int NOT NULL,
  "wholeBatch" boolean NOT NULL,
  "bufferPercent" double precision NOT NULL,
  "recipeVersion" int,
  "photo" text,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  CHECK (price >= 0),
  CHECK ("batchSize" > 0),
  CHECK ("bufferPercent" BETWEEN 0 AND 100),
  CHECK (jsonb_typeof(ingredients)='array' AND jsonb_array_length(ingredients)>0)
);
ALTER TABLE "Menu" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "CustomerOrder" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "customerId" text NOT NULL,
  "menuId" text NOT NULL,
  "due" date NOT NULL,
  "portions" int NOT NULL,
  "status" text NOT NULL,
  "kind" text NOT NULL,
  "payerId" text,
  "previousOrderId" text,
  "invoice" bigint,
  "reservation" jsonb,
  "offer" jsonb,
  "production" jsonb,
  "fulfillment" jsonb,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","customerId") REFERENCES "Customer"("businessId","id"),
  FOREIGN KEY ("businessId","menuId") REFERENCES "Menu"("businessId","id"),
  FOREIGN KEY ("businessId","payerId") REFERENCES "Customer"("businessId","id"),
  FOREIGN KEY ("businessId","previousOrderId") REFERENCES "CustomerOrder"("businessId","id"),
  CHECK (portions > 0),
  CHECK (kind IN ('Harian','Khusus')),
  CHECK (status IN ('Draf','Ditawarkan','Dikonfirmasi','Dibatalkan')),
  CHECK (status <> 'Dikonfirmasi' OR (invoice IS NOT NULL AND invoice>0 AND reservation IS NOT NULL))
);
ALTER TABLE "CustomerOrder" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "ProductionTask" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "assignee" text NOT NULL,
  "due" date NOT NULL,
  "status" text NOT NULL,
  "orderId" text,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","assignee") REFERENCES "Member"("businessId","name"),
  CHECK (status IN ('Belum dimulai','Sedang dikerjakan','Selesai','Dibatalkan'))
);
ALTER TABLE "ProductionTask" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "KitchenIssue" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "author" text NOT NULL,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","author") REFERENCES "Member"("businessId","name")
);
ALTER TABLE "KitchenIssue" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Purchase" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "ingredientId" text NOT NULL,
  "quantity" double precision NOT NULL,
  "price" double precision NOT NULL,
  "terms" text NOT NULL,
  "received" boolean NOT NULL,
  "paid" boolean,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","ingredientId") REFERENCES "Ingredient"("businessId","id"),
  CHECK (quantity>0),
  CHECK (price>=0),
  CHECK (terms IN ('cash','credit')),
  CHECK (paid IS NOT TRUE OR received)
);
ALTER TABLE "Purchase" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Payment" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "due" date NOT NULL,
  "type" text NOT NULL,
  "amount" bigint NOT NULL,
  "orderId" text,
  "purchaseId" text,
  "allocationId" text,
  "method" text,
  "kind" text,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","purchaseId") REFERENCES "Purchase"("businessId","id"),
  CHECK (amount>=0),
  CHECK (type IN ('Pemasukan','Pengeluaran')),
  CHECK (num_nonnulls("orderId","purchaseId") <= 1),
  CHECK (amount > 0 OR "purchaseId" IS NOT NULL)
);
ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "StockMovement" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "ingredientId" text NOT NULL,
  "orderId" text,
  "at" timestamptz(3) NOT NULL,
  "quantity" double precision,
  "before" double precision,
  "after" double precision,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","ingredientId") REFERENCES "Ingredient"("businessId","id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  CHECK (quantity >= 0),
  CHECK ("before" >= 0),
  CHECK ("after" >= 0)
);
ALTER TABLE "StockMovement" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "DailyMenu" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "day" date NOT NULL,
  "name" text NOT NULL,
  "menuId" text,
  position integer NOT NULL,
  extra jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","menuId") REFERENCES "Menu"("businessId","id")
);
ALTER TABLE "DailyMenu" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Recipe" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "menuId" text NOT NULL,
  "version" int NOT NULL,
  "batchSize" int NOT NULL,
  "wholeBatch" boolean NOT NULL,
  "bufferPercent" double precision NOT NULL,
  "replacedAt" timestamptz(3),
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","menuId") REFERENCES "Menu"("businessId","id"),
  CHECK (version>0),
  CHECK ("batchSize">0),
  UNIQUE ("businessId","menuId",version)
);
ALTER TABLE "Recipe" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "RecipeItem" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "recipeId" text NOT NULL,
  "ingredientId" text NOT NULL,
  "quantity" double precision NOT NULL,
  "yieldPercent" double precision NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","recipeId") REFERENCES "Recipe"("businessId","id"),
  FOREIGN KEY ("businessId","ingredientId") REFERENCES "Ingredient"("businessId","id"),
  CHECK (quantity>0),
  CHECK ("yieldPercent">0 AND "yieldPercent"<=100)
);
ALTER TABLE "RecipeItem" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "OrderItem" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "menuId" text NOT NULL,
  "portions" int NOT NULL,
  "unitPrice" bigint,
  "recipeId" text,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","menuId") REFERENCES "Menu"("businessId","id"),
  FOREIGN KEY ("businessId","recipeId") REFERENCES "Recipe"("businessId","id"),
  CHECK (portions>0),
  CHECK ("unitPrice" >= 0)
);
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "StockReservation" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "ingredientId" text NOT NULL,
  "quantity" double precision NOT NULL,
  "status" text NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","ingredientId") REFERENCES "Ingredient"("businessId","id"),
  CHECK (quantity>=0),
  CHECK (status IN ('held','consumed','released'))
);
ALTER TABLE "StockReservation" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "CapacityReservation" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "assignee" text NOT NULL,
  "equipment" text NOT NULL,
  "startsAt" timestamptz(3) NOT NULL,
  "endsAt" timestamptz(3) NOT NULL,
  "deadline" timestamptz(3) NOT NULL,
  "portions" int NOT NULL,
  "active" boolean NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","assignee") REFERENCES "Member"("businessId","name"),
  CHECK ("startsAt"<"endsAt" AND "endsAt"<=deadline),
  CHECK (portions>0)
);
ALTER TABLE "CapacityReservation" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "ProductionBatch" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "actor" text NOT NULL,
  "at" timestamptz(3) NOT NULL,
  "portions" int NOT NULL,
  "used" jsonb NOT NULL,
  "reason" text,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","actor") REFERENCES "Member"("businessId","name"),
  CHECK (portions>=0)
);
ALTER TABLE "ProductionBatch" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Delivery" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "stage" text NOT NULL,
  "method" text NOT NULL,
  "destination" text NOT NULL,
  "recipient" text,
  "packed" int NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  CHECK (packed>0),
  CHECK (method IN ('Antar','Ambil sendiri'))
);
ALTER TABLE "Delivery" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "DeliveryEvent" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "stage" text NOT NULL,
  "actor" text NOT NULL,
  "action" text NOT NULL,
  "at" timestamptz(3) NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","actor") REFERENCES "Member"("businessId","name")
);
ALTER TABLE "DeliveryEvent" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Notification" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "userId" text NOT NULL,
  "itemId" text NOT NULL,
  "readAt" timestamptz(3) NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","userId") REFERENCES "Member"("businessId","userId"),
  UNIQUE ("businessId","userId","itemId")
);
ALTER TABLE "Notification" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "MemberPreference" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "userId" text NOT NULL,
  "size" text NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","userId") REFERENCES "Member"("businessId","userId"),
  CHECK (size IN ('normal','large'))
);
ALTER TABLE "MemberPreference" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "OrderEvent" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "revision" int NOT NULL,
  "actorId" text,
  "action" text NOT NULL,
  "status" text NOT NULL,
  "at" timestamptz(3) NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","actorId") REFERENCES "Member"("businessId","userId")
);
ALTER TABLE "OrderEvent" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "FeasibilityRun" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "revision" int NOT NULL,
  "actorId" text NOT NULL,
  "input" jsonb NOT NULL,
  "result" jsonb NOT NULL,
  "at" timestamptz(3) NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","actorId") REFERENCES "Member"("businessId","userId")
);
ALTER TABLE "FeasibilityRun" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Scenario" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "runId" text NOT NULL,
  "label" text NOT NULL,
  "changes" jsonb NOT NULL,
  "result" jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","runId") REFERENCES "FeasibilityRun"("businessId","id")
);
ALTER TABLE "Scenario" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Decision" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "actorId" text,
  "action" text NOT NULL,
  "revision" int NOT NULL,
  "reason" text,
  "at" timestamptz(3) NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","actorId") REFERENCES "Member"("businessId","userId")
);
ALTER TABLE "Decision" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Resource" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "name" text NOT NULL,
  "units" int NOT NULL,
  "calendar" jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  CHECK (units>0)
);
ALTER TABLE "Resource" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "RecipeStep" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "recipeId" text NOT NULL,
  "stage" text NOT NULL,
  "duration" int NOT NULL,
  "resourceId" text,
  "dependsOn" jsonb NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","recipeId") REFERENCES "Recipe"("businessId","id"),
  FOREIGN KEY ("businessId","resourceId") REFERENCES "Resource"("businessId","id"),
  CHECK (duration>0)
);
ALTER TABLE "RecipeStep" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Assignment" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "taskId" text NOT NULL,
  "userId" text NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","taskId") REFERENCES "ProductionTask"("businessId","id"),
  FOREIGN KEY ("businessId","userId") REFERENCES "Member"("businessId","userId")
);
ALTER TABLE "Assignment" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "Invoice" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "orderId" text NOT NULL,
  "customerId" text NOT NULL,
  "total" bigint NOT NULL,
  "status" text NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","orderId") REFERENCES "CustomerOrder"("businessId","id") DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY ("businessId","customerId") REFERENCES "Customer"("businessId","id"),
  CHECK (total>0)
);
ALTER TABLE "Invoice" ENABLE ROW LEVEL SECURITY;

CREATE TABLE "MemberSkill" (
  "businessId" text NOT NULL,
  "id" text NOT NULL,
  "userId" text NOT NULL,
  "skill" text NOT NULL,
  PRIMARY KEY ("businessId",id),
  FOREIGN KEY ("businessId") REFERENCES "Business"("id"),
  FOREIGN KEY ("businessId","userId") REFERENCES "Member"("businessId","userId")
);
ALTER TABLE "MemberSkill" ENABLE ROW LEVEL SECURITY;

CREATE INDEX pawon_order_due ON "CustomerOrder" ("businessId","status","due");

CREATE INDEX pawon_customer_orders ON "CustomerOrder" ("businessId","customerId","due");

CREATE INDEX pawon_task_day ON "ProductionTask" ("businessId","assignee","due");

CREATE INDEX pawon_cashflow ON "Payment" ("businessId","due","type");

CREATE INDEX pawon_payment_order ON "Payment" ("businessId","orderId");

CREATE INDEX pawon_payment_purchase ON "Payment" ("businessId","purchaseId");

CREATE INDEX pawon_stock_history ON "StockMovement" ("businessId","ingredientId","at");

CREATE INDEX pawon_stock_allocated ON "StockReservation" ("businessId","ingredientId","status");

CREATE INDEX pawon_daily ON "DailyMenu" ("businessId","day");

CREATE INDEX pawon_window ON "CapacityReservation" ("businessId","startsAt","endsAt");

CREATE INDEX pawon_order_history ON "OrderEvent" ("businessId","orderId","revision");

CREATE INDEX pawon_simulation_history ON "FeasibilityRun" ("businessId","orderId","at");

CREATE INDEX pawon_decisions ON "Decision" ("businessId","orderId","revision");

CREATE INDEX pawon_delivery_stage ON "Delivery" ("businessId","stage");

CREATE UNIQUE INDEX pawon_single_owner ON "Member" ("businessId") WHERE role='owner';
CREATE UNIQUE INDEX pawon_one_invitation ON "Invite" ("businessId",email);
CREATE INDEX pawon_expiring_invites ON "Invite" (expires);
CREATE UNIQUE INDEX pawon_purchase_once ON "Payment" ("businessId","purchaseId") WHERE "purchaseId" IS NOT NULL;

-- A worker or a single named kitchen unit may only serve one active slot at a time.
-- Compare [start,end) intervals, preserving back-to-back production.
CREATE FUNCTION public.pawon_check_slot() RETURNS trigger
LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
BEGIN
  IF NOT NEW.active THEN RETURN NEW; END IF;
  PERFORM 1 FROM "Business" WHERE id=NEW."businessId" FOR UPDATE;
  IF EXISTS (
    SELECT FROM "CapacityReservation" s
    WHERE s."businessId"=NEW."businessId" AND s.id<>NEW.id AND s.active
      AND NEW."startsAt"<s."endsAt" AND s."startsAt"<NEW."endsAt"
      AND (s.assignee=NEW.assignee OR EXISTS (
        SELECT FROM regexp_split_to_table(lower(s.equipment),',') a
        JOIN regexp_split_to_table(lower(NEW.equipment),',') b ON trim(a)=trim(b)
        WHERE trim(a)<>''
      ))
  ) THEN
    RAISE EXCEPTION 'Bentrok jadwal alat atau anggota' USING ERRCODE='23P01';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate_capacity AFTER INSERT OR UPDATE ON "CapacityReservation"
FOR EACH ROW EXECUTE FUNCTION public.pawon_check_slot();

-- No business records are exposed to a browser DB role. Reads and writes go through Express.
REVOKE ALL ON "Customer", "Ingredient", "Menu", "CustomerOrder", "ProductionTask", "KitchenIssue", "Purchase", "Payment", "StockMovement", "DailyMenu", "Recipe", "RecipeItem", "OrderItem", "StockReservation", "CapacityReservation", "ProductionBatch", "Delivery", "DeliveryEvent", "Notification", "MemberPreference", "OrderEvent", "FeasibilityRun", "Scenario", "Decision", "Resource", "RecipeStep", "Assignment", "Invoice", "MemberSkill" FROM PUBLIC;
CREATE FUNCTION public.pawon_immutable() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Jurnal tidak dapat ditimpa' USING ERRCODE='23514';
END $$;
CREATE TRIGGER lock_payments BEFORE UPDATE OR DELETE ON "Payment" FOR EACH ROW EXECUTE FUNCTION public.pawon_immutable();
CREATE TRIGGER lock_movements BEFORE UPDATE OR DELETE ON "StockMovement" FOR EACH ROW EXECUTE FUNCTION public.pawon_immutable();
CREATE TRIGGER lock_orders_history BEFORE UPDATE OR DELETE ON "OrderEvent" FOR EACH ROW EXECUTE FUNCTION public.pawon_immutable();
CREATE TRIGGER lock_changes BEFORE UPDATE OR DELETE ON "Change" FOR EACH ROW EXECUTE FUNCTION public.pawon_immutable();

-- Reassemble the API format in a single MVCC snapshot. The tenant ID is always part of the key.
CREATE FUNCTION public.pawon_read(bid text, config jsonb) RETURNS jsonb
LANGUAGE sql STABLE SET search_path=public,pg_temp AS $$
  SELECT config || jsonb_build_object(
    'customers', COALESCE((SELECT jsonb_agg(t.extra || jsonb_strip_nulls(to_jsonb(t) - ARRAY['businessId','position','extra']) ORDER BY t.position) FROM "Customer" t WHERE t."businessId"=bid),'[]'::jsonb),
    'ingredients', COALESCE((SELECT jsonb_agg(t.extra || jsonb_strip_nulls(to_jsonb(t) - ARRAY['businessId','position','extra']) ORDER BY t.position) FROM "Ingredient" t WHERE t."businessId"=bid),'[]'::jsonb),
    'menus', COALESCE((SELECT jsonb_agg(t.extra || jsonb_strip_nulls(to_jsonb(t) - ARRAY['businessId','position','extra']) ORDER BY t.position) FROM "Menu" t WHERE t."businessId"=bid),'[]'::jsonb),
    'orders', COALESCE((SELECT jsonb_agg(t.extra || jsonb_strip_nulls(to_jsonb(t) - ARRAY['businessId','position','extra']) ORDER BY t.position) FROM "CustomerOrder" t WHERE t."businessId"=bid),'[]'::jsonb),
    'tasks', COALESCE((SELECT jsonb_agg(t.extra || jsonb_strip_nulls(to_jsonb(t) - ARRAY['businessId','position','extra']) ORDER BY t.position) FROM "ProductionTask" t WHERE t."businessId"=bid),'[]'::jsonb),
    'issues', COALESCE((SELECT jsonb_agg(t.extra || jsonb_strip_nulls(to_jsonb(t) - ARRAY['businessId','position','extra']) ORDER BY t.position) FROM "KitchenIssue" t WHERE t."businessId"=bid),'[]'::jsonb),
    'purchases', COALESCE((SELECT jsonb_agg(t.extra || jsonb_strip_nulls(to_jsonb(t) - ARRAY['businessId','position','extra']) ORDER BY t.position) FROM "Purchase" t WHERE t."businessId"=bid),'[]'::jsonb),
    'payments', COALESCE((SELECT jsonb_agg(t.extra || jsonb_strip_nulls(to_jsonb(t) - ARRAY['businessId','position','extra']) ORDER BY t.position) FROM "Payment" t WHERE t."businessId"=bid),'[]'::jsonb),
    'movements', COALESCE((SELECT jsonb_agg(t.extra || jsonb_strip_nulls(to_jsonb(t) - ARRAY['businessId','position','extra']) ORDER BY t.position) FROM "StockMovement" t WHERE t."businessId"=bid),'[]'::jsonb),
    'dailyMenus',COALESCE((SELECT jsonb_object_agg(day,items) FROM (
      SELECT day,jsonb_agg(extra || jsonb_strip_nulls(jsonb_build_object('id',id,'name',name,'menuId',"menuId")) ORDER BY position) items
      FROM "DailyMenu" WHERE "businessId"=bid GROUP BY day
    ) days),'{}'),
    'readAlerts',COALESCE((SELECT jsonb_object_agg("userId",ids) FROM (
      SELECT "userId",jsonb_agg("itemId" ORDER BY "readAt",id) ids FROM "Notification" WHERE "businessId"=bid GROUP BY "userId"
    ) seen),'{}'),
    'textSize',COALESCE((SELECT jsonb_object_agg("userId",size) FROM "MemberPreference" WHERE "businessId"=bid),'{}')
  )
$$;

-- One call per committed business command. The caller locks Business FOR UPDATE first.
CREATE FUNCTION public.pawon_store(bid text, doc jsonb, rev integer, who text, op text) RETURNS jsonb
LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
DECLARE
  item jsonb; recipe jsonb; rid text; oid text; plan jsonb; shipping jsonb;
  old_order jsonb; stamp timestamptz := now();
BEGIN
  IF NOT EXISTS (SELECT FROM "Business" WHERE id=bid) THEN
    RAISE EXCEPTION 'Ruang usaha tidak tersedia' USING ERRCODE='23503';
  END IF;
  doc := jsonb_set(doc,'{dailyRows}', COALESCE((
    SELECT jsonb_agg(v || jsonb_build_object('day',d.key) ORDER BY d.key,seq)
    FROM jsonb_each(doc->'dailyMenus') d
    CROSS JOIN LATERAL jsonb_array_elements(d.value) WITH ORDINALITY AS lines(v,seq)
  ),'[]'));
  DELETE FROM "DailyMenu" AS dm WHERE dm."businessId"=bid AND NOT EXISTS
    (SELECT FROM jsonb_array_elements(doc->'dailyRows') r WHERE r->>'id'=dm.id);

  -- Log only changes to this order, including progress and fulfillment changes.
  FOR item IN SELECT value FROM jsonb_array_elements(doc->'orders') LOOP
    oid := item->>'id';
    SELECT jsonb_strip_nulls(to_jsonb(o)-ARRAY['businessId','position','extra']) || o.extra
      INTO old_order FROM "CustomerOrder" o WHERE o."businessId"=bid AND o.id=oid;
    IF old_order IS DISTINCT FROM jsonb_strip_nulls(item)
       OR (op='task' AND EXISTS (
         SELECT FROM jsonb_array_elements(doc->'tasks') t
         JOIN "ProductionTask" p ON p."businessId"=bid AND p.id=t->>'id'
         WHERE t->>'orderId'=oid AND t->>'status' IS DISTINCT FROM p.status
       )) THEN
      INSERT INTO "OrderEvent" ("businessId",id,"orderId",revision,"actorId",action,status,at)
        VALUES (bid,oid||':'||rev,oid,rev,who,op,item->>'status',stamp);
      IF op IN ('confirm','cancel','reopen','offer','orderStatus') THEN
        INSERT INTO "Decision" ("businessId",id,"orderId","actorId",action,revision,reason,at)
        VALUES (bid,oid||':'||rev,oid,who,op,rev,item#>>'{cancellation,reason}',stamp);
      END IF;
    END IF;
  END LOOP;

  INSERT INTO "Customer" AS old ("businessId","id","name","subscription","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'name')::text, (v->>'subscription')::text, seq::int,
      v - ARRAY['id','name','subscription']::text[]
    FROM jsonb_array_elements(doc->'customers') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "name"=EXCLUDED."name", "subscription"=EXCLUDED."subscription", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  INSERT INTO "Ingredient" AS old ("businessId","id","name","unit","stock","price","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'name')::text, (v->>'unit')::text, (v->>'stock')::float, (v->>'price')::float, seq::int,
      v - ARRAY['id','name','unit','stock','price']::text[]
    FROM jsonb_array_elements(doc->'ingredients') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "name"=EXCLUDED."name", "unit"=EXCLUDED."unit", "stock"=EXCLUDED."stock", "price"=EXCLUDED."price", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  INSERT INTO "Menu" AS old ("businessId","id","name","price","ingredients","batchSize","wholeBatch","bufferPercent","recipeVersion","photo","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'name')::text, (v->>'price')::bigint, NULLIF(v->'ingredients','null'::jsonb), (v->>'batchSize')::int, (v->>'wholeBatch')::boolean, (v->>'bufferPercent')::float, (v->>'recipeVersion')::int, (v->>'photo')::text, seq::int,
      v - ARRAY['id','name','price','ingredients','batchSize','wholeBatch','bufferPercent','recipeVersion','photo']::text[]
    FROM jsonb_array_elements(doc->'menus') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "name"=EXCLUDED."name", "price"=EXCLUDED."price", "ingredients"=EXCLUDED."ingredients", "batchSize"=EXCLUDED."batchSize", "wholeBatch"=EXCLUDED."wholeBatch", "bufferPercent"=EXCLUDED."bufferPercent", "recipeVersion"=EXCLUDED."recipeVersion", "photo"=EXCLUDED."photo", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  INSERT INTO "CustomerOrder" AS old ("businessId","id","name","customerId","menuId","due","portions","status","kind","payerId","previousOrderId","invoice","reservation","offer","production","fulfillment","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'name')::text, (v->>'customerId')::text, (v->>'menuId')::text, (v->>'due')::date, (v->>'portions')::int, (v->>'status')::text, (v->>'kind')::text, NULLIF(v->>'payerId',''), (v->>'previousOrderId')::text, (v->>'invoice')::bigint, NULLIF(v->'reservation','null'::jsonb), NULLIF(v->'offer','null'::jsonb), NULLIF(v->'production','null'::jsonb), NULLIF(v->'fulfillment','null'::jsonb), seq::int,
      v - ARRAY['id','name','customerId','menuId','due','portions','status','kind','payerId','previousOrderId','invoice','reservation','offer','production','fulfillment']::text[]
    FROM jsonb_array_elements(doc->'orders') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "name"=EXCLUDED."name", "customerId"=EXCLUDED."customerId", "menuId"=EXCLUDED."menuId", "due"=EXCLUDED."due", "portions"=EXCLUDED."portions", "status"=EXCLUDED."status", "kind"=EXCLUDED."kind", "payerId"=EXCLUDED."payerId", "previousOrderId"=EXCLUDED."previousOrderId", "invoice"=EXCLUDED."invoice", "reservation"=EXCLUDED."reservation", "offer"=EXCLUDED."offer", "production"=EXCLUDED."production", "fulfillment"=EXCLUDED."fulfillment", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  INSERT INTO "ProductionTask" AS old ("businessId","id","name","assignee","due","status","orderId","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'name')::text, (v->>'assignee')::text, (v->>'due')::date, (v->>'status')::text, (v->>'orderId')::text, seq::int,
      v - ARRAY['id','name','assignee','due','status','orderId']::text[]
    FROM jsonb_array_elements(doc->'tasks') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "name"=EXCLUDED."name", "assignee"=EXCLUDED."assignee", "due"=EXCLUDED."due", "status"=EXCLUDED."status", "orderId"=EXCLUDED."orderId", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  INSERT INTO "KitchenIssue" AS old ("businessId","id","name","author","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'name')::text, (v->>'author')::text, seq::int,
      v - ARRAY['id','name','author']::text[]
    FROM jsonb_array_elements(doc->'issues') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "name"=EXCLUDED."name", "author"=EXCLUDED."author", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  INSERT INTO "Purchase" AS old ("businessId","id","ingredientId","quantity","price","terms","received","paid","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'ingredientId')::text, (v->>'quantity')::float, (v->>'price')::float, (v->>'terms')::text, (v->>'received')::boolean, (v->>'paid')::boolean, seq::int,
      v - ARRAY['id','ingredientId','quantity','price','terms','received','paid']::text[]
    FROM jsonb_array_elements(doc->'purchases') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "ingredientId"=EXCLUDED."ingredientId", "quantity"=EXCLUDED."quantity", "price"=EXCLUDED."price", "terms"=EXCLUDED."terms", "received"=EXCLUDED."received", "paid"=EXCLUDED."paid", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  INSERT INTO "Payment" AS old ("businessId","id","name","due","type","amount","orderId","purchaseId","allocationId","method","kind","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'name')::text, (v->>'due')::date, (v->>'type')::text, (v->>'amount')::bigint, (v->>'orderId')::text, (v->>'purchaseId')::text, (v->>'allocationId')::text, (v->>'method')::text, (v->>'kind')::text, seq::int,
      v - ARRAY['id','name','due','type','amount','orderId','purchaseId','allocationId','method','kind']::text[]
    FROM jsonb_array_elements(doc->'payments') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "name"=EXCLUDED."name", "due"=EXCLUDED."due", "type"=EXCLUDED."type", "amount"=EXCLUDED."amount", "orderId"=EXCLUDED."orderId", "purchaseId"=EXCLUDED."purchaseId", "allocationId"=EXCLUDED."allocationId", "method"=EXCLUDED."method", "kind"=EXCLUDED."kind", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  INSERT INTO "StockMovement" AS old ("businessId","id","name","ingredientId","orderId","at","quantity","before","after","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'name')::text, (v->>'ingredientId')::text, (v->>'orderId')::text, (v->>'at')::timestamptz, (v->>'quantity')::float, (v->>'before')::float, (v->>'after')::float, seq::int,
      v - ARRAY['id','name','ingredientId','orderId','at','quantity','before','after']::text[]
    FROM jsonb_array_elements(doc->'movements') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "name"=EXCLUDED."name", "ingredientId"=EXCLUDED."ingredientId", "orderId"=EXCLUDED."orderId", "at"=EXCLUDED."at", "quantity"=EXCLUDED."quantity", "before"=EXCLUDED."before", "after"=EXCLUDED."after", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  INSERT INTO "DailyMenu" AS old ("businessId","id","day","name","menuId","position","extra")
    SELECT bid, (v->>'id')::text, (v->>'day')::date, (v->>'name')::text, (v->>'menuId')::text, seq::int,
      v - ARRAY['id','day','name','menuId']::text[]
    FROM jsonb_array_elements(doc->'dailyRows') WITH ORDINALITY AS r(v,seq)
    ON CONFLICT ("businessId",id) DO UPDATE SET
      "day"=EXCLUDED."day", "name"=EXCLUDED."name", "menuId"=EXCLUDED."menuId", "position"=EXCLUDED."position", "extra"=EXCLUDED."extra"
    WHERE old IS DISTINCT FROM EXCLUDED;

  -- The historical recipe rows do not change when a new version replaces the current one.
  FOR item IN SELECT value FROM jsonb_array_elements(doc->'menus') LOOP
    FOR recipe IN SELECT value FROM jsonb_array_elements(coalesce(item->'recipeHistory','[]') || jsonb_build_array(item)) LOOP
      rid := (item->>'id')||':'||coalesce(recipe->>'version',recipe->>'recipeVersion','1');
      INSERT INTO "Recipe" ("businessId",id,"menuId",version,"batchSize","wholeBatch","bufferPercent","replacedAt")
      VALUES(bid,rid,item->>'id',coalesce(recipe->>'version',recipe->>'recipeVersion','1')::integer,
        (recipe->>'batchSize')::int,(recipe->>'wholeBatch')::boolean,(recipe->>'bufferPercent')::float,(recipe->>'replacedAt')::timestamptz)
      ON CONFLICT ("businessId",id) DO UPDATE SET "replacedAt"=excluded."replacedAt"
        WHERE "Recipe"."replacedAt" IS DISTINCT FROM excluded."replacedAt";
      INSERT INTO "RecipeItem" ("businessId",id,"recipeId","ingredientId",quantity,"yieldPercent")
        SELECT bid,rid||':'||seq,rid,v->>'id',(v->>'quantity')::float,coalesce((v->>'yieldPercent')::float,100)
        FROM jsonb_array_elements(recipe->'ingredients') WITH ORDINALITY AS lines(v,seq)
        ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;

  INSERT INTO "Assignment" ("businessId",id,"taskId","userId")
    SELECT bid,t.id,t.id,m."userId" FROM "ProductionTask" t
    JOIN "Member" m ON m."businessId"=bid AND m.name=t.assignee
    WHERE t."businessId"=bid
    ON CONFLICT ("businessId",id) DO UPDATE SET "userId"=excluded."userId"
    WHERE "Assignment"."userId"<>excluded."userId";

  FOR item IN SELECT value FROM jsonb_array_elements(doc->'orders') LOOP
    oid := item->>'id';
    plan := item->'reservation';
    shipping := item->'fulfillment';
    INSERT INTO "OrderItem" ("businessId",id,"orderId","menuId",portions,"unitPrice","recipeId")
      SELECT bid,oid||':1',oid,m.id,(item->>'portions')::int,
        CASE WHEN item->>'invoice' IS NULL THEN m.price ELSE (item->>'invoice')::bigint/(item->>'portions')::int END,
        m.id||':'||coalesce(m."recipeVersion",1)
      FROM "Menu" m WHERE m."businessId"=bid AND m.id=item->>'menuId'
      ON CONFLICT ("businessId",id) DO UPDATE SET portions=excluded.portions,
        "unitPrice"=excluded."unitPrice","recipeId"=excluded."recipeId"
      WHERE item->>'status'='Draf' OR (op IN ('offer','confirm') AND EXISTS
        (SELECT FROM "OrderEvent" e WHERE e."businessId"=bid AND e."orderId"=oid AND e.revision=rev));

    IF plan IS NULL OR plan='null'::jsonb THEN CONTINUE; END IF;
    INSERT INTO "Invoice" ("businessId",id,"orderId","customerId",total,status)
      VALUES(bid,oid,oid,coalesce(nullif(item->>'payerId',''),item->>'customerId'),(item->>'invoice')::bigint,item->>'status')
      ON CONFLICT ("businessId",id) DO UPDATE SET status=excluded.status WHERE "Invoice".status<>excluded.status;

    INSERT INTO "StockReservation" ("businessId",id,"orderId","ingredientId",quantity,status)
      SELECT bid,oid||':'||seq,oid,v->>'id',(v->>'required')::float,
        CASE WHEN item->>'status'='Dibatalkan' THEN 'released'
             WHEN jsonb_array_length(coalesce(item#>'{production,batches}','[]'))>0 THEN 'consumed' ELSE 'held' END
      FROM jsonb_array_elements(plan->'materials') WITH ORDINALITY AS lines(v,seq)
      ON CONFLICT ("businessId",id) DO UPDATE SET status=excluded.status WHERE "StockReservation".status<>excluded.status;
    INSERT INTO "CapacityReservation" AS old ("businessId",id,"orderId",assignee,equipment,"startsAt","endsAt",deadline,portions,active)
      VALUES(bid,oid,oid,plan->>'assignee',plan->>'equipment',
        (plan->>'start')::timestamp AT TIME ZONE 'Asia/Jakarta',(plan->>'end')::timestamp AT TIME ZONE 'Asia/Jakarta',
        (plan->>'deadline')::timestamp AT TIME ZONE 'Asia/Jakarta',(item->>'portions')::int,
        item->>'status'='Dikonfirmasi' AND shipping->>'stage' IS DISTINCT FROM 'Diserahkan')
      ON CONFLICT ("businessId",id) DO UPDATE SET active=excluded.active,assignee=excluded.assignee
      WHERE old IS DISTINCT FROM excluded;
    INSERT INTO "Resource" ("businessId",id,name,units,calendar)
      SELECT DISTINCT bid,lower(trim(unit)),trim(unit),1,'{}'::jsonb FROM regexp_split_to_table(plan->>'equipment',',') unit
      WHERE trim(unit)<>'' ON CONFLICT DO NOTHING;
    INSERT INTO "ProductionBatch" ("businessId",id,"orderId",actor,at,portions,used,reason)
      SELECT bid,oid||':'||seq,oid,v->>'actor',(v->>'at')::timestamptz,(v->>'portions')::int,v->'used',v->>'reason'
      FROM jsonb_array_elements(item#>'{production,batches}') WITH ORDINALITY AS lines(v,seq)
      ON CONFLICT DO NOTHING;
    IF shipping->>'stage' IS NOT NULL THEN
      INSERT INTO "Delivery" AS old ("businessId",id,"orderId",stage,method,destination,recipient,packed)
        VALUES(bid,oid,oid,shipping->>'stage',shipping->>'method',shipping->>'destination',shipping->>'recipient',(shipping->>'packed')::int)
        ON CONFLICT ("businessId",id) DO UPDATE SET stage=excluded.stage,recipient=excluded.recipient WHERE old IS DISTINCT FROM excluded;
      INSERT INTO "DeliveryEvent" ("businessId",id,"orderId",stage,actor,action,at)
        SELECT bid,oid||':'||seq,oid,v->>'stage',v->>'actor',v->>'action',(v->>'at')::timestamptz
        FROM jsonb_array_elements(shipping->'history') WITH ORDINALITY AS lines(v,seq)
        ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;

  INSERT INTO "Notification" ("businessId",id,"userId","itemId","readAt")
    SELECT bid,seen.key||':'||k,seen.key,k,stamp FROM jsonb_each(doc->'readAlerts') seen
    CROSS JOIN LATERAL jsonb_array_elements_text(seen.value) AS ids(k) ON CONFLICT DO NOTHING;
  INSERT INTO "MemberPreference" ("businessId",id,"userId",size)
    SELECT bid,key,key,value FROM jsonb_each_text(doc->'textSize')
    ON CONFLICT ("businessId",id) DO UPDATE SET size=excluded.size WHERE "MemberPreference".size<>excluded.size;
  RETURN doc - ARRAY['customers','ingredients','menus','orders','tasks','issues','purchases','payments','movements','dailyRows','dailyMenus','readAlerts','textSize']::text[];
END $$;

REVOKE ALL ON FUNCTION public.pawon_read(text,jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.pawon_store(text,jsonb,integer,text,text) FROM PUBLIC;

-- Supabase can grant default privileges directly to API roles in addition to PUBLIC.
DO $roles$
DECLARE api_role text; tab text;
BEGIN
  FOR api_role IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated') LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.pawon_read(text,jsonb), public.pawon_store(text,jsonb,integer,text,text) FROM %I',api_role);
    FOREACH tab IN ARRAY ARRAY['Business','Member','Invite','Change','Customer','Ingredient','Menu','CustomerOrder',
      'ProductionTask','KitchenIssue','Purchase','Payment','StockMovement','DailyMenu','Recipe','RecipeItem',
      'OrderItem','StockReservation','CapacityReservation','ProductionBatch','Delivery','DeliveryEvent','Notification',
      'MemberPreference','OrderEvent','FeasibilityRun','Scenario','Decision','Resource','RecipeStep','Assignment',
      'Invoice','MemberSkill'] LOOP
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM %I',tab,api_role);
    END LOOP;
    EXECUTE format('REVOKE ALL ON TABLE public."WorkspaceSignal" FROM %I',api_role);
    IF api_role='authenticated' AND to_regprocedure('auth.uid()') IS NOT NULL THEN
      GRANT SELECT ON public."WorkspaceSignal" TO authenticated;
    END IF;
  END LOOP;
END $roles$;

-- Seed read models for all businesses already present before the migration.
DO $upgrade$
DECLARE b record; cfg jsonb;
BEGIN
  FOR b IN SELECT id,revision,data FROM "Business" FOR UPDATE LOOP
    cfg := public.pawon_store(b.id,b.data,b.revision,NULL,'import');
    UPDATE "Business" SET data=cfg WHERE id=b.id;
  END LOOP;
END $upgrade$;
COMMIT;
