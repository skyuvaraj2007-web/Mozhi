import {
  ASSET_SLOTS,
  createDefaultScreenMusicConfig,
  DEFAULT_GALLERY_PLACEHOLDERS,
  SCREENS,
} from '../config/assets';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  AssetRecord,
  AssetSlotConfig,
  GalleryPhoto,
  ScreenMusicConfigMap,
  ScreenMusicSetting,
} from '../types';

export interface ResolvedAsset {
  slot: AssetSlotConfig;
  record: AssetRecord | null;
  url: string | null;
  isUploaded: boolean;
}

export async function getSignedMediaUrl(
  bucket: 'lusu-assets' | 'lusu-audio',
  storagePath: string
): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(storagePath, 3600);

  if (error || !data?.signedUrl) {
    return null;
  }
  return data.signedUrl;
}

export async function fetchResolvedAssets(): Promise<Record<string, ResolvedAsset>> {
  const result: Record<string, ResolvedAsset> = {};

  for (const slot of ASSET_SLOTS) {
    result[slot.assetKey] = {
      slot,
      record: null,
      url: null,
      isUploaded: false,
    };
  }

  if (!isSupabaseConfigured || !supabase) {
    return result;
  }

  const { data, error } = await supabase
    .from('assets')
    .select('*')
    .eq('is_active', true);

  if (error || !data) {
    return result;
  }

  const records = data as AssetRecord[];
  await Promise.all(
    records.map(async (record) => {
      const slot = ASSET_SLOTS.find((s) => s.assetKey === record.asset_key);
      if (!slot) return;
      const url = await getSignedMediaUrl(slot.bucket, record.storage_path);
      result[slot.assetKey] = {
        slot,
        record: { ...record, signedUrl: url },
        url,
        isUploaded: Boolean(url),
      };
    })
  );

  return result;
}

export async function fetchGalleryPhotos(): Promise<GalleryPhoto[]> {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_GALLERY_PLACEHOLDERS;
  }

  const { data, error } = await supabase
    .from('gallery_photos')
    .select('*, asset:assets(*)')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_GALLERY_PLACEHOLDERS;
  }

  const photos = data as GalleryPhoto[];
  const resolved = await Promise.all(
    photos.map(async (photo, idx) => {
      let signedUrl: string | null = null;
      if (photo.asset?.storage_path) {
        signedUrl = await getSignedMediaUrl('lusu-assets', photo.asset.storage_path);
      }
      const fallback = DEFAULT_GALLERY_PLACEHOLDERS[idx];
      return {
        ...photo,
        asset: photo.asset ? { ...photo.asset, signedUrl } : null,
        placeholderTitle: fallback?.placeholderTitle ?? `Memory 0${idx + 1}`,
        placeholderSubtitle:
          fallback?.placeholderSubtitle ?? 'A special moment in our little universe',
        placeholderDate: fallback?.placeholderDate ?? `Memory 0${idx + 1}`,
      };
    })
  );

  return resolved;
}

export async function fetchSpecialGiftMessage(): Promise<string> {
  if (!isSupabaseConfigured || !supabase) return '';

  const { data, error } = await supabase
    .from('website_settings')
    .select('setting_value')
    .eq('setting_key', 'special_gift_content')
    .maybeSingle();

  if (error || !data?.setting_value) return '';
  const val = data.setting_value as { message?: unknown };
  return typeof val.message === 'string' ? val.message : '';
}

export async function fetchScreenMusicConfig(options?: {
  includeDisabledUrls?: boolean;
}): Promise<ScreenMusicConfigMap> {
  const includeDisabledUrls = options?.includeDisabledUrls ?? false;
  const defaults = createDefaultScreenMusicConfig();
  if (!isSupabaseConfigured || !supabase) {
    return defaults;
  }

  const { data, error } = await supabase
    .from('website_settings')
    .select('setting_value')
    .eq('setting_key', 'screen_music_config')
    .maybeSingle();

  if (error || !data?.setting_value) {
    return defaults;
  }

  const stored = data.setting_value as Partial<Record<string, Partial<ScreenMusicSetting>>>;
  await Promise.all(
    SCREENS.map(async (screen) => {
      const entry = stored[screen.id];
      if (!entry) return;
      const enabled = Boolean(entry.enabled);
      const storagePath = typeof entry.storagePath === 'string' ? entry.storagePath : null;
      const shouldSign = Boolean(storagePath) && (enabled || includeDisabledUrls);
      const signedUrl = shouldSign
        ? await getSignedMediaUrl('lusu-audio', storagePath!)
        : null;

      defaults[screen.id] = {
        stageId: screen.id,
        enabled,
        volume: typeof entry.volume === 'number' ? Math.min(1, Math.max(0, entry.volume)) : 0.45,
        storagePath,
        filename: typeof entry.filename === 'string' ? entry.filename : null,
        mimeType: typeof entry.mimeType === 'string' ? entry.mimeType : null,
        signedUrl,
      };
    })
  );

  return defaults;
}
