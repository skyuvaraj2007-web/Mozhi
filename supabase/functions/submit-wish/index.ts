import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const MAX_WISHES_PER_WINDOW = 5;
const WINDOW_MINUTES = 10;
const MAX_WISH_LENGTH = 500;

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  try {
    const body = await req.json().catch(() => ({}));
    const rawWish = typeof body?.wishMessage === 'string' ? body.wishMessage.trim() : '';

    if (!rawWish) {
      return jsonResponse({ ok: false, error: 'Please write your birthday wish first.' }, 400);
    }

    if (rawWish.length > MAX_WISH_LENGTH) {
      return jsonResponse(
        { ok: false, error: `Your wish must be ${MAX_WISH_LENGTH} characters or fewer.` },
        400
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ ok: false, error: 'Wish service is not configured.' }, 500);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);

    // Rate limit per IP using existing rate_limits table
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const rateKey = `wish:${ip}`;
    const { data: rl } = await admin
      .from('rate_limits')
      .select('*')
      .eq('key', rateKey)
      .maybeSingle();

    const now = new Date();
    if (rl?.blocked_until && new Date(rl.blocked_until) > now) {
      return jsonResponse(
        {
          ok: false,
          rateLimited: true,
          error: 'You have sent several wishes already. Please wait a few minutes before sending another.',
        },
        429
      );
    }

    const windowExpired =
      !rl || now.getTime() - new Date(rl.window_start).getTime() > WINDOW_MINUTES * 60 * 1000;
    const nextAttempts = windowExpired ? 1 : (rl.attempts ?? 0) + 1;
    const blockedUntil =
      nextAttempts > MAX_WISHES_PER_WINDOW
        ? new Date(now.getTime() + WINDOW_MINUTES * 60 * 1000).toISOString()
        : null;

    await admin.from('rate_limits').upsert({
      key: rateKey,
      attempts: nextAttempts,
      window_start: windowExpired ? now.toISOString() : rl.window_start,
      blocked_until: blockedUntil,
    });

    if (blockedUntil) {
      return jsonResponse(
        {
          ok: false,
          rateLimited: true,
          error: 'You have sent several wishes already. Please wait a few minutes before sending another.',
        },
        429
      );
    }

    const { data, error } = await admin
      .from('visitor_wishes')
      .insert({
        wish_message: rawWish,
        status: 'new',
      })
      .select('id')
      .single();

    if (error || !data) {
      return jsonResponse({ ok: false, error: 'Could not save your wish right now.' }, 500);
    }

    return jsonResponse({ ok: true, id: data.id }, 200);
  } catch {
    return jsonResponse({ ok: false, error: 'Could not process your wish right now.' }, 400);
  }
});
