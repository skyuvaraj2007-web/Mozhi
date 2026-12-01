# Database Schema & RLS Overview

All tables live in the `public` schema with Row Level Security (RLS) enabled.

## Tables
- `admin_profiles`: Authorized admin accounts (`role = 'admin'`, `is_active = true`). Verified via `public.is_admin()`.
- `website_settings`: Key-value JSONB configuration:
  - `site_identity`, `theme_config`
  - `special_gift_content`: `{ "message": "..." }` for Screen 15
  - `screen_music_config`: Per-screen `{ stageId, enabled, volume, storagePath, filename, mimeType }` for all 16 screens
- `assets`: Central registry for `MEMORY_GALLERY_01..05`, `SPECIAL_GIFT_PHOTO`, `FINAL_SPECIAL_PHOTO`, `MOZHI_VOICE_NOTE`, and `LUSU_BACKGROUND_MUSIC`.
- `gallery_photos`: Ordered gallery items linked to `assets.id`.
- `secret_messages`: Messages displayed in Screen 11 (`Secret Message Room`).
- `journey_content`: Optional stage-level JSONB overrides.
- `upload_records`: Audit log of admin uploads (including `SCREEN_MUSIC_<STAGE>` uploads).
- `rate_limits`: Server-side rate limiting state (Edge Function `service_role` only).
