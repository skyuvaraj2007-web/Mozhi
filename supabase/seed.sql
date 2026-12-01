-- Initial Seed Data for LUSU

INSERT INTO public.website_settings (setting_key, setting_value)
VALUES
  ('site_identity', '{"name": "LUSU", "subtitle": "A Little Universe for Mozhi", "recipient": "Mozhidarshini", "displayName": "Mozhi", "creator": "Yuva"}'::jsonb),
  ('theme_config', '{"theme": "midnight-galaxy", "hearts": ["blue", "purple"]}'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;

INSERT INTO public.secret_messages (title, message, display_order, is_active)
VALUES
  ('A Little Smile', 'One little smile from you can make an ordinary day special.', 1, true),
  ('Every Memory', 'Every memory has its own little story.', 2, true),
  ('Just For You', 'Hey LUSU, this page is also made just for you!', 3, true);

INSERT INTO public.assets (asset_key, section, filename, storage_path, mime_type, file_size, alt_text, is_active)
VALUES
  ('MEMORY_GALLERY_01', 'gallery', 'memory-01.jpg', 'gallery/memory-01.jpg', 'image/jpeg', 0, 'The Day You Smiled The Brightest', false),
  ('MEMORY_GALLERY_02', 'gallery', 'memory-02.jpg', 'gallery/memory-02.jpg', 'image/jpeg', 0, 'Under Midnight Skies', false),
  ('MEMORY_GALLERY_03', 'gallery', 'memory-03.jpg', 'gallery/memory-03.jpg', 'image/jpeg', 0, 'Our Favorite Laughs', false),
  ('MEMORY_GALLERY_04', 'gallery', 'memory-04.jpg', 'gallery/memory-04.jpg', 'image/jpeg', 0, 'Starry Conversations', false),
  ('MEMORY_GALLERY_05', 'gallery', 'memory-05.jpg', 'gallery/memory-05.jpg', 'image/jpeg', 0, 'Unforgettable Moments', false),
  ('SPECIAL_GIFT_PHOTO', 'personal-gift', 'mozhi-special-gift.jpg', 'gifts/mozhi-special-gift.jpg', 'image/jpeg', 0, 'A Special Portrait for Mozhi', false),
  ('MOZHI_VOICE_NOTE', 'audio-voice', 'mozhi-voice.mp3', 'voice/mozhi-voice.mp3', 'audio/mpeg', 0, 'A Voice From Me', false),
  ('LUSU_BACKGROUND_MUSIC', 'audio-background', 'lusu-background.mp3', 'background/lusu-background.mp3', 'audio/mpeg', 0, 'Cosmic Ambience', false)
ON CONFLICT (asset_key) DO NOTHING;
