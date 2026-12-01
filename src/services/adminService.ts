import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { validateUploadFile } from '../lib/validations';
import { getSignedMediaUrl } from './assetService';
import type {
  AssetSlotConfig,
  GalleryPhoto,
  ScreenMusicConfigMap,
  SecretMessage,
  StageId,
  UploadRecord,
  VisitorWish,
} from '../types';

export async function verifyAdminSession(): Promise<{
  isAdmin: boolean;
  email: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { isAdmin: false, email: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { isAdmin: false, email: null };
  }

  const { data: profile, error } = await supabase
    .from('admin_profiles')
    .select('id, role, is_active')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !profile || profile.role !== 'admin') {
    return { isAdmin: false, email: null };
  }

  return { isAdmin: true, email: user.email ?? null };
}

export async function signInAdmin(email: string, password: string) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  const check = await verifyAdminSession();
  if (!check.isAdmin) {
    await supabase.auth.signOut();
    throw new Error('Unauthorized: This account does not have admin privileges.');
  }

  return data.user;
}

export async function signOutAdmin() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function uploadAssetToSlot(
  slot: AssetSlotConfig,
  file: File,
  altText?: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const validation = validateUploadFile(file, slot.mediaType);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const { error: uploadError } = await supabase.storage
    .from(slot.bucket)
    .upload(slot.storagePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  const { data: assetRow, error: upsertError } = await supabase
    .from('assets')
    .upsert(
      {
        asset_key: slot.assetKey,
        section: slot.section,
        filename: slot.expectedFilename,
        storage_path: slot.storagePath,
        mime_type: file.type || (slot.mediaType === 'audio' ? 'audio/mpeg' : 'image/jpeg'),
        file_size: file.size,
        alt_text: altText || slot.placeholderTitle,
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'asset_key' }
    )
    .select('id')
    .single();

  if (upsertError) {
    throw new Error(`Database update failed: ${upsertError.message}`);
  }

  if (slot.section === 'gallery' && assetRow?.id) {
    const orderNum = Number.parseInt(slot.assetKey.replace(/\D/g, ''), 10) || 1;
    await supabase.from('gallery_photos').upsert(
      {
        asset_id: assetRow.id,
        caption: altText || slot.placeholderTitle,
        display_order: orderNum,
        is_active: true,
      },
      { onConflict: 'asset_id' }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  await supabase.from('upload_records').insert({
    asset_key: slot.assetKey,
    filename: file.name,
    storage_path: slot.storagePath,
    mime_type: file.type || 'application/octet-stream',
    file_size: file.size,
    uploaded_by: user?.id ?? null,
  });
}

export async function removeAssetFromSlot(slot: AssetSlotConfig): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  await supabase.storage.from(slot.bucket).remove([slot.storagePath]);
  await supabase
    .from('assets')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('asset_key', slot.assetKey);
}

export async function saveSpecialGiftMessage(message: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.from('website_settings').upsert(
    {
      setting_key: 'special_gift_content',
      setting_value: { message },
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'setting_key' }
  );
  if (error) throw new Error(error.message);
}

async function extractFunctionErrorMessage(error: unknown, fallback: string): Promise<string> {
  if (!error || typeof error !== 'object') return fallback;
  const errObj = error as { message?: string; context?: unknown };
  const ctx = errObj.context;

  if (ctx && typeof (ctx as Response).clone === 'function') {
    try {
      const cloned = (ctx as Response).clone();
      const json = (await cloned.json()) as { error?: string; message?: string };
      if (json?.error) return json.error;
      if (json?.message) return json.message;
    } catch {
      try {
        const text = await (ctx as Response).text();
        if (text.trim()) return text.trim();
      } catch {
        // Ignore parse failure
      }
    }
  }

  return errObj.message || fallback;
}

export async function uploadScreenMusicTrack(
  stageId: StageId,
  file: File
): Promise<{ storagePath: string; filename: string; mimeType: string; fileSize?: number }> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const validation = validateUploadFile(file, 'bg-music');
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error('Admin session expired. Please sign in again.');
  }

  const formData = new FormData();
  formData.append('action', 'upload-screen-music');
  formData.append('stageId', stageId);
  formData.append('file', file);

  const { data, error } = await supabase.functions.invoke<{
    storagePath?: string;
    filename?: string;
    mimeType?: string;
    fileSize?: number;
    error?: string;
  }>('admin-operations', {
    body: formData,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (error) {
    const detailed = await extractFunctionErrorMessage(error, 'Edge Function returned an error');
    throw new Error(`Audio upload failed: ${detailed}`);
  }
  if (!data?.storagePath || !data?.filename || !data?.mimeType) {
    throw new Error(data?.error || 'Audio upload failed on server.');
  }

  return {
    storagePath: data.storagePath,
    filename: data.filename,
    mimeType: data.mimeType,
    fileSize: data.fileSize,
  };
}

export async function removeScreenMusicTrack(
  stageId: StageId,
  storagePath: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error('Admin session expired. Please sign in again.');
  }

  const { data, error } = await supabase.functions.invoke<{ ok?: boolean; error?: string }>(
    'admin-operations',
    {
      body: {
        action: 'remove-screen-music',
        stageId,
        storagePath,
      },
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    }
  );

  if (error) {
    const detailed = await extractFunctionErrorMessage(error, 'Edge Function returned an error');
    throw new Error(`Audio removal failed: ${detailed}`);
  }
  if (!data?.ok) {
    throw new Error(data?.error || 'Audio removal failed on server.');
  }
}

export async function saveScreenMusicConfig(config: ScreenMusicConfigMap): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  // Strip transient signedUrl before persisting
  const serializable: Record<string, unknown> = {};
  for (const [stageId, entry] of Object.entries(config)) {
    serializable[stageId] = {
      stageId: entry.stageId,
      enabled: entry.enabled,
      volume: entry.volume,
      storagePath: entry.storagePath,
      filename: entry.filename,
      mimeType: entry.mimeType,
    };
  }

  const { error } = await supabase.from('website_settings').upsert(
    {
      setting_key: 'screen_music_config',
      setting_value: serializable,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'setting_key' }
  );
  if (error) throw new Error(error.message);
}

export async function fetchAllSecretMessagesAdmin(): Promise<SecretMessage[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('secret_messages')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as SecretMessage[];
}

export async function upsertSecretMessage(
  msg: Partial<SecretMessage> & { message: string; display_order: number; is_active: boolean }
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.from('secret_messages').upsert({
    ...msg,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

export async function deleteSecretMessage(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.from('secret_messages').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchUploadHistory(): Promise<UploadRecord[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('upload_records')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) return [];
  return (data ?? []) as UploadRecord[];
}

export async function fetchAllGalleryPhotosAdmin(): Promise<GalleryPhoto[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('gallery_photos')
    .select('*, asset:assets(*)')
    .order('display_order', { ascending: true });

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as GalleryPhoto[];
  return Promise.all(
    rows.map(async (photo) => {
      const signedUrl = photo.asset?.storage_path
        ? await getSignedMediaUrl('lusu-assets', photo.asset.storage_path)
        : null;
      return {
        ...photo,
        asset: photo.asset ? { ...photo.asset, signedUrl } : null,
      };
    })
  );
}

export async function uploadDynamicGalleryPhoto(
  file: File,
  caption: string,
  displayOrder: number,
  onProgress?: (pct: number) => void
): Promise<GalleryPhoto> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const validation = validateUploadFile(file, 'image');
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  onProgress?.(15);

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const uniqueId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const storagePath = `gallery/${Date.now()}-${uniqueId}.${ext}`;
  const assetKey = `MEMORY_GALLERY_${uniqueId.replace(/-/g, '').slice(0, 12).toUpperCase()}`;

  const { error: uploadError } = await supabase.storage
    .from('lusu-assets')
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  onProgress?.(60);

  const cleanCaption = caption.trim() || null;
  const { data: assetRow, error: assetErr } = await supabase
    .from('assets')
    .insert({
      asset_key: assetKey,
      section: 'gallery',
      filename: file.name,
      storage_path: storagePath,
      mime_type: file.type || 'image/jpeg',
      file_size: file.size,
      alt_text: cleanCaption || 'LUSU Memory Photo',
      is_active: true,
    })
    .select('*')
    .single();

  if (assetErr || !assetRow) {
    await supabase.storage.from('lusu-assets').remove([storagePath]);
    throw new Error(`Asset registration failed: ${assetErr?.message || 'Unknown error'}`);
  }

  onProgress?.(85);

  const { data: photoRow, error: photoErr } = await supabase
    .from('gallery_photos')
    .insert({
      asset_id: assetRow.id,
      caption: cleanCaption,
      display_order: displayOrder,
      is_active: true,
    })
    .select('*, asset:assets(*)')
    .single();

  if (photoErr || !photoRow) {
    await supabase.from('assets').delete().eq('id', assetRow.id);
    await supabase.storage.from('lusu-assets').remove([storagePath]);
    throw new Error(`Gallery entry failed: ${photoErr?.message || 'Unknown error'}`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  await supabase.from('upload_records').insert({
    asset_key: assetKey,
    filename: file.name,
    storage_path: storagePath,
    mime_type: file.type || 'image/jpeg',
    file_size: file.size,
    uploaded_by: user?.id ?? null,
  });

  onProgress?.(100);

  const signedUrl = await getSignedMediaUrl('lusu-assets', storagePath);
  const typedPhoto = photoRow as GalleryPhoto;
  return {
    ...typedPhoto,
    asset: typedPhoto.asset ? { ...typedPhoto.asset, signedUrl } : null,
  };
}

export async function updateGalleryPhoto(
  id: string,
  updates: { caption?: string | null; is_active?: boolean; display_order?: number }
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.from('gallery_photos').update(updates).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function reorderGalleryPhotos(orderedIds: string[]): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  await Promise.all(
    orderedIds.map(async (id, idx) => {
      const { error } = await supabase!
        .from('gallery_photos')
        .update({ display_order: idx + 1 })
        .eq('id', id);
      if (error) throw new Error(error.message);
    })
  );
}

export async function deleteGalleryPhoto(photo: GalleryPhoto): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  if (photo.asset?.storage_path) {
    await supabase.storage.from('lusu-assets').remove([photo.asset.storage_path]);
  }

  const { error } = await supabase.from('gallery_photos').delete().eq('id', photo.id);
  if (error) throw new Error(error.message);

  if (photo.asset_id) {
    await supabase.from('assets').delete().eq('id', photo.asset_id);
  }
}

export async function fetchVisitorWishesAdmin(): Promise<VisitorWish[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('visitor_wishes')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as VisitorWish[];
}

export async function markVisitorWishRead(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase
    .from('visitor_wishes')
    .update({ status: 'read' })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteVisitorWish(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.from('visitor_wishes').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
