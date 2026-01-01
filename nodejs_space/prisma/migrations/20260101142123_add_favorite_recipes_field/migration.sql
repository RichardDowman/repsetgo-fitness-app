-- Add favorite_recipes field to users table
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "favorite_recipes" JSONB DEFAULT '[]'::jsonb;

-- Migrate existing recipe data from tags to favorite_recipes
UPDATE "users"
SET "favorite_recipes" = (
  SELECT COALESCE(jsonb_agg(
    (substring(tag FROM 8))::jsonb
  ), '[]'::jsonb)
  FROM unnest(tags) AS tag
  WHERE tag LIKE 'recipe:%'
),
"tags" = (
  SELECT COALESCE(array_agg(tag), ARRAY[]::text[])
  FROM unnest(tags) AS tag
  WHERE tag NOT LIKE 'recipe:%'
)
WHERE EXISTS (
  SELECT 1 FROM unnest(tags) AS tag WHERE tag LIKE 'recipe:%'
);
