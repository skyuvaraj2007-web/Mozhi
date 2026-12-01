import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MAX_ATTEMPTS = 8;
const WINDOW_MINUTES = 10;

async function signStageToken(stage: string, secret: string): Promise<string> {
  const payload = `${stage}:${Date.now()}`;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${btoa(payload)}.${hex}`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { key } = await req.json();
    const submitted = typeof key === 'string' ? key.trim() : '';

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const expectedBirthdayKey = Deno.env.get('LUSU_BIRTHDAY_KEY') ?? '02.12.2007';
    const tokenSecret = Deno.env.get('LUSU_TOKEN_SECRET') ?? serviceRoleKey;

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const rateKey = `birthday:${ip}`;

    if (supabaseUrl && serviceRoleKey) {
      const admin = createClient(supabaseUrl, serviceRoleKey);
      const { data: rl } = await admin
        .from('rate_limits')
        .select('*')
        .eq('key', rateKey)
        .maybeSingle();

      const now = new Date();
      if (rl?.blocked_until && new Date(rl.blocked_until) > now) {
        return new Response(
          JSON.stringify({
            valid: false,
            rateLimited: true,
            message: 'Too many tries! Wait a little moment, LUSU.',
          }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const windowExpired =
        !rl || now.getTime() - new Date(rl.window_start).getTime() > WINDOW_MINUTES * 60 * 1000;
      const nextAttempts = windowExpired ? 1 : (rl.attempts ?? 0) + 1;
      const blockedUntil =
        nextAttempts > MAX_ATTEMPTS
          ? new Date(now.getTime() + WINDOW_MINUTES * 60 * 1000).toISOString()
          : null;

      await admin.from('rate_limits').upsert({
        key: rateKey,
        attempts: nextAttempts,
        window_start: windowExpired ? now.toISOString() : rl.window_start,
        blocked_until: blockedUntil,
      });
    }

    if (submitted === expectedBirthdayKey) {
      const stageToken = await signStageToken('birthday-reveal', tokenSecret);
      return new Response(
        JSON.stringify({ valid: true, stageToken }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ valid: false, message: 'Oops! Think again, LUSU!' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ valid: false, message: 'Oops! Think again, LUSU!' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
