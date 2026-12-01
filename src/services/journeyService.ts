import { DEFAULT_SECRET_MESSAGES } from '../config/assets';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { SecretMessage } from '../types';

export interface SecretValidationResult {
  valid: boolean;
  stageToken?: string;
  message?: string;
  rateLimited?: boolean;
}

export async function validateBirthdayKey(key: string): Promise<SecretValidationResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      valid: false,
      message:
        'Supabase is not configured yet. Connect your Supabase project and deploy the validate-birthday-key Edge Function.',
    };
  }

  const { data, error } = await supabase.functions.invoke<SecretValidationResult>(
    'validate-birthday-key',
    {
      body: { key: key.trim() },
    }
  );

  if (error) {
    return {
      valid: false,
      message: 'Oops! Think again, LUSU!',
    };
  }

  return data ?? { valid: false, message: 'Oops! Think again, LUSU!' };
}

export async function validateFinalPassword(
  password: string,
  stageToken?: string | null
): Promise<SecretValidationResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      valid: false,
      message:
        'Supabase is not configured yet. Connect your Supabase project and deploy the validate-final-password Edge Function.',
    };
  }

  const { data, error } = await supabase.functions.invoke<SecretValidationResult>(
    'validate-final-password',
    {
      body: { password: password.trim(), stageToken },
    }
  );

  if (error) {
    return {
      valid: false,
      message: 'Hehe! Think again, Mozhi!',
    };
  }

  return data ?? { valid: false, message: 'Hehe! Think again, Mozhi!' };
}

export async function fetchSecretMessages(): Promise<SecretMessage[]> {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_SECRET_MESSAGES;
  }

  const { data, error } = await supabase
    .from('secret_messages')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_SECRET_MESSAGES;
  }

  return data as SecretMessage[];
}

export interface SubmitWishResult {
  ok: boolean;
  id?: string;
  error?: string;
  rateLimited?: boolean;
}

export async function submitVisitorWish(wishMessage: string): Promise<SubmitWishResult> {
  const trimmed = wishMessage.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please write your birthday wish first.' };
  }
  if (trimmed.length > 500) {
    return { ok: false, error: 'Your wish must be 500 characters or fewer.' };
  }

  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Could not reach the stars right now. Please try again in a moment.',
    };
  }

  const { data, error } = await supabase.functions.invoke<SubmitWishResult>('submit-wish', {
    body: { wishMessage: trimmed },
  });

  if (error) {
    const errObj = error as { message?: string; context?: unknown };
    const ctx = errObj.context;
    if (ctx && typeof (ctx as Response).clone === 'function') {
      try {
        const json = (await (ctx as Response).clone().json()) as {
          error?: string;
          rateLimited?: boolean;
        };
        if (json?.error) {
          return {
            ok: false,
            rateLimited: json.rateLimited,
            error: json.error,
          };
        }
      } catch {
        // Fall through to generic message
      }
    }
    return {
      ok: false,
      error: 'Could not save your wish right now. Please try again in a moment.',
    };
  }

  if (!data?.ok) {
    return {
      ok: false,
      rateLimited: data?.rateLimited,
      error: data?.error ?? 'Could not save your wish right now. Please try again in a moment.',
    };
  }

  return { ok: true, id: data.id };
}
