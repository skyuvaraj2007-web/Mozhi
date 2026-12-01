import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  GripVertical,
  ImagePlus,
  Loader2,
  Save,
  Search,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { validateUploadFile } from '../lib/validations';
import {
  deleteGalleryPhoto,
  fetchAllGalleryPhotosAdmin,
  reorderGalleryPhotos,
  updateGalleryPhoto,
  uploadDynamicGalleryPhoto,
} from '../services/adminService';
import type { GalleryPhoto } from '../types';

interface QueuedUpload {
  localId: string;
  file: File;
  previewUrl: string;
  caption: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

interface GalleryManagerProps {
  onRefresh?: () => Promise<void>;
}

export const GalleryManager: React.FC<GalleryManagerProps> = ({ onRefresh }) => {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<QueuedUpload[]>([]);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isUploadingAll, setIsUploadingAll] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'active' | 'hidden'>('all');
  const [draggedPhotoId, setDraggedPhotoId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingCaptions, setEditingCaptions] = useState<Record<string, string>>({});
  const [busyPhotoId, setBusyPhotoId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const queueRef = useRef<QueuedUpload[]>([]);
  queueRef.current = queue;

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllGalleryPhotosAdmin();
      setPhotos(list);
      const captionMap: Record<string, string> = {};
      for (const p of list) {
        captionMap[p.id] = p.caption ?? '';
      }
      setEditingCaptions(captionMap);
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to load gallery photos.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPhotos();
    return () => {
      for (const item of queueRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, [loadPhotos]);

  const enqueueFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const newItems: QueuedUpload[] = incoming.map((file) => {
      const check = validateUploadFile(file, 'image');
      const localId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      return {
        localId,
        file,
        previewUrl: URL.createObjectURL(file),
        caption: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        progress: 0,
        status: check.valid ? 'pending' : 'error',
        error: check.valid ? undefined : check.error,
      };
    });

    setQueue((prev) => [...prev, ...newItems]);
  };

  const removeQueuedItem = (localId: string) => {
    setQueue((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.localId !== localId);
    });
  };

  const handleUploadQueue = async () => {
    const pendingItems = queue.filter((q) => q.status === 'pending');
    if (pendingItems.length === 0 || isUploadingAll) return;

    setIsUploadingAll(true);
    setStatusMsg(null);
    let nextOrder = photos.length + 1;
    let successCount = 0;

    for (const item of pendingItems) {
      setQueue((prev) =>
        prev.map((q) => (q.localId === item.localId ? { ...q, status: 'uploading', progress: 5 } : q))
      );

      try {
        await uploadDynamicGalleryPhoto(item.file, item.caption, nextOrder, (pct) => {
          setQueue((prev) =>
            prev.map((q) => (q.localId === item.localId ? { ...q, progress: pct } : q))
          );
        });
        nextOrder += 1;
        successCount += 1;
        setQueue((prev) =>
          prev.map((q) =>
            q.localId === item.localId ? { ...q, status: 'success', progress: 100 } : q
          )
        );
      } catch (err) {
        setQueue((prev) =>
          prev.map((q) =>
            q.localId === item.localId
              ? {
                  ...q,
                  status: 'error',
                  error: err instanceof Error ? err.message : 'Upload failed',
                }
              : q
          )
        );
      }
    }

    await loadPhotos();
    if (onRefresh) await onRefresh();
    setIsUploadingAll(false);

    if (successCount > 0) {
      setStatusMsg({
        type: 'ok',
        text: `Uploaded ${successCount} ${successCount === 1 ? 'photo' : 'photos'} to Our Memories.`,
      });
    }
  };

  const handleSaveCaption = async (photo: GalleryPhoto) => {
    setBusyPhotoId(photo.id);
    setStatusMsg(null);
    try {
      const nextCaption = editingCaptions[photo.id]?.trim() || null;
      await updateGalleryPhoto(photo.id, { caption: nextCaption });
      setPhotos((prev) => prev.map((p) => (p.id === photo.id ? { ...p, caption: nextCaption } : p)));
      setStatusMsg({ type: 'ok', text: 'Caption updated.' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update caption.',
      });
    } finally {
      setBusyPhotoId(null);
    }
  };

  const handleToggleVisibility = async (photo: GalleryPhoto) => {
    setBusyPhotoId(photo.id);
    setStatusMsg(null);
    try {
      const nextActive = !photo.is_active;
      await updateGalleryPhoto(photo.id, { is_active: nextActive });
      setPhotos((prev) =>
        prev.map((p) => (p.id === photo.id ? { ...p, is_active: nextActive } : p))
      );
      setStatusMsg({
        type: 'ok',
        text: nextActive ? 'Photo is now visible to Mozhi.' : 'Photo hidden from visitor gallery.',
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update visibility.',
      });
    } finally {
      setBusyPhotoId(null);
    }
  };

  const handleConfirmDelete = async (photo: GalleryPhoto) => {
    setBusyPhotoId(photo.id);
    setStatusMsg(null);
    try {
      await deleteGalleryPhoto(photo);
      const remaining = photos.filter((p) => p.id !== photo.id);
      setPhotos(remaining);
      setConfirmDeleteId(null);
      if (remaining.length > 0) {
        await reorderGalleryPhotos(remaining.map((p) => p.id));
      }
      if (onRefresh) await onRefresh();
      setStatusMsg({ type: 'ok', text: 'Photo deleted from gallery.' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete photo.',
      });
    } finally {
      setBusyPhotoId(null);
    }
  };

  const handleDropReorder = async (targetId: string) => {
    if (!draggedPhotoId || draggedPhotoId === targetId) {
      setDraggedPhotoId(null);
      return;
    }

    const fromIdx = photos.findIndex((p) => p.id === draggedPhotoId);
    const toIdx = photos.findIndex((p) => p.id === targetId);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggedPhotoId(null);
      return;
    }

    const reordered = [...photos];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    const withOrder = reordered.map((p, idx) => ({ ...p, display_order: idx + 1 }));

    setPhotos(withOrder);
    setDraggedPhotoId(null);

    try {
      await reorderGalleryPhotos(withOrder.map((p) => p.id));
      setStatusMsg({ type: 'ok', text: 'Gallery order saved.' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save order.',
      });
      await loadPhotos();
    }
  };

  const filteredPhotos = photos.filter((p) => {
    if (visibilityFilter === 'active' && !p.is_active) return false;
    if (visibilityFilter === 'hidden' && p.is_active) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (p.caption ?? '').toLowerCase().includes(q) ||
      (p.asset?.filename ?? '').toLowerCase().includes(q)
    );
  });

  const pendingCount = queue.filter((q) => q.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Header + Prominent Add Photos Button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F4F2FF]">Gallery Manager</h2>
          <p className="text-xs text-[#B9B5D0] mt-1">
            Add unlimited photos to Screen 06 (Our Memories). Drag cards to reorder.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) enqueueFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cosmic-button px-6 py-3 rounded-full text-sm font-semibold text-[#F4F2FF] inline-flex items-center gap-2 cursor-pointer"
          >
            <ImagePlus className="w-4 h-4 text-[#80CFFF]" />
            <span>Add Photos</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm border ${
            statusMsg.type === 'ok'
              ? 'bg-[#101333] border-[#80CFFF]/40 text-[#80CFFF]'
              : 'bg-[#101333] border-[#B9A0FF]/45 text-[#F4F2FF]'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Drag-and-Drop Upload Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          if (e.dataTransfer.files) enqueueFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
        }}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition-all cursor-pointer ${
          isDraggingOver
            ? 'border-[#80CFFF] bg-[#151839]/90 shadow-[0_0_24px_rgba(128,207,255,0.25)]'
            : 'border-[#8061D9]/40 bg-[#101333]/60 hover:border-[#B9A0FF]/60'
        }`}
      >
        <Upload className="w-8 h-8 text-[#80CFFF] mx-auto mb-3" />
        <p className="font-display text-lg text-[#F4F2FF] mb-1">
          Drag &amp; drop photos here, or click to browse
        </p>
        <p className="text-xs text-[#B9B5D0]">
          Select multiple JPG, JPEG, PNG, or WebP images (max 10 MB each)
        </p>
      </div>

      {/* Queued Previews Before Upload */}
      {queue.length > 0 && (
        <div className="cosmic-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg text-[#F4F2FF]">
              Upload Queue ({queue.length})
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isUploadingAll}
                onClick={() => {
                  for (const item of queue) URL.revokeObjectURL(item.previewUrl);
                  setQueue([]);
                }}
                className="px-4 py-2 rounded-full bg-[#151839] text-xs text-[#B9B5D0] hover:text-[#F4F2FF] cursor-pointer disabled:opacity-50"
              >
                Clear Queue
              </button>
              <button
                type="button"
                disabled={isUploadingAll || pendingCount === 0}
                onClick={() => void handleUploadQueue()}
                className="cosmic-button px-5 py-2 rounded-full text-xs font-semibold text-[#F4F2FF] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isUploadingAll ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#80CFFF]" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-[#80CFFF]" />
                )}
                <span>Upload {pendingCount} Ready</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {queue.map((item) => (
              <div
                key={item.localId}
                className="rounded-xl bg-[#080E2A] border border-[#B9A0FF]/20 p-3 space-y-2.5 relative"
              >
                <button
                  type="button"
                  disabled={item.status === 'uploading'}
                  onClick={() => removeQueuedItem(item.localId)}
                  aria-label="Remove from queue"
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#151839] flex items-center justify-center text-[#B9B5D0] hover:text-[#F4F2FF] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <img
                  src={item.previewUrl}
                  alt={item.file.name}
                  className="w-full h-36 object-cover rounded-lg"
                />

                <input
                  type="text"
                  value={item.caption}
                  disabled={item.status !== 'pending'}
                  onChange={(e) =>
                    setQueue((prev) =>
                      prev.map((q) =>
                        q.localId === item.localId ? { ...q, caption: e.target.value } : q
                      )
                    )
                  }
                  placeholder="Optional caption..."
                  className="w-full px-3 py-1.5 rounded-lg bg-[#101333] border border-[#8061D9]/30 text-xs text-[#F4F2FF]"
                />

                {/* Progress + Status */}
                <div className="space-y-1">
                  <div className="w-full h-1.5 rounded-full bg-[#151839] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#8061D9] to-[#80CFFF] transition-all duration-200"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#B9B5D0] truncate max-w-[140px]">{item.file.name}</span>
                    {item.status === 'success' && (
                      <span className="text-[#80CFFF] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Uploaded
                      </span>
                    )}
                    {item.status === 'error' && (
                      <span className="text-[#B9A0FF] inline-flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> {item.error || 'Failed'}
                      </span>
                    )}
                    {item.status === 'uploading' && (
                      <span className="text-[#80CFFF]">{item.progress}%</span>
                    )}
                    {item.status === 'pending' && <span className="text-[#B9B5D0]">Ready</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#B9B5D0] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by caption or filename..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#101333] border border-[#8061D9]/30 focus:border-[#80CFFF] focus:outline-none text-sm text-[#F4F2FF]"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-[#101333] p-1 rounded-xl border border-[#B9A0FF]/15">
          {(['all', 'active', 'hidden'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setVisibilityFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer transition-colors ${
                visibilityFilter === filter
                  ? 'bg-[#5425A8] text-white'
                  : 'text-[#B9B5D0] hover:text-[#F4F2FF]'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Existing Photo Grid */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-7 h-7 text-[#80CFFF] animate-spin" />
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="cosmic-card rounded-2xl p-10 text-center text-sm text-[#B9B5D0]">
          {photos.length === 0
            ? 'No gallery photos uploaded yet. Click "Add Photos" above to upload your first memories.'
            : 'No photos match your search/filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPhotos.map((photo) => {
            const isBusy = busyPhotoId === photo.id;
            return (
              <div
                key={photo.id}
                draggable
                onDragStart={() => setDraggedPhotoId(photo.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => void handleDropReorder(photo.id)}
                className={`cosmic-card rounded-2xl p-4 space-y-3 transition-all ${
                  draggedPhotoId === photo.id ? 'opacity-50 scale-[0.98]' : ''
                } ${!photo.is_active ? 'opacity-70 border-[#B9B5D0]/20' : ''}`}
              >
                <div className="flex items-center justify-between text-xs text-[#B9B5D0]">
                  <span className="inline-flex items-center gap-1.5 cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-4 h-4 text-[#80CFFF]" />
                    <span>Order #{photo.display_order}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      photo.is_active
                        ? 'bg-[#80CFFF]/15 text-[#80CFFF]'
                        : 'bg-[#2F3253] text-[#B9B5D0]'
                    }`}
                  >
                    {photo.is_active ? 'Visible' : 'Hidden'}
                  </span>
                </div>

                <div className="aspect-[4/5] rounded-xl overflow-hidden bg-[#080E2A] border border-[#B9A0FF]/20 flex items-center justify-center">
                  {photo.asset?.signedUrl ? (
                    <img
                      src={photo.asset.signedUrl}
                      alt={photo.caption || 'Gallery memory'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-[#B9B5D0]">Preview unavailable</span>
                  )}
                </div>

                {/* Caption Editor */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editingCaptions[photo.id] ?? ''}
                    onChange={(e) =>
                      setEditingCaptions((prev) => ({ ...prev, [photo.id]: e.target.value }))
                    }
                    placeholder="Add a caption..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#080E2A] border border-[#8061D9]/30 text-xs text-[#F4F2FF]"
                  />
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleSaveCaption(photo)}
                    aria-label="Save caption"
                    className="p-2 rounded-lg bg-[#151839] border border-[#80CFFF]/30 text-[#80CFFF] hover:bg-[#1A1D3D] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleVisibility(photo)}
                    className="flex-1 py-2 px-3 rounded-full bg-[#151839] border border-[#B9A0FF]/25 text-xs text-[#F4F2FF] inline-flex items-center justify-center gap-1.5 cursor-pointer hover:border-[#80CFFF]/40"
                  >
                    {photo.is_active ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-[#B9A0FF]" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-[#80CFFF]" />
                        <span>Show</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteId(photo.id)}
                    aria-label="Delete photo"
                    className="p-2 rounded-full bg-[#151839] border border-[#B9A0FF]/25 text-[#B9B5D0] hover:text-[#80CFFF] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {confirmDeleteId === photo.id && (
                  <div className="rounded-xl bg-[#080E2A] border border-[#80CFFF]/35 p-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#F4F2FF]">Delete photo?</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-full text-xs bg-[#151839] text-[#B9B5D0] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleConfirmDelete(photo)}
                        className="px-2.5 py-1 rounded-full text-xs bg-[#5425A8] text-white cursor-pointer"
                      >
                        Confirm
                      </button>
                    </div>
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
