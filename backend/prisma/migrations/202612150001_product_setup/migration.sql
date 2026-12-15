-- Produk perkiraan dapat menerima draf. Penawaran tetap membutuhkan resep lengkap.
BEGIN;
ALTER TABLE public."Menu" DROP CONSTRAINT IF EXISTS "Menu_ingredients_check";
ALTER TABLE public."Menu" DROP CONSTRAINT IF EXISTS menu_recipe_or_estimate;
ALTER TABLE public."Menu" ADD CONSTRAINT menu_recipe_or_estimate CHECK (
  jsonb_typeof(ingredients) = 'array' AND
  (jsonb_array_length(ingredients)>0 OR (
    extra @> '{"estimated":true}' AND extra ? 'estimatedCost'
    AND jsonb_typeof(extra->'estimatedCost')='number'
    AND (extra->>'estimatedCost')::numeric >= 0
  ))
);
ALTER TABLE public."Delivery" DROP CONSTRAINT IF EXISTS "Delivery_method_check";
ALTER TABLE public."Delivery" DROP CONSTRAINT IF EXISTS delivery_handover;
ALTER TABLE public."Delivery" ADD CONSTRAINT delivery_handover CHECK (method IN ('Antar','Ambil sendiri','Sajikan'));
COMMIT;
