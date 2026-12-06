CREATE TABLE IF NOT EXISTS public.ota_projects (
  slug VARCHAR(48) PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name VARCHAR(100) NOT NULL CHECK (length(trim(name)) > 0)
);
INSERT INTO public.ota_projects (slug, name) VALUES ('item7-mobile', 'Item7 Mobile')
ON CONFLICT (slug) DO NOTHING;
