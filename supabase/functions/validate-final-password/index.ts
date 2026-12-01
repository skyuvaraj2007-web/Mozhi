import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MAX_ATTEMPTS = 8;
const WINDOW_MINUTES = 10;

function normalizePhrase(input: string): string {
  return input.trim().replace(/\s+/g, ' ').toLowerCase();
}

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
    const { password } = await req.json();
    const submitted = typeof password === 'string' ? normalizePhrase(password) : '';

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const expectedPhrase = normalizePhrase(
      Deno.env.get('LUSU_FINAL_PASSWORD') ?? 'Yuva Mozhi Forever'
    );
    const tokenSecret = Deno.env.get('LUSU_TOKEN_SECRET') ?? serviceRoleKey;

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const rateKey = `final:${ip}`;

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
            message: 'Too many tries! Take a breath and try again soon, Mozhi.',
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

    if (submitted === expectedPhrase) {
      const stageToken = await signStageToken('special-photo-gift', tokenSecret);
      return new Response(
        JSON.stringify({ valid: true, stageToken }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ valid: false, message: 'Hehe! Think again, Mozhi!' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ valid: false, message: 'Hehe! Think again, Mozhi!' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
