# Supabase Setup Guide

## 1. Create Supabase Project
1. Create a new project in [Supabase](https://supabase.com).
2. Copy your **Project URL** and **anon public key** into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
   Never place `SUPABASE_SERVICE_ROLE_KEY` in `.env` or any `VITE_` variable.

## 2. Run Database & Storage Migrations
Run the SQL files in order inside the Supabase SQL Editor (or via `supabase db push`):
1. `supabase/migrations/20261201000001_initial_schema.sql`
2. `supabase/migrations/20261201000002_storage_setup.sql`
3. `supabase/seed.sql`

## 3. Create Admin User
1. In Supabase **Authentication -> Users**, invite/create your admin user (e.g. Yuva's email).
2. Copy the user's UUID and insert it into `public.admin_profiles`:
   ```sql
   INSERT INTO public.admin_profiles (id, email, display_name, role, is_active)
   VALUES ('<USER_UUID>', 'your-admin-email@example.com', 'Yuva', 'admin', true);
   ```

## 4. Deploy Edge Functions & Set Secrets
Deploy the three Edge Functions using the Supabase CLI:
```bash
supabase functions deploy validate-birthday-key --no-verify-jwt
supabase functions deploy validate-final-password --no-verify-jwt
supabase functions deploy admin-operations
```

Set the protected secrets:
```bash
supabase secrets set LUSU_BIRTHDAY_KEY="02.12.2007"
supabase secrets set LUSU_FINAL_PASSWORD="Yuva Mozhi Forever"
supabase secrets set LUSU_TOKEN_SECRET="replace-with-a-long-random-secret"
```
