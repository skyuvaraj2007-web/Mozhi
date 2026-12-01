-- LUSU Enhancement: Screen 15 Special Photo Gift & Per-Screen Background Music (MP3, WAV, OGG)

-- 1. Allow WAV and OGG in addition to MP3 inside lusu-audio bucket
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/ogg'
]
WHERE id = 'lusu-audio';

-- 2. Register FINAL_SPECIAL_PHOTO slot in public.assets (inactive placeholder until uploaded)
INSERT INTO public.assets (
  asset_key,
  section,
  filename,
  storage_path,
  mime_type,
  file_size,
  alt_text,
  is_active
)
VALUES (
  'FINAL_SPECIAL_PHOTO',
  'final-gift',
  'final-special-photo.jpg',
  'gifts/final-special-photo.jpg',
  'image/jpeg',
  0,
  'Final Special Photo Gift for Mozhi',
  false
)
ON CONFLICT (asset_key) DO NOTHING;

-- 3. Seed website_settings keys for Screen 15 message and 16-screen music config
INSERT INTO public.website_settings (setting_key, setting_value)
VALUES
  ('special_gift_content', '{"message": ""}'::jsonb),
  ('screen_music_config', '{}'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;
