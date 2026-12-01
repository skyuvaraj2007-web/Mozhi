# Deployment Guide (Vercel + Supabase)

## 1. Supabase Production Checklist
- [ ] Migrations `20261201000001_initial_schema.sql`, `20261201000002_storage_setup.sql`, and `20261201000003_special_gift_and_music.sql` applied.
- [ ] `seed.sql` executed.
- [ ] Admin user added to `admin_profiles`.
- [ ] Edge Functions deployed (`validate-birthday-key`, `validate-final-password`, `admin-operations`).
- [ ] Secrets configured (`LUSU_BIRTHDAY_KEY`, `LUSU_FINAL_PASSWORD`, `LUSU_TOKEN_SECRET`).
- [ ] Storage buckets `lusu-assets` (JPG/PNG/WebP up to 10 MB) and `lusu-audio` (MP3/WAV/OGG) remain private (`public = false`) with RLS active.

## 2. Vercel Deployment
1. Push repository to GitHub/GitLab.
2. Import project in Vercel (`Framework Preset: Vite`).
3. Set Environment Variables in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. `vercel.json` is preconfigured with SPA rewrites (`/(.*) -> /index.html`).
5. Deploy and verify `/` (all 16 screens) and `/admin`.
