import { z } from 'zod';

export const birthdayKeySchema = z.object({
  key: z
    .string()
    .trim()
    .regex(/^\d{2}\.\d{2}\.\d{4}$/, 'Please enter the date in DD.MM.YYYY format'),
});

export const finalPasswordSchema = z.object({
  password: z
    .string()
    .trim()
    .min(3, 'Please enter the secret words')
    .max(120, 'Input is too long'),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const secretMessageSchema = z.object({
  title: z.string().trim().max(80).optional(),
  message: z
    .string()
    .trim()
    .min(3, 'Message must be at least 3 characters')
    .max(500, 'Message must be 500 characters or fewer'),
  display_order: z.number().int().min(1).max(100),
  is_active: z.boolean(),
});

export const specialGiftMessageSchema = z.object({
  message: z.string().max(2000, 'Message must be 2000 characters or fewer'),
});

export const visitorWishSchema = z.object({
  wishMessage: z
    .string()
    .trim()
    .min(1, 'Please write your birthday wish first.')
    .max(500, 'Your wish must be 500 characters or fewer.'),
});

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_AUDIO_MIME_TYPES = ['audio/mpeg', 'audio/mp3'] as const;

export const ALLOWED_BG_MUSIC_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/vnd.wave',
  'audio/ogg',
  'application/ogg',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_AUDIO_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB (voice note)
export const MAX_BG_MUSIC_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB (per-screen music)

export function validateUploadFile(
  file: File,
  mediaType: 'image' | 'audio' | 'bg-music'
): { valid: true } | { valid: false; error: string } {
  if (mediaType === 'image') {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
      return { valid: false, error: 'Unsupported image format. Please use JPG, JPEG, PNG, or WebP.' };
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return { valid: false, error: 'Image size must be 10 MB or smaller.' };
    }
    return { valid: true };
  }

  if (mediaType === 'bg-music') {
    const ext = file.name.toLowerCase();
    const isAllowedExt = ext.endsWith('.mp3') || ext.endsWith('.wav') || ext.endsWith('.ogg');
    const isAllowedMime = ALLOWED_BG_MUSIC_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_BG_MUSIC_MIME_TYPES)[number]
    );
    if (!isAllowedMime && !isAllowedExt) {
      return {
        valid: false,
        error: 'Unsupported audio format. Please upload an MP3, WAV, or OGG file.',
      };
    }
    if (file.size > MAX_BG_MUSIC_SIZE_BYTES) {
      return { valid: false, error: 'Background music size must be 15 MB or smaller.' };
    }
    return { valid: true };
  }

  const isMp3Name = file.name.toLowerCase().endsWith('.mp3');
  if (
    !ALLOWED_AUDIO_MIME_TYPES.includes(file.type as (typeof ALLOWED_AUDIO_MIME_TYPES)[number]) &&
    !isMp3Name
  ) {
    return { valid: false, error: 'Unsupported audio format. Please upload an MP3 file.' };
  }
  if (file.size > MAX_AUDIO_SIZE_BYTES) {
    return { valid: false, error: 'Audio size must be 25 MB or smaller.' };
  }
  return { valid: true };
}
