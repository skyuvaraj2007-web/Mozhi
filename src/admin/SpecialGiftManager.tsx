import React, { useEffect, useRef, useState } from 'react';
import { Eye, ImageIcon, Loader2, Save, Trash2, Upload, X } from 'lucide-react';
import { ASSET_SLOTS } from '../config/assets';
import { specialGiftMessageSchema, validateUploadFile } from '../lib/validations';
import { SpecialPhotoGiftPage } from '../pages/SpecialPhotoGiftPage';
import {
  removeAssetFromSlot,
  saveSpecialGiftMessage,
  uploadAssetToSlot,
} from '../services/adminService';
import { fetchSpecialGiftMessage, type ResolvedAsset } from '../services/assetService';

interface SpecialGiftManagerProps {
  assets: Record<string, ResolvedAsset>;
  onRefresh: () => Promise<void>;
}

export const SpecialGiftManager: React.FC<SpecialGiftManagerProps> = ({
  assets,
  onRefresh,
}) => {
  const slot = ASSET_SLOTS.find((s) => s.assetKey === 'FINAL_SPECIAL_PHOTO')!;
  const resolved = assets.FINAL_SPECIAL_PHOTO;

  const [message, setMessage] = useState('');
  const [loadingMsg, setLoadingMsg] = useState(true);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchSpecialGiftMessage()
      .then((msg) => {
        if (mounted) setMessage(msg);
      })
      .catch(() => {
        // Keep empty
      })
      .finally(() => {
        if (mounted) setLoadingMsg(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    };
  }, [pendingPreviewUrl]);

  const handleSelectFile = (file: File | undefined) => {
    if (!file) return;
    const check = validateUploadFile(file, 'image');
    if (!check.valid) {
      setStatus({ type: 'err', text: check.error });
      return;
    }
    if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    setPendingFile(file);
    setPendingPreviewUrl(URL.createObjectURL(file));
    setStatus(null);
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const parsed = specialGiftMessageSchema.safeParse({ message });
    if (!parsed.success) {
      setStatus({
        type: 'err',
        text: parsed.error.issues[0]?.message ?? 'Invalid message.',
      });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      if (pendingFile) {
        await uploadAssetToSlot(slot, pendingFile, 'Final Special Photo Gift for Mozhi');
        if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
        setPendingFile(null);
        setPendingPreviewUrl(null);
      }
      await saveSpecialGiftMessage(parsed.data.message);
      await onRefresh();
      setStatus({ type: 'ok', text: 'Screen 15 Special Gift photo and message saved.' });
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save changes.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeletePhoto = async () => {
    setSaving(true);
    setStatus(null);
    try {
      if (pendingFile) {
        if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
        setPendingFile(null);
        setPendingPreviewUrl(null);
      } else {
        await removeAssetFromSlot(slot);
        await onRefresh();
      }
      setConfirmDelete(false);
      setStatus({ type: 'ok', text: 'Special gift photograph removed.' });
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to remove photograph.',
      });
    } finally {
      setSaving(false);
    }
  };

  const displayImageUrl = pendingPreviewUrl ?? resolved?.url ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-[#F4F2FF]">Special Gift Manager</h2>
          <p className="text-xs text-[#B9B5D0] mt-1">
            Controls Screen 15 (Special Photo Gift Reveal) shown after the Final Password.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowFullPreview(true)}
          className="px-4 py-2 rounded-full bg-[#151839] border border-[#80CFFF]/35 text-xs font-semibold text-[#80CFFF] inline-flex items-center gap-2 cursor-pointer hover:bg-[#1A1D3D]"
        >
          <Eye className="w-4 h-4" />
          <span>Preview Screen 15</span>
        </button>
      </div>

      {status && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm border ${
            status.type === 'ok'
              ? 'bg-[#101333] border-[#80CFFF]/40 text-[#80CFFF]'
              : 'bg-[#101333] border-[#B9A0FF]/45 text-[#F4F2FF]'
          }`}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={handleSaveAll} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Photo Upload & Preview Card */}
        <div className="cosmic-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg text-[#F4F2FF]">Special Gift Photograph</h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#101333] text-[#80CFFF] border border-[#80CFFF]/25">
              {pendingFile ? 'Unsaved Preview' : resolved?.isUploaded ? 'Uploaded' : 'Placeholder'}
            </span>
          </div>

          <div className="rounded-xl bg-[#080E2A] border border-[#B9A0FF]/20 overflow-hidden min-h-[240px] flex items-center justify-center p-3">
            {displayImageUrl ? (
              <img
                src={displayImageUrl}
                alt="Special gift preview"
                className="max-h-72 w-auto object-contain rounded-lg"
              />
            ) : (
              <div className="text-center py-8 px-4">
                <ImageIcon className="w-8 h-8 text-[#B9A0FF]/60 mx-auto mb-2" />
                <p className="text-xs text-[#B9B5D0]">
                  No photograph uploaded yet. JPG, JPEG, PNG, or WebP (max 10 MB).
                </p>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              handleSelectFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-2.5 px-4 rounded-full bg-[#151839] border border-[#80CFFF]/35 text-xs font-semibold text-[#80CFFF] inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-[#1A1D3D] disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>{displayImageUrl ? 'Replace Photo' : 'Upload Photo'}</span>
            </button>

            {(resolved?.isUploaded || pendingFile) && (
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmDelete(true)}
                className="py-2.5 px-4 rounded-full bg-[#151839] border border-[#B9A0FF]/25 text-xs text-[#B9B5D0] hover:text-[#F4F2FF] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove</span>
              </button>
            )}
          </div>

          {confirmDelete && (
            <div className="rounded-xl bg-[#080E2A] border border-[#80CFFF]/35 p-3.5 flex items-center justify-between gap-3">
              <span className="text-xs text-[#F4F2FF]">Remove this photograph?</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-1 rounded-full text-xs bg-[#151839] text-[#B9B5D0] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmDeletePhoto()}
                  className="px-3 py-1 rounded-full text-xs bg-[#5425A8] text-white cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Message Editor Card */}
        <div className="cosmic-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h3 className="font-display text-lg text-[#F4F2FF]">Message Below Photograph</h3>
            <p className="text-xs text-[#B9B5D0]">
              Supports multiple lines. Line breaks are preserved on Screen 15. Leave blank to hide
              the message card.
            </p>

            {loadingMsg ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="w-5 h-5 text-[#80CFFF] animate-spin" />
              </div>
            ) : (
              <textarea
                rows={8}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a heartfelt message for Mozhi..."
                className="w-full px-4 py-3 rounded-xl bg-[#080E2A] border border-[#8061D9]/35 focus:border-[#80CFFF] focus:outline-none text-sm text-[#F4F2FF] leading-relaxed"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="cosmic-button w-full py-3 px-6 rounded-full text-sm font-semibold text-[#F4F2FF] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#80CFFF]" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4 text-[#80CFFF]" />
                <span>Save Special Gift</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Full Screen 15 Preview Modal */}
      {showFullPreview && (
        <div
          className="fixed inset-0 z-50 bg-[#080E2A]/95 backdrop-blur-xl overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Screen 15 preview"
        >
          <button
            type="button"
            onClick={() => setShowFullPreview(false)}
            aria-label="Close Screen 15 preview"
            className="fixed top-4 right-4 z-50 px-4 py-2 rounded-full bg-[#151839] border border-[#80CFFF]/35 text-xs font-semibold text-[#80CFFF] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Exit Preview</span>
          </button>

          <SpecialPhotoGiftPage
            previewMode
            previewImageUrl={displayImageUrl}
            previewMessage={message}
            onPreviewContinue={() => setShowFullPreview(false)}
          />
        </div>
      )}
    </div>
  );
};
