INSERT INTO "Category" (
  "id",
  "name",
  "slug",
  "description",
  "isActive",
  "createdAt",
  "updatedAt"
)
VALUES (
  'catalog-coffee-syrups',
  'Coffee Syrups',
  'coffee-syrups',
  'Milano Coffee Syrups for crafting café-style coffee drinks at home or on your menu, made in Addis Ababa for businesses across Ethiopia.',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO UPDATE SET
  "name" = EXCLUDED."name",
  "description" = EXCLUDED."description",
  "isActive" = true,
  "updatedAt" = CURRENT_TIMESTAMP;
