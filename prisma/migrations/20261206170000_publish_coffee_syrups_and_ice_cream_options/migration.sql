UPDATE "Product" AS product
SET "isPublished" = false,
    "updatedAt" = CURRENT_TIMESTAMP
FROM "Category" AS category
WHERE product."categoryId" = category."id"
  AND category."slug" = 'ice-cream-powders'
  AND product."variantType" IN ('Hard', 'Soft')
  AND lower(regexp_replace(trim(coalesce(product."size", '')), '\s+', '', 'g')) = '1kg';

WITH flavors("name", "slug", "image") AS (
  VALUES
    ('Strawberry', 'strawberry', '/icecream/strawberry.png'),
    ('Chocolate', 'chocolate', '/icecream/chocolate.png'),
    ('Mango', 'mango', '/icecream/mango.png'),
    ('Vanilla', 'vanilla', '/icecream/icecreamain.png')
),
styles("name", "slug") AS (
  VALUES ('Hard', 'hard'), ('Soft', 'soft')
),
dietary_types("name", "slug") AS (
  VALUES ('Fasting', 'fasting'), ('Non-Fasting', 'non-fasting')
)
INSERT INTO "Product" (
  "id", "sku", "name", "slug", "price", "size", "flavor", "variantType",
  "description", "imageUrl", "categoryId", "stock", "isPublished", "isActive",
  "createdAt", "updatedAt"
)
SELECT
  'catalog-ice-cream-' || flavors."slug" || '-' || styles."slug" || '-' ||
    dietary_types."slug" || '-1-kg',
  upper('ice-cream-' || flavors."slug" || '-' || styles."slug" || '-' ||
    dietary_types."slug" || '-1-kg'),
  flavors."name" || ' ' || styles."name" || ' Ice Cream Powder (' ||
    dietary_types."name" || ')',
  'ice-cream-' || flavors."slug" || '-' || styles."slug" || '-' ||
    dietary_types."slug" || '-1-kg',
  0,
  '1 kg',
  flavors."name",
  styles."name" || ' - ' || dietary_types."name",
  flavors."name" || ' flavor ' || lower(styles."name") ||
    ' ice cream powder, ' || lower(dietary_types."name") || ', 1 kg pack.',
  flavors."image",
  category."id",
  0,
  true,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM flavors
CROSS JOIN styles
CROSS JOIN dietary_types
CROSS JOIN "Category" AS category
WHERE category."slug" = 'ice-cream-powders'
ON CONFLICT ("slug") DO UPDATE SET
  "name" = EXCLUDED."name",
  "flavor" = EXCLUDED."flavor",
  "variantType" = EXCLUDED."variantType",
  "description" = EXCLUDED."description",
  "imageUrl" = EXCLUDED."imageUrl",
  "isPublished" = true,
  "isActive" = true,
  "updatedAt" = CURRENT_TIMESTAMP;

WITH flavors("name", "slug", "image") AS (
  VALUES
    ('Caramel', 'caramel', '/coffeesyrup/caramel.png'),
    ('Chocolate', 'chocolate', '/coffeesyrup/chocolate.png'),
    ('Hazelnut', 'hazelnut', '/coffeesyrup/hazelnut.png'),
    ('Vanilla', 'vanilla', '/coffeesyrup/Vanila.png')
)
INSERT INTO "Product" (
  "id", "sku", "name", "slug", "price", "size", "flavor", "variantType",
  "description", "imageUrl", "categoryId", "stock", "isPublished", "isActive",
  "createdAt", "updatedAt"
)
SELECT
  'catalog-coffee-syrup-' || flavors."slug" || '-750-ml',
  upper('coffee-syrup-' || flavors."slug" || '-750-ml'),
  flavors."name" || ' Coffee Syrup',
  'coffee-syrup-' || flavors."slug" || '-750-ml',
  0,
  '750 ml',
  flavors."name",
  'Syrup',
  flavors."name" || ' flavored Milano coffee syrup, 750 ml bottle.',
  flavors."image",
  category."id",
  0,
  true,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM flavors
CROSS JOIN "Category" AS category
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
