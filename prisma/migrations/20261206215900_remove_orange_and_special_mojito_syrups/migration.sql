UPDATE "Product"
SET
  "isPublished" = false,
  "isActive" = false,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" IN ('milano-special-syrup', 'orange-mojito-syrup');
