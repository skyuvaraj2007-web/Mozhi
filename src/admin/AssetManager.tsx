import React, { useRef, useState } from 'react';
import { CheckCircle2, ImageIcon, Loader2, Music, Trash2, Upload } from 'lucide-react';
import { ASSET_SLOTS } from '../config/assets';
import { removeAssetFromSlot, uploadAssetToSlot } from '../services/adminService';
import type { ResolvedAsset } from '../services/assetService';
import type { AssetSlotConfig } from '../types';

interface AssetManagerProps {
  assets: Record<string, ResolvedAsset>;
  onRefresh: () => Promise<void>;
  filterSection?: 'all' | 'gallery' | 'personal-gift' | 'audio';
}

export const AssetManager: React.FC<AssetManagerProps> = ({
  assets,
  onRefresh,
  filterSection = 'all',
}) => {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const visibleSlots = ASSET_SLOTS.filter((slot) => {
    if (filterSection === 'all') return true;
    if (filterSection === 'audio') return slot.mediaType === 'audio';
    return slot.section === filterSection;
  });

  const handleFileChange = async (slot: AssetSlotConfig, file: File | undefined) => {
    if (!file) return;
    setBusyKey(slot.assetKey);
    setStatusMsg(null);
    try {
      await uploadAssetToSlot(slot, file);
      await onRefresh();
      setStatusMsg({ type: 'ok', text: `Uploaded ${slot.expectedFilename} successfully.` });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Upload failed.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemove = async (slot: AssetSlotConfig) => {
    setBusyKey(slot.assetKey);
    setStatusMsg(null);
    try {
      await removeAssetFromSlot(slot);
      await onRefresh();
      setStatusMsg({ type: 'ok', text: `Removed ${slot.expectedFilename} and restored placeholder.` });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Remove failed.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm border ${
            statusMsg.type === 'ok'
              ? 'bg-[#101333] border-[#80CFFF]/40 text-[#80CFFF]'
              : 'bg-[#101333] border-[#B9A0FF]/40 text-[#F4F2FF]'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {visibleSlots.map((slot) => {
          const resolved = assets[slot.assetKey];
          const isUploaded = Boolean(resolved?.isUploaded);
          const isBusy = busyKey === slot.assetKey;

          return (
            <div
              key={slot.assetKey}
              className="cosmic-card rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#101333] text-[#80CFFF] border border-[#80CFFF]/25">
                      {slot.assetKey}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                        isUploaded
                          ? 'bg-[#80CFFF]/15 text-[#80CFFF]'
                          : 'bg-[#8061D9]/20 text-[#B9A0FF]'
                      }`}
                    >
                      {isUploaded && <CheckCircle2 className="w-3 h-3" />}
                      {isUploaded ? 'Uploaded' : 'Placeholder'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg text-[#F4F2FF]">{slot.label}</h3>
                  <p className="text-xs text-[#80CFFF]/85 mt-0.5">{slot.screenName}</p>
                </div>

                <div className="w-16 h-16 rounded-xl bg-[#080E2A] border border-[#B9A0FF]/20 overflow-hidden flex items-center justify-center shrink-0">
                  {slot.mediaType === 'image' && resolved?.url ? (
                    <img
                      src={resolved.url}
                      alt={slot.label}
                      className="w-full h-full object-cover"
                    />
                  ) : slot.mediaType === 'audio' ? (
                    <Music className="w-6 h-6 text-[#80CFFF]" />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-[#B9A0FF]/60" />
                  )}
                </div>
              </div>

              <div className="text-xs text-[#B9B5D0] space-y-1 bg-[#080E2A]/60 rounded-xl p-3 border border-[#B9A0FF]/10">
                <p>{slot.description}</p>
                <p>
                  <span className="text-[#80CFFF]">Target Path:</span>{' '}
                  <code>
                    {slot.bucket}/{slot.storagePath}
                  </code>
                </p>
                <p>
                  <span className="text-[#80CFFF]">Ratio / Format:</span> {slot.aspectRatio} (
                  {slot.mediaType === 'image' ? 'JPG, PNG, WebP' : 'MP3'})
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  ref={(el) => {
                    fileInputRefs.current[slot.assetKey] = el;
                  }}
                  type="file"
                  accept={slot.mediaType === 'image' ? 'image/jpeg,image/png,image/webp' : 'audio/mpeg,.mp3'}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handleFileChange(slot, file);
                    e.target.value = '';
                  }}
                />

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => fileInputRefs.current[slot.assetKey]?.click()}
                  className="cosmic-button flex-1 py-2.5 px-4 rounded-full text-xs font-semibold text-[#F4F2FF] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isBusy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4 text-[#80CFFF]" />
                  )}
                  <span>{isUploaded ? 'Replace File' : 'Upload File'}</span>
                </button>

                {isUploaded && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleRemove(slot)}
                    aria-label={`Remove ${slot.label}`}
                    className="p-2.5 rounded-full bg-[#101333] border border-[#B9A0FF]/25 text-[#B9B5D0] hover:text-[#80CFFF] cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
