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
