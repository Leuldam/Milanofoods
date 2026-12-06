INSERT INTO "Product" (
  "id", "sku", "name", "slug", "price", "size", "flavor", "variantType",
  "description", "imageUrl", "categoryId", "stock", "isPublished", "isActive",
  "createdAt", "updatedAt"
)
SELECT
  'catalog-coffee-syrup-pistachio-750-ml',
  'COFFEE-SYRUP-PISTACHIO-750-ML',
  'Pistachio Coffee Syrup',
  'coffee-syrup-pistachio-750-ml',
  0,
  '750 ml',
  'Pistachio',
  'Syrup',
  'Pistachio flavored Milano coffee syrup, 750 ml bottle.',
  '/coffeesyrup/pistachio.png',
  category."id",
  0,
  true,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "Category" AS category
WHERE category."slug" = 'coffee-syrups'
ON CONFLICT ("slug") DO UPDATE SET
  "name" = EXCLUDED."name",
  "flavor" = EXCLUDED."flavor",
  "variantType" = EXCLUDED."variantType",
  "description" = EXCLUDED."description",
  "imageUrl" = EXCLUDED."imageUrl",
  "isPublished" = true,
  "isActive" = true,
  "updatedAt" = CURRENT_TIMESTAMP;
