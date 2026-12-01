import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import memoriesBg from '../assets/scenes/memories-bg.jpg';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { AssetImage } from '../components/media/AssetImage';
import {
  DriftingFirefliesLayer,
  LakeReflectionShimmer,
  SoftNebulaPulse,
  TwinklingStarsLayer,
  use2DMotionControl,
} from '../components/scenes/Atmosphere2D';
import { DEFAULT_GALLERY_PLACEHOLDERS } from '../config/assets';
import { useJourney } from '../context/JourneyContext';
import { fetchGalleryPhotos } from '../services/assetService';
import type { GalleryPhoto } from '../types';

const SURROUNDING_SLOTS = [
  { xPct: 21, yPct: 48, rotate: -10, scale: 0.76, dur: 5.8 },
  { xPct: 79, yPct: 46, rotate: 9, scale: 0.78, dur: 6.4 },
  { xPct: 12, yPct: 60, rotate: -14, scale: 0.6, dur: 7.1 },
  { xPct: 88, yPct: 58, rotate: 12, scale: 0.62, dur: 6.7 },
  { xPct: 30, yPct: 32, rotate: 6, scale: 0.55, dur: 7.5 },
  { xPct: 71, yPct: 31, rotate: -7, scale: 0.56, dur: 6.9 },
] as const;

export const MemoriesPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const { shouldAnimate } = use2DMotionControl();
  const [photos, setPhotos] = useState<GalleryPhoto[]>(DEFAULT_GALLERY_PLACEHOLDERS);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadPhotos = (showSpinner = false) => {
      if (showSpinner) setIsLoading(true);
      fetchGalleryPhotos()
        .then((list) => {
          if (!mounted) return;
          setLoadError(null);
          if (list.length > 0) {
            setPhotos(list);
          } else {
            setPhotos(DEFAULT_GALLERY_PLACEHOLDERS);
          }
        })
        .catch(() => {
          if (mounted) {
            setLoadError('Could not refresh memories right now.');
          }
        })
        .finally(() => {
          if (mounted && showSpinner) setIsLoading(false);
        });
    };

    loadPhotos(true);
    const refreshTimer = window.setInterval(() => loadPhotos(false), 45 * 60 * 1000);
    return () => {
      mounted = false;
      window.clearInterval(refreshTimer);
    };
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, photos.length]);

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  const handlePrevCarousel = () => {
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleNextCarousel = () => {
    setActiveIndex((prev) => (prev + 1) % photos.length);
  };

  const handleSelectPolaroid = (idx: number) => {
    setActiveIndex(idx);
    setSelectedIndex(idx);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || selectedIndex === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const diff = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(diff) < 40) return;
    if (diff < 0) {
      setSelectedIndex((selectedIndex + 1) % photos.length);
    } else {
      setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length);
    }
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between px-4 sm:px-8 py-6 sm:py-8">
      {/* Layer 1: Realistic 2D Purple-Blue Nighttime Lake Background */}
      <motion.div
        aria-hidden="true"
        animate={shouldAnimate ? { scale: [1.02, 1.045, 1.02], x: [0, -6, 0] } : undefined}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed inset-0 z-0 pointer-events-none"
      >
        <img
          src={memoriesBg}
          alt=""
          className="w-full h-full object-cover object-center select-none"
        />
        <div className="absolute inset-0 bg-[#080E2A]/18" />
      </motion.div>

      {/* Layer 2: Independent 2D Atmospheric Animations */}
      <div className="fixed inset-0 z-[1] pointer-events-none">
        <SoftNebulaPulse shouldAnimate={shouldAnimate} />
        <TwinklingStarsLayer shouldAnimate={shouldAnimate} />
        <LakeReflectionShimmer shouldAnimate={shouldAnimate} />
        <DriftingFirefliesLayer shouldAnimate={shouldAnimate} tint="purple" />

        {/* Soft Glowing Circular Water Ring Aura */}
        <motion.div
          animate={shouldAnimate ? { opacity: [0.45, 0.8, 0.45], scale: [0.97, 1.04, 0.97] } : undefined}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-1/2 bottom-[11%] -translate-x-1/2 w-72 sm:w-96 h-16 rounded-full border border-[#B9A0FF]/45"
          style={{
            boxShadow: '0 0 36px rgba(185, 160, 255, 0.45), inset 0 0 24px rgba(128, 207, 255, 0.3)',
          }}
        />
      </div>

      {/* Top Center Heading (exact Bottom-Right reference composition) */}
      <header className="relative z-10 pointer-events-none text-center max-w-xl mx-auto pt-1">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] drop-shadow-[0_2px_18px_rgba(8,14,42,0.85)]">
          Memory Universe
        </h1>
        <div className="mt-1.5 flex items-center justify-center gap-3 text-xs sm:text-sm text-[#B9B5D0]">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#B9A0FF]/70" />
          <span>Relive our beautiful moments</span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#B9A0FF]/70" />
        </div>
        {isLoading && (
          <p className="mt-2 text-xs text-[#80CFFF] animate-pulse">
            Loading memories from the stars...
          </p>
        )}
        {loadError && !isLoading && <p className="mt-2 text-xs text-[#B9B5D0]/80">{loadError}</p>}
      </header>

      {/* Center Stage: Floating 2D White Polaroids + Left/Right Navigation Arrows */}
      <div className="relative z-10 flex-1 flex items-center justify-between my-4">
        <button
          type="button"
          onClick={handlePrevCarousel}
          aria-label="Previous floating memory"
          className="relative z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#080E2A]/68 backdrop-blur-md border border-[#B9A0FF]/45 flex items-center justify-center text-[#F4F2FF] hover:border-[#80CFFF] shadow-[0_0_20px_rgba(128,97,217,0.3)] cursor-pointer touch-manipulation"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Floating Polaroid Canvas */}
        <div className="relative flex-1 h-[370px] sm:h-[440px] mx-2">
          {photos.map((photo, idx) => {
            const isCenter = idx === activeIndex;
            const slotIdx = (idx - activeIndex - 1 + photos.length) % photos.length;
            const slot = SURROUNDING_SLOTS[slotIdx % SURROUNDING_SLOTS.length];
            const isDimmed = selectedIndex !== null && !isCenter;

            if (!isCenter && slotIdx >= SURROUNDING_SLOTS.length) {
              return null;
            }

            return (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => handleSelectPolaroid(idx)}
                style={
                  isCenter
                    ? { left: '50%', top: '50%' }
                    : { left: `${slot.xPct}%`, top: `${slot.yPct}%` }
                }
                animate={
                  shouldAnimate
                    ? {
                        y: isCenter ? [-5, 5, -5] : [-8, 8, -8],
                        rotate: isCenter
                          ? [-1.5, 1.5, -1.5]
                          : [slot.rotate - 2, slot.rotate + 2, slot.rotate - 2],
                        scale: isCenter ? (selectedIndex === idx ? 1.12 : 1.04) : slot.scale,
                        opacity: isDimmed ? 0.35 : isCenter ? 1 : 0.9,
                      }
                    : {
                        scale: isCenter ? 1.04 : slot.scale,
                        rotate: isCenter ? 0 : slot.rotate,
                        opacity: isDimmed ? 0.35 : 1,
                      }
                }
                transition={{
                  duration: isCenter ? 5.2 : slot.dur,
                  repeat: shouldAnimate ? Infinity : 0,
                  ease: 'easeInOut',
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group focus:outline-none touch-manipulation ${
                  isCenter ? 'z-20' : 'z-10 hidden sm:block'
                }`}
              >
                <div
                  className="bg-[#F7F4FF] p-3 sm:p-3.5 pb-8 sm:pb-9 rounded-md transition-transform group-hover:scale-[1.03]"
                  style={{
                    boxShadow: isCenter
                      ? '0 0 42px rgba(185, 160, 255, 0.7), 0 20px 44px rgba(8, 14, 42, 0.72)'
                      : '0 0 24px rgba(128, 207, 255, 0.48), 0 12px 26px rgba(8, 14, 42, 0.6)',
                  }}
                >
                  <div className="w-52 sm:w-72 overflow-hidden rounded-sm bg-[#101333]">
                    <AssetImage
                      src={photo.asset?.signedUrl}
                      alt={photo.caption || `Memory ${idx + 1}`}
                      aspectRatioClass="aspect-auto min-h-[185px] max-h-[260px]"
                      placeholderTitle={photo.caption || `Memory ${idx + 1}`}
                      className="rounded-none border-0"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between px-1">
                    <span className="text-[11px] font-medium text-[#101333] truncate max-w-[160px]">
                      {photo.caption || `Memory ${idx + 1}`}
                    </span>
                    <CosmicHeart variant="purple" size={12} />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNextCarousel}
          aria-label="Next floating memory"
          className="relative z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#080E2A]/68 backdrop-blur-md border border-[#B9A0FF]/45 flex items-center justify-center text-[#F4F2FF] hover:border-[#80CFFF] shadow-[0_0_20px_rgba(128,97,217,0.3)] cursor-pointer touch-manipulation"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Center Explore Memories Button + Continue */}
      <div className="relative z-10 flex flex-col items-center gap-3 max-w-xl w-full mx-auto">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedIndex(activeIndex)}
            className="cosmic-button inline-flex items-center gap-2 px-7 py-3 rounded-full font-semibold text-sm sm:text-base text-[#F4F2FF] cursor-pointer shadow-[0_0_28px_rgba(128,97,217,0.45)]"
          >
            <span>Explore Memories</span>
            <Sparkles className="w-4 h-4 text-[#FFE4A0]" />
          </button>

          <button
            type="button"
            onClick={() => advanceTo('personal-gift')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium text-xs sm:text-sm text-[#F4F2FF] bg-[#080E2A]/70 backdrop-blur-md border border-[#80CFFF]/40 hover:border-[#80CFFF] cursor-pointer"
          >
            <span>CONTINUE</span>
            <ArrowRight className="w-4 h-4 text-[#80CFFF]" />
          </button>
        </div>
      </div>

      {/* Full-Screen Cinematic Memory Viewer */}
      <AnimatePresence>
        {activePhoto && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Memory viewer"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 bg-[#050714]/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close viewer"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-[#151839] border border-[#80CFFF]/40 flex items-center justify-center text-[#F4F2FF] hover:border-[#80CFFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const next = (selectedIndex - 1 + photos.length) % photos.length;
                setSelectedIndex(next);
                setActiveIndex(next);
              }}
              aria-label="Previous memory"
              className="hidden sm:flex absolute left-6 w-12 h-12 rounded-full bg-[#151839]/90 border border-[#B9A0FF]/40 items-center justify-center text-[#F4F2FF] hover:border-[#80CFFF] cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <motion.div
              key={activePhoto.id}
              initial={shouldAnimate ? { opacity: 0, x: 24, scale: 0.94 } : false}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -24, scale: 0.94 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full rounded-3xl overflow-hidden bg-[#080E2A]/92 border border-[#B9A0FF]/45 shadow-[0_0_55px_rgba(128,207,255,0.28)]"
            >
              <div className="max-h-[70vh] bg-[#080E2A] flex items-center justify-center overflow-hidden">
                <AssetImage
                  src={activePhoto.asset?.signedUrl}
                  alt={activePhoto.caption || 'Memory photograph'}
                  aspectRatioClass="aspect-auto max-h-[65vh]"
                  placeholderTitle={activePhoto.caption || 'Our Memory'}
                  className="w-full"
                />
              </div>
              <div className="p-5 sm:p-6 text-center">
                <p className="font-display text-xl sm:text-2xl text-[#F4F2FF] mb-2">
                  {activePhoto.caption || 'A cherished moment'}
                </p>
                {activePhoto.created_at && (
                  <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#80CFFF]">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(activePhoto.created_at).toLocaleDateString()}</span>
                  </p>
                )}
                <div className="mt-3 flex items-center justify-center gap-2 text-xs text-[#B9B5D0]">
                  <CosmicHeart variant="blue" size={12} />
                  <span>
                    {selectedIndex + 1} / {photos.length}
                  </span>
                  <CosmicHeart variant="purple" size={12} />
                </div>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const next = (selectedIndex + 1) % photos.length;
                setSelectedIndex(next);
                setActiveIndex(next);
              }}
              aria-label="Next memory"
              className="hidden sm:flex absolute right-6 w-12 h-12 rounded-full bg-[#151839]/90 border border-[#B9A0FF]/40 items-center justify-center text-[#F4F2FF] hover:border-[#80CFFF] cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
