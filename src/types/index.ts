export type StageId =
  | 'welcome'
  | 'birthday-key'
  | 'birthday-reveal'
  | 'little-gift'
  | 'balloon-game'
  | 'memories'
  | 'personal-gift'
  | 'tea-corner'
  | 'nicknames'
  | 'poetry'
  | 'secret-messages'
  | 'birthday-cake'
  | 'final-gift'
  | 'final-password'
  | 'special-photo-gift'
  | 'constellation'
  | 'treasure-hunt'
  | 'make-a-wish'
  | 'final-reveal';

export type AssetSection =
  | 'gallery'
  | 'personal-gift'
  | 'final-gift'
  | 'audio-voice'
  | 'audio-background';

export interface ScreenDefinition {
  id: StageId;
  number: number;
  name: string;
}

export interface ScreenMusicSetting {
  stageId: StageId;
  enabled: boolean;
  volume: number; // 0 to 1
  storagePath: string | null;
  filename: string | null;
  mimeType: string | null;
  signedUrl?: string | null;
}

export type ScreenMusicConfigMap = Record<StageId, ScreenMusicSetting>;

export interface SpecialGiftContent {
  message: string;
}

export interface AssetSlotConfig {
  assetKey: string;
  label: string;
  screenName: string;
  section: AssetSection;
  description: string;
  expectedFilename: string;
  aspectRatio: string;
  bucket: 'lusu-assets' | 'lusu-audio';
  storagePath: string;
  mediaType: 'image' | 'audio';
  placeholderTitle: string;
  placeholderSubtitle: string;
}

export interface AssetRecord {
  id: string;
  asset_key: string;
  section: string;
  filename: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  alt_text: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  signedUrl?: string | null;
}

export interface GalleryPhoto {
  id: string;
  asset_id: string | null;
  caption: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  asset?: AssetRecord | null;
  placeholderTitle?: string;
  placeholderSubtitle?: string;
  placeholderDate?: string;
}

export interface SecretMessage {
  id: string;
  title?: string;
  message: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSetting {
  id: string;
  setting_key: string;
  setting_value: Record<string, unknown>;
  updated_at: string;
}

export interface JourneyContentItem {
  id: string;
  stage_key: string;
  content: Record<string, unknown>;
  is_active: boolean;
  updated_at: string;
}

export interface UploadRecord {
  id: string;
  asset_key: string;
  filename: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  uploaded_by: string | null;
  created_at: string;
}

export interface VisitorWish {
  id: string;
  wish_message: string;
  status: 'new' | 'read';
  created_at: string;
}
