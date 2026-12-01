-- LUSU Birthday Surprise Website - Visitor Wishes Table & Admin-Only RLS Policies
-- Visitors submit wishes exclusively through the rate-limited `submit-wish` Edge Function.
-- Only authenticated, active administrators can read, update, or delete wishes.

CREATE TABLE IF NOT EXISTS public.visitor_wishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wish_message TEXT NOT NULL CHECK (char_length(trim(wish_message)) BETWEEN 1 AND 500),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_visitor_wishes_created_at
  ON public.visitor_wishes (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_visitor_wishes_status
  ON public.visitor_wishes (status);

ALTER TABLE public.visitor_wishes ENABLE ROW LEVEL SECURITY;

-- Admin-only SELECT
CREATE POLICY "Admins can view visitor wishes"
  ON public.visitor_wishes
  FOR SELECT
  USING (public.is_admin());

-- Admin-only UPDATE (e.g. marking wishes as read)
CREATE POLICY "Admins can update visitor wishes"
  ON public.visitor_wishes
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Admin-only DELETE
CREATE POLICY "Admins can delete visitor wishes"
  ON public.visitor_wishes
  FOR DELETE
  USING (public.is_admin());
