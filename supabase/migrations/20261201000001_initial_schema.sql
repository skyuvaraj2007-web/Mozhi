-- LUSU Birthday Surprise Website - Initial Database Schema & RLS Policies
-- Note: Never store raw passwords or secret keys in database tables.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. admin_profiles
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL DEFAULT 'Yuva',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Helper function to verify admin status safely inside RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_active = true
  );
$$;

-- 2. website_settings
CREATE TABLE IF NOT EXISTS public.website_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT UNIQUE NOT NULL,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. assets
CREATE TABLE IF NOT EXISTS public.assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_key TEXT UNIQUE NOT NULL,
  section TEXT NOT NULL,
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  width INTEGER,
  height INTEGER,
  alt_text TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. gallery_photos
CREATE TABLE IF NOT EXISTS public.gallery_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID UNIQUE REFERENCES public.assets(id) ON DELETE CASCADE,
  caption TEXT,
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. secret_messages
CREATE TABLE IF NOT EXISTS public.secret_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT DEFAULT 'Secret Note',
  message TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. journey_content
CREATE TABLE IF NOT EXISTS public.journey_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_key TEXT UNIQUE NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. upload_records
CREATE TABLE IF NOT EXISTS public.upload_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_key TEXT NOT NULL,
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. rate_limits (service_role only, used by Edge Functions)
CREATE TABLE IF NOT EXISTS public.rate_limits (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  blocked_until TIMESTAMPTZ
);

-- Enable Row Level Security on all tables
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.secret_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journey_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upload_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- RLS Policies: admin_profiles
CREATE POLICY "Admins can view own profile"
  ON public.admin_profiles FOR SELECT
  USING (auth.uid() = id AND public.is_admin());

-- RLS Policies: website_settings
CREATE POLICY "Public can read website settings"
  ON public.website_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage website settings"
  ON public.website_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS Policies: assets
CREATE POLICY "Public can read active assets"
  ON public.assets FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage assets"
  ON public.assets FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS Policies: gallery_photos
CREATE POLICY "Public can read active gallery photos"
  ON public.gallery_photos FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage gallery photos"
  ON public.gallery_photos FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS Policies: secret_messages
CREATE POLICY "Public can read active secret messages"
  ON public.secret_messages FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage secret messages"
  ON public.secret_messages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS Policies: journey_content
CREATE POLICY "Public can read active journey content"
  ON public.journey_content FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage journey content"
  ON public.journey_content FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- RLS Policies: upload_records
CREATE POLICY "Admins can view upload records"
  ON public.upload_records FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admins can insert upload records"
  ON public.upload_records FOR INSERT
  WITH CHECK (public.is_admin());
