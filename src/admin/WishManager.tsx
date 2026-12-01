import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteVisitorWish,
  fetchVisitorWishesAdmin,
  markVisitorWishRead,
} from '../services/adminService';
import type { VisitorWish } from '../types';

export const WishManager: React.FC = () => {
  const [wishes, setWishes] = useState<VisitorWish[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [selectedWish, setSelectedWish] = useState<VisitorWish | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadWishes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchVisitorWishesAdmin();
      const sorted = [...data].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setWishes(sorted);
      setStatusMessage(null);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Could not load wishes from Supabase.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWishes();
  }, [loadWishes]);

  const handleMarkRead = async (wish: VisitorWish) => {
    if (wish.status === 'read' || busyId) return;
    setBusyId(wish.id);
    try {
      await markVisitorWishRead(wish.id);
      setWishes((prev) => prev.map((w) => (w.id === wish.id ? { ...w, status: 'read' } : w)));
      if (selectedWish?.id === wish.id) {
        setSelectedWish({ ...wish, status: 'read' });
      }
      setStatusMessage('Wish marked as read.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Could not update wish status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    try {
      await deleteVisitorWish(id);
      setWishes((prev) => prev.filter((w) => w.id !== id));
      setConfirmDeleteId(null);
      if (selectedWish?.id === id) setSelectedWish(null);
      setStatusMessage('Wish deleted.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Could not delete wish.');
    } finally {
      setBusyId(null);
    }
  };

  const totalCount = wishes.length;
  const newCount = wishes.filter((w) => w.status === 'new').length;

  return (
    <div className="space-y-6">
      {/* Header & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-[#F4F2FF] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#80CFFF]" />
            <span>Wish Manager</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#B9B5D0] mt-1">
            Private birthday wishes submitted from Make a Wish, sorted newest first.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadWishes()}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-[#151839] border border-[#80CFFF]/35 text-xs sm:text-sm font-medium text-[#80CFFF] hover:border-[#80CFFF] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {statusMessage && (
        <p className="text-sm text-[#80CFFF] bg-[#101333] border border-[#80CFFF]/30 rounded-xl px-4 py-2.5">
          {statusMessage}
        </p>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="cosmic-card rounded-2xl p-5">
          <p className="text-xs uppercase tracking-widest text-[#80CFFF] mb-1">Total Wishes</p>
          <p className="font-display text-3xl text-[#F4F2FF]">{totalCount}</p>
        </div>
        <div className="cosmic-card rounded-2xl p-5">
          <p className="text-xs uppercase tracking-widest text-[#B9A0FF] mb-1">New Wishes</p>
          <p className="font-display text-3xl text-[#F4F2FF]">{newCount}</p>
        </div>
      </div>

      {/* Wishes List */}
      {loading ? (
        <div className="cosmic-card rounded-2xl p-10 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-[#80CFFF] animate-spin" />
        </div>
      ) : wishes.length === 0 ? (
        <div className="cosmic-card rounded-2xl p-8 text-center text-sm text-[#B9B5D0]">
          No wishes have been submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {wishes.map((wish) => {
            const isNew = wish.status === 'new';
            const isConfirming = confirmDeleteId === wish.id;
            const isBusy = busyId === wish.id;

            return (
              <div
                key={wish.id}
                className={`cosmic-card rounded-2xl p-5 space-y-3 border ${
                  isNew ? 'border-[#80CFFF]/45' : 'border-[#B9A0FF]/20'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
                        isNew
                          ? 'bg-[#80CFFF]/20 text-[#80CFFF] border border-[#80CFFF]/45'
                          : 'bg-[#151839] text-[#B9B5D0] border border-white/10'
                      }`}
                    >
                      {wish.status}
                    </span>
                    <span className="text-xs text-[#B9B5D0]">
                      {new Date(wish.created_at).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedWish(wish)}
                      className="px-3 py-1.5 rounded-lg bg-[#151839] border border-[#B9A0FF]/30 text-xs text-[#F4F2FF] hover:border-[#80CFFF] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#80CFFF]" />
                      <span>View</span>
                    </button>

                    {isNew && (
                      <button
                        type="button"
                        onClick={() => void handleMarkRead(wish)}
                        disabled={isBusy}
                        className="px-3 py-1.5 rounded-lg bg-[#5425A8]/60 border border-[#B9A0FF]/45 text-xs text-[#F4F2FF] hover:bg-[#5425A8] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#80CFFF]" />
                        <span>Mark as Read</span>
                      </button>
                    )}

                    {!isConfirming ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(wish.id)}
                        disabled={isBusy}
                        aria-label={`Delete wish ${wish.id}`}
                        className="px-3 py-1.5 rounded-lg bg-[#151839] border border-rose-400/30 text-xs text-rose-300 hover:border-rose-400 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleDelete(wish.id)}
                          disabled={isBusy}
                          className="px-3 py-1.5 rounded-lg bg-rose-600/80 text-xs font-semibold text-white hover:bg-rose-600 cursor-pointer disabled:opacity-50"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#151839] text-xs text-[#B9B5D0] hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#F4F2FF] leading-relaxed whitespace-pre-wrap break-words">
                  {wish.wish_message}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Individual Wish Viewer Dialog */}
      {selectedWish && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Wish details"
          onClick={() => setSelectedWish(null)}
          className="fixed inset-0 z-50 bg-[#050714]/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-2xl p-6 bg-[#080E2A] border border-[#B9A0FF]/45 shadow-[0_0_40px_rgba(128,97,217,0.3)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-[#80CFFF] font-semibold">
                Birthday Wish ({selectedWish.status})
              </span>
              <button
                type="button"
                onClick={() => setSelectedWish(null)}
                aria-label="Close wish details"
                className="p-1.5 rounded-full text-[#B9B5D0] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-base sm:text-lg text-[#F4F2FF] leading-relaxed whitespace-pre-wrap break-words">
              {selectedWish.wish_message}
            </p>

            <p className="text-xs text-[#B9B5D0]">
              Submitted: {new Date(selectedWish.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
