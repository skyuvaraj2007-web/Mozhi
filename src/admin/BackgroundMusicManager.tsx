import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Music, Pause, Play, Save, Trash2, Upload, Volume2 } from 'lucide-react';
import { createDefaultScreenMusicConfig, SCREENS } from '../config/assets';
import { validateUploadFile } from '../lib/validations';
import {
  removeScreenMusicTrack,
  saveScreenMusicConfig,
  uploadScreenMusicTrack,
} from '../services/adminService';
import { fetchScreenMusicConfig, getSignedMediaUrl } from '../services/assetService';
import type { ScreenMusicConfigMap, StageId } from '../types';

interface BackgroundMusicManagerProps {
  onRefresh: () => Promise<void>;
}

export const BackgroundMusicManager: React.FC<BackgroundMusicManagerProps> = ({ onRefresh }) => {
  const [config, setConfig] = useState<ScreenMusicConfigMap>(createDefaultScreenMusicConfig);
  const [loading, setLoading] = useState(true);
  const [busyStage, setBusyStage] = useState<StageId | null>(null);
  const [savingAll, setSavingAll] = useState(false);
  const [previewStage, setPreviewStage] = useState<StageId | null>(null);
  const [confirmRemoveStage, setConfirmRemoveStage] = useState<StageId | null>(null);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRefs = useRef<Partial<Record<StageId, HTMLInputElement | null>>>({});
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchScreenMusicConfig({ includeDisabledUrls: true })
      .then((loaded) => {
        if (mounted) setConfig(loaded);
      })
      .catch(() => {
        // Keep defaults
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
  }, []);

  const stopPreview = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    setPreviewStage(null);
  };

  const handleTogglePreview = async (stageId: StageId) => {
    const entry = config[stageId];
    if (!entry?.signedUrl) return;

    if (previewStage === stageId) {
      stopPreview();
      return;
    }

    stopPreview();
    const audio = new Audio(entry.signedUrl);
    audio.volume = entry.volume;
    previewAudioRef.current = audio;
    audio.onended = () => setPreviewStage(null);

    try {
      await audio.play();
      setPreviewStage(stageId);
    } catch {
      setStatus({ type: 'err', text: 'Unable to play audio preview.' });
    }
  };

  const handleUploadTrack = async (stageId: StageId, file: File | undefined) => {
    if (!file) return;
    const validation = validateUploadFile(file, 'bg-music');
    if (!validation.valid) {
      setStatus({ type: 'err', text: validation.error });
      return;
    }

    setBusyStage(stageId);
    setStatus(null);
    try {
      const uploaded = await uploadScreenMusicTrack(stageId, file);
      const signedUrl = await getSignedMediaUrl('lusu-audio', uploaded.storagePath);

      const updated: ScreenMusicConfigMap = {
        ...config,
        [stageId]: {
          ...config[stageId],
          enabled: true,
          storagePath: uploaded.storagePath,
          filename: uploaded.filename,
          mimeType: uploaded.mimeType,
          signedUrl,
        },
      };
      setConfig(updated);
      await saveScreenMusicConfig(updated);
      await onRefresh();
      setStatus({ type: 'ok', text: `Uploaded ${uploaded.filename} for screen "${stageId}".` });
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Audio upload failed.',
      });
    } finally {
      setBusyStage(null);
    }
  };

  const handleRemoveTrack = async (stageId: StageId) => {
    const entry = config[stageId];
    if (!entry?.storagePath) return;

    if (previewStage === stageId) stopPreview();
    setBusyStage(stageId);
    setStatus(null);
    try {
      await removeScreenMusicTrack(stageId, entry.storagePath);
      const updated: ScreenMusicConfigMap = {
        ...config,
        [stageId]: {
          ...entry,
          enabled: false,
          storagePath: null,
          filename: null,
          mimeType: null,
          signedUrl: null,
        },
      };
      setConfig(updated);
      await saveScreenMusicConfig(updated);
      await onRefresh();
      setConfirmRemoveStage(null);
      setStatus({ type: 'ok', text: `Removed music for screen "${stageId}".` });
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to remove audio.',
      });
    } finally {
      setBusyStage(null);
    }
  };

  const handleSaveAll = async () => {
    setSavingAll(true);
    setStatus(null);
    try {
      await saveScreenMusicConfig(config);
      await onRefresh();
      setStatus({ type: 'ok', text: 'All 16 screen music settings saved.' });
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save music settings.',
      });
    } finally {
      setSavingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F4F2FF]">Background Music Manager</h2>
          <p className="text-xs text-[#B9B5D0] mt-1">
            Configure independent background tracks (MP3, WAV, OGG up to 15 MB) for all 16 screens.
          </p>
        </div>

        <button
          type="button"
          disabled={savingAll || loading}
          onClick={() => void handleSaveAll()}
          className="cosmic-button px-6 py-2.5 rounded-full text-xs font-semibold text-[#F4F2FF] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {savingAll ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#80CFFF]" />
          ) : (
            <Save className="w-4 h-4 text-[#80CFFF]" />
          )}
          <span>Save All Changes</span>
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

      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-7 h-7 text-[#80CFFF] animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {SCREENS.map((screen) => {
            const entry = config[screen.id];
            const isBusy = busyStage === screen.id;
            const isPreviewing = previewStage === screen.id;
            const hasTrack = Boolean(entry?.storagePath);

            return (
              <div
                key={screen.id}
                className="cosmic-card rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Screen Info */}
                <div className="flex items-center gap-3 min-w-[220px]">
                  <span className="w-9 h-9 rounded-xl bg-[#101333] border border-[#80CFFF]/25 flex items-center justify-center text-xs font-bold text-[#80CFFF] shrink-0">
                    {String(screen.number).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-display text-base text-[#F4F2FF]">{screen.name}</h3>
                    <p className="text-xs text-[#B9B5D0] flex items-center gap-1.5">
                      <Music className="w-3 h-3 text-[#B9A0FF]" />
                      <span>{entry?.filename || 'Silence (no track)'}</span>
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Enable/Disable */}
                  <label className="inline-flex items-center gap-2 text-xs text-[#B9B5D0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(entry?.enabled)}
                      disabled={!hasTrack}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          [screen.id]: { ...prev[screen.id], enabled: e.target.checked },
                        }))
                      }
                      className="accent-[#80CFFF] w-4 h-4 rounded cursor-pointer"
                    />
                    <span>Enabled</span>
                  </label>

                  {/* Volume */}
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#080E2A] border border-[#B9A0FF]/15">
                    <Volume2 className="w-3.5 h-3.5 text-[#80CFFF]" />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={entry?.volume ?? 0.45}
                      aria-label={`Volume for screen ${screen.number}`}
                      onChange={(e) => {
                        const vol = Number.parseFloat(e.target.value);
                        setConfig((prev) => ({
                          ...prev,
                          [screen.id]: { ...prev[screen.id], volume: vol },
                        }));
                        if (isPreviewing && previewAudioRef.current) {
                          previewAudioRef.current.volume = vol;
                        }
                      }}
                      className="w-20 accent-[#80CFFF] cursor-pointer"
                    />
                    <span className="text-[11px] text-[#B9B5D0] w-8 text-right">
                      {Math.round((entry?.volume ?? 0.45) * 100)}%
                    </span>
                  </div>

                  {/* Preview Play/Pause */}
                  {hasTrack && (
                    <button
                      type="button"
                      onClick={() => void handleTogglePreview(screen.id)}
                      aria-label={isPreviewing ? `Pause screen ${screen.number}` : `Preview screen ${screen.number}`}
                      className="w-9 h-9 rounded-full bg-[#151839] border border-[#80CFFF]/30 flex items-center justify-center text-[#80CFFF] cursor-pointer hover:bg-[#1A1D3D]"
                    >
                      {isPreviewing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                  )}

                  {/* Upload / Replace */}
                  <input
                    ref={(el) => {
                      fileInputRefs.current[screen.id] = el;
                    }}
                    type="file"
                    accept="audio/mpeg,audio/wav,audio/ogg,.mp3,.wav,.ogg"
                    className="hidden"
                    onChange={(e) => {
                      void handleUploadTrack(screen.id, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => fileInputRefs.current[screen.id]?.click()}
                    className="px-3.5 py-2 rounded-full bg-[#151839] border border-[#8061D9]/40 text-xs font-semibold text-[#F4F2FF] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#80CFFF]/50 disabled:opacity-50"
                  >
                    {isBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#80CFFF]" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-[#80CFFF]" />
                    )}
                    <span>{hasTrack ? 'Replace' : 'Upload'}</span>
                  </button>

                  {/* Remove */}
                  {hasTrack && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmRemoveStage(screen.id)}
                      aria-label={`Remove music for screen ${screen.number}`}
                      className="p-2 rounded-full bg-[#151839] border border-[#B9A0FF]/25 text-[#B9B5D0] hover:text-[#80CFFF] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {confirmRemoveStage === screen.id && (
                  <div className="w-full lg:w-auto flex items-center gap-2 bg-[#080E2A] border border-[#80CFFF]/30 rounded-xl px-3 py-2">
                    <span className="text-xs text-[#F4F2FF]">Remove track?</span>
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveStage(null)}
                      className="px-2.5 py-1 rounded-full text-xs bg-[#151839] text-[#B9B5D0] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRemoveTrack(screen.id)}
                      className="px-2.5 py-1 rounded-full text-xs bg-[#5425A8] text-white cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
