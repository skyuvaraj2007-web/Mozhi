import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { AssetImage } from '../components/media/AssetImage';
import { DEFAULT_GALLERY_PLACEHOLDERS } from '../config/assets';
import { useJourney } from '../context/JourneyContext';
import { fetchGalleryPhotos } from '../services/assetService';
import type { GalleryPhoto } from '../types';

export const MemoriesPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [photos, setPhotos] = useState<GalleryPhoto[]>(DEFAULT_GALLERY_PLACEHOLDERS);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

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

  return (
    <section className="relative min-h-[calc(100vh-4rem)] px-4 py-12 max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#151839] border border-[#B9A0FF]/25 mb-4">
          <CosmicHeart variant="blue" size={13} />
          <span className="text-xs font-semibold tracking-widest uppercase text-[#80CFFF]">
            OUR MEMORIES
          </span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F4F2FF] mb-4">
          OUR LITTLE WORLD
        </h1>
        <p className="text-sm sm:text-base text-[#B9B5D0] leading-relaxed">
          Some moments become memories. Some memories become forever special.
        </p>
      </div>

      {/* Error / Loading Status */}
      {loadError && (
        <p role="status" className="text-center text-xs text-[#80CFFF] mb-6">
          {loadError}
        </p>
      )}

      {/* Polaroid Gallery Grid */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mb-12 transition-opacity ${
          isLoading ? 'opacity-80' : 'opacity-100'
        }`}
      >
        {photos.map((photo, idx) => (
          <motion.button
            key={photo.id}
            type="button"
            onClick={() => setSelectedIndex(idx)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: idx * 0.08 }}
            whileHover={{ y: -6, rotate: idx % 2 === 0 ? -1 : 1 }}
            className="text-left cosmic-card rounded-2xl p-3.5 pb-5 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-[#80CFFF]/50"
          >
            <AssetImage
              src={photo.asset?.signedUrl}
              alt={photo.caption || photo.placeholderTitle || `Memory ${idx + 1}`}
              aspectRatioClass="aspect-[4/5]"
              placeholderTitle={photo.placeholderTitle || `Memory 0${idx + 1}`}
              placeholderSubtitle={photo.placeholderSubtitle}
              badgeText={photo.placeholderDate || `MEMORY 0${idx + 1}`}
            />

            <div className="mt-4 px-1 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg text-[#F4F2FF] group-hover:text-[#80CFFF] transition-colors">
                  {photo.caption || photo.placeholderTitle}
                </h2>
                <p className="text-xs text-[#B9B5D0]/75 mt-0.5">Tap to view</p>
              </div>
              <CosmicHeart variant={idx % 2 === 0 ? 'blue' : 'purple'} size={16} />
            </div>
          </motion.button>
        ))}
      </div>

      {/* Continue CTA */}
      <div className="text-center">
        <button
          type="button"
          onClick={() => advanceTo('personal-gift')}
          className="cosmic-button inline-flex items-center gap-3 px-9 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
        >
          <span>ONE MORE SURPRISE</span>
          <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
        </button>
      </div>

      {/* Fullscreen Viewer Modal */}
      <AnimatePresence>
        {activePhoto && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#080E2A]/95 backdrop-blur-xl flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Memory viewer"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close viewer"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-[#151839] border border-[#B9A0FF]/30 flex items-center justify-center text-[#F4F2FF] hover:text-[#80CFFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() =>
                setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length)
              }
              aria-label="Previous memory"
              className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-[#151839]/90 border border-[#B9A0FF]/25 flex items-center justify-center text-[#F4F2FF] hover:text-[#80CFFF] cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="w-full max-w-md cosmic-card rounded-2xl p-4 sm:p-5">
              <AssetImage
                src={activePhoto.asset?.signedUrl}
                alt={activePhoto.caption || activePhoto.placeholderTitle || 'Memory'}
                aspectRatioClass="aspect-[4/5]"
                placeholderTitle={activePhoto.placeholderTitle || 'Memory'}
                placeholderSubtitle={activePhoto.placeholderSubtitle}
                badgeText={activePhoto.placeholderDate || 'LUSU MEMORY'}
              />
              <div className="mt-4 text-center">
                <h3 className="font-display text-xl text-[#F4F2FF]">
                  {activePhoto.caption || activePhoto.placeholderTitle}
                </h3>
                <p className="text-xs text-[#B9B5D0] mt-1">
                  {selectedIndex + 1} of {photos.length}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedIndex((selectedIndex + 1) % photos.length)}
              aria-label="Next memory"
              className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-[#151839]/90 border border-[#B9A0FF]/25 flex items-center justify-center text-[#F4F2FF] hover:text-[#80CFFF] cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
