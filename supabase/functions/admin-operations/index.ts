import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const BASE_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const AUTHORIZED_SCREEN_IDS = new Set([
  'welcome',
  'birthday-key',
  'birthday-reveal',
  'little-gift',
  'balloon-game',
  'memories',
  'personal-gift',
  'tea-corner',
  'nicknames',
  'poetry',
  'secret-messages',
  'birthday-cake',
  'final-gift',
  'final-password',
  'special-photo-gift',
  'constellation',
  'treasure-hunt',
  'make-a-wish',
  'final-reveal',
]);

const MAX_BG_MUSIC_BYTES = 15 * 1024 * 1024; // 15 MB strict server limit

const ALLOWED_EXT_TO_MIME: Record<string, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
};

const ALLOWED_MIME_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/vnd.wave',
  'audio/ogg',
  'application/ogg',
]);

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
  ]);
  const envOrigins = Deno.env.get('LUSU_ALLOWED_ORIGINS') ?? '';
  for (const raw of envOrigins.split(',')) {
    const trimmed = raw.trim().replace(/\/+$/, '');
    if (trimmed) {
      origins.add(trimmed);
    }
  }
  return origins;
}

function isOriginAllowed(origin: string | null, allowedOrigins: Set<string>): boolean {
  if (!origin) return false;
  const normalized = origin.replace(/\/+$/, '');
  if (allowedOrigins.has(normalized)) return true;
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)) return true;
  return false;
}

function buildCorsHeaders(origin: string | null, isApprovedOrigin: boolean): Record<string, string> {
  if (origin && isApprovedOrigin) {
    return {
      ...BASE_CORS_HEADERS,
      'Access-Control-Allow-Origin': origin,
      Vary: 'Origin',
    };
  }
  return { ...BASE_CORS_HEADERS };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin');
  const allowedOrigins = getAllowedOrigins();
  const isApprovedOrigin = isOriginAllowed(origin, allowedOrigins);
  const corsHeaders = buildCorsHeaders(origin, isApprovedOrigin);

  // Reject unapproved browser origins
  if (origin !== null && !isApprovedOrigin) {
    return jsonResponse({ error: 'Origin not allowed' }, 403, corsHeaders);
  }

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Unauthorized' }, 401, corsHeaders);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return jsonResponse({ error: 'Unauthorized' }, 401, corsHeaders);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: profile } = await adminClient
      .from('admin_profiles')
      .select('id, role, is_active')
      .eq('id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (!profile || profile.role !== 'admin') {
      return jsonResponse({ error: 'Forbidden' }, 403, corsHeaders);
    }

    const contentType = req.headers.get('content-type') ?? '';

    // Handle multipart/form-data for screen background music upload
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const action = formData.get('action');
      const stageId = formData.get('stageId');
      const file = formData.get('file');

      if (action !== 'upload-screen-music') {
        return jsonResponse({ error: 'Unknown multipart action' }, 400, corsHeaders);
      }

      if (typeof stageId !== 'string' || !AUTHORIZED_SCREEN_IDS.has(stageId)) {
        return jsonResponse({ error: 'Invalid or unauthorized screen ID' }, 400, corsHeaders);
      }

      if (!(file instanceof File)) {
        return jsonResponse({ error: 'Missing audio file' }, 400, corsHeaders);
      }

      if (file.size <= 0 || file.size > MAX_BG_MUSIC_BYTES) {
        return jsonResponse(
          { error: 'Background music file size must be between 1 byte and 15 MB' },
          400,
          corsHeaders
        );
      }

      const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
      const fallbackMime = ALLOWED_EXT_TO_MIME[ext];
      const normalizedMime = file.type.toLowerCase();

      if (!fallbackMime || (normalizedMime && !ALLOWED_MIME_TYPES.has(normalizedMime))) {
        return jsonResponse(
          { error: 'Unsupported audio format. Only MP3, WAV, and OGG are allowed.' },
          400,
          corsHeaders
        );
      }

      // Always use canonical MIME type accepted by lusu-audio bucket
      const finalMime = fallbackMime;
      const storagePath = `screens/${stageId}.${ext}`;
      const bytes = new Uint8Array(await file.arrayBuffer());

      // Fix 4: Verify actual decoded byteLength <= 15 MB before uploading
      if (bytes.byteLength <= 0 || bytes.byteLength > MAX_BG_MUSIC_BYTES) {
        return jsonResponse(
          { error: 'Background music payload exceeds 15 MB limit' },
          400,
          corsHeaders
        );
      }

      const { error: uploadError } = await adminClient.storage
        .from('lusu-audio')
        .upload(storagePath, bytes, {
          cacheControl: '3600',
          upsert: true,
          contentType: finalMime,
        });

      if (uploadError) {
        return jsonResponse(
          { error: `Storage upload failed: ${uploadError.message}` },
          500,
          corsHeaders
        );
      }

      await adminClient.from('upload_records').insert({
        asset_key: `SCREEN_MUSIC_${stageId.toUpperCase()}`,
        filename: file.name,
        storage_path: storagePath,
        mime_type: finalMime,
        file_size: bytes.byteLength,
        uploaded_by: user.id,
      });

      return jsonResponse(
        {
          storagePath,
          filename: file.name,
          mimeType: finalMime,
          fileSize: bytes.byteLength,
        },
        200,
        corsHeaders
      );
    }

    // Handle JSON actions
    const body = await req.json();
    if (body?.action === 'health') {
      return jsonResponse({ ok: true, adminId: user.id }, 200, corsHeaders);
    }

    if (body?.action === 'remove-screen-music') {
      const stageId = body.stageId;
      const storagePath = body.storagePath;

      if (typeof stageId !== 'string' || !AUTHORIZED_SCREEN_IDS.has(stageId)) {
        return jsonResponse({ error: 'Invalid or unauthorized screen ID' }, 400, corsHeaders);
      }

      // Fix 1: Exact path matching — screens/<stageId>.<mp3|wav|ogg>
      const exactPathPattern = new RegExp(`^screens/${stageId}\\.(mp3|wav|ogg)$`);
      if (typeof storagePath !== 'string' || !exactPathPattern.test(storagePath)) {
        return jsonResponse({ error: 'Invalid screen music storage path' }, 400, corsHeaders);
      }

      const { error: removeError } = await adminClient.storage
        .from('lusu-audio')
        .remove([storagePath]);

      if (removeError) {
        return jsonResponse(
          { error: `Storage removal failed: ${removeError.message}` },
          500,
          corsHeaders
        );
      }

      return jsonResponse({ ok: true, removedPath: storagePath }, 200, corsHeaders);
    }

    return jsonResponse({ error: 'Unknown action' }, 400, corsHeaders);
  } catch {
    return jsonResponse({ error: 'Internal Server Error' }, 500, corsHeaders);
  }
});
