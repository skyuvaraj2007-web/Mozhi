-- LUSU Storage Buckets & Strict Storage RLS Policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'lusu-assets',
    'lusu-assets',
    false,
    10485760,
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  ),
  (
    'lusu-audio',
    'lusu-audio',
    false,
    26214400,
    ARRAY['audio/mpeg', 'audio/mp3']
  )
ON CONFLICT (id) DO NOTHING;

-- Allow reading signed/published files from lusu-assets and lusu-audio
CREATE POLICY "Visitors can read lusu-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('lusu-assets', 'lusu-audio'));

-- Only verified admins can upload, update, or delete files
CREATE POLICY "Admins can upload to lusu-assets and lusu-audio"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('lusu-assets', 'lusu-audio')
    AND public.is_admin()
  );

CREATE POLICY "Admins can update lusu-assets and lusu-audio"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('lusu-assets', 'lusu-audio')
    AND public.is_admin()
  );

CREATE POLICY "Admins can delete from lusu-assets and lusu-audio"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('lusu-assets', 'lusu-audio')
    AND public.is_admin()
  );
