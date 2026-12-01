import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Gift, ImageIcon, Sparkles } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { useAudio } from '../context/AudioContext';
import { useJourney } from '../context/JourneyContext';
import { fetchSpecialGiftMessage } from '../services/assetService';

interface SpecialPhotoGiftPageProps {
  previewMode?: boolean;
  previewImageUrl?: string | null;
  previewMessage?: string;
  onPreviewContinue?: () => void;
}

export const SpecialPhotoGiftPage: React.FC<SpecialPhotoGiftPageProps> = ({
  previewMode = false,
  previewImageUrl,
  previewMessage,
  onPreviewContinue,
}) => {
  const { advanceTo } = useJourney();
  const { assets } = useAudio();

  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [loadedMessage, setLoadedMessage] = useState<string>('');
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (previewMode) return;
    let mounted = true;
    fetchSpecialGiftMessage()
      .then((msg) => {
        if (mounted) setLoadedMessage(msg);
      })
      .catch(() => {
        // Gracefully hide message if unavailable
      });
    return () => {
      mounted = false;
    };
  }, [previewMode]);

  const resolvedUrl = previewMode
    ? previewImageUrl ?? null
    : assets.FINAL_SPECIAL_PHOTO?.url ?? null;
  const resolvedMessage = (previewMode ? previewMessage ?? '' : loadedMessage).trim();

  const handleOpenGift = () => {
    if (isOpening || isOpened) return;
    setIsOpening(true);
    setTimeout(() => {
      setIsOpening(false);
      setIsOpened(true);
    }, 850);
  };

  const handleContinue = () => {
    if (previewMode) {
      onPreviewContinue?.();
      return;
    }
    advanceTo('constellation');
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 overflow-hidden">
      <div className="w-full max-w-2xl mx-auto text-center flex flex-col items-center">
        <AnimatePresence mode="wait">
          {!isOpened ? (
            <motion.div
              key="closed-special-gift"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#151839] border border-[#80CFFF]/25 mb-5">
                <CosmicHeart variant="blue" size={13} />
                <span className="text-xs font-semibold tracking-widest uppercase text-[#80CFFF]">
                  FOR MOZHI
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-[#F4F2FF] mb-8 leading-snug">
                A little something, made just for you...
              </h1>

              {/* Glowing Blue-Purple Gift Box */}
              <div className="relative mb-9">
                <div
                  className={`absolute -inset-8 rounded-full blur-2xl transition-all duration-700 ${
                    isOpening
                      ? 'bg-gradient-to-r from-[#80CFFF]/55 to-[#B9A0FF]/60 scale-125'
                      : 'bg-[#5425A8]/40'
                  }`}
                />

                <motion.div
                  animate={
                    isOpening
                      ? { scale: [1, 1.12, 1.04], rotate: [0, -4, 4, 0] }
                      : { y: [0, -8, 0] }
                  }
                  transition={
                    isOpening ? { duration: 0.7 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
                  }
                  onClick={handleOpenGift}
                  role="button"
                  tabIndex={0}
                  aria-label="Open your special photo gift"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleOpenGift();
                  }}
                  className="relative w-44 h-44 sm:w-52 sm:h-52 cursor-pointer flex items-center justify-center"
                >
                  <svg
                    viewBox="0 0 200 200"
                    className="w-full h-full drop-shadow-[0_18px_36px_rgba(128,97,217,0.45)]"
                  >
                    <defs>
                      <linearGradient id="specialGiftBody" x1="35" y1="80" x2="165" y2="175" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#5425A8" />
                        <stop offset="100%" stopColor="#101333" />
                      </linearGradient>
                    </defs>
                    <rect
                      x="36"
                      y="82"
                      width="128"
                      height="92"
                      rx="12"
                      fill="url(#specialGiftBody)"
                      stroke="#80CFFF"
                      strokeWidth="2"
                    />
                    <rect x="88" y="82" width="24" height="92" fill="#8061D9" />
                    <g
                      className="transition-all duration-700 origin-bottom-left"
                      style={{
                        transform: isOpening
                          ? 'translate(-14px, -40px) rotate(-20deg)'
                          : 'translate(0, 0)',
                      }}
                    >
                      <rect
                        x="28"
                        y="56"
                        width="144"
                        height="28"
                        rx="8"
                        fill="#8061D9"
                        stroke="#B9A0FF"
                        strokeWidth="2"
                      />
                      <rect x="88" y="56" width="24" height="28" fill="#80CFFF" />
                      <path d="M100 56 C82 32, 56 38, 68 56 Z" fill="#80CFFF" />
                      <path d="M100 56 C118 32, 144 38, 132 56 Z" fill="#B9A0FF" />
                    </g>
                  </svg>

                  {isOpening && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1.25 }}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <Sparkles className="w-12 h-12 text-[#80CFFF] animate-ping" />
                    </motion.div>
                  )}
                </motion.div>
              </div>

              <button
                type="button"
                onClick={handleOpenGift}
                disabled={isOpening}
                className="cosmic-button inline-flex items-center gap-3 px-9 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer disabled:opacity-70"
              >
                <Gift className="w-5 h-5 text-[#80CFFF]" />
                <span>{isOpening ? 'UNWRAPPING...' : 'OPEN YOUR GIFT'}</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="opened-special-gift"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="w-full flex flex-col items-center"
            >
              {/* Magical Particle Header */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#151839]/85 border border-[#B9A0FF]/30 mb-6"
              >
                <Sparkles className="w-4 h-4 text-[#80CFFF]" />
                <span className="text-xs font-semibold tracking-widest uppercase text-[#B9A0FF]">
                  A Little Something For You
                </span>
                <CosmicHeart variant="blue" size={13} />
              </motion.div>

              {/* Photo Reveal Card (Preserves Natural Aspect Ratio — No Cropping) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="cosmic-card rounded-2xl p-3 sm:p-5 w-full max-w-xl mb-7 border-[#B9A0FF]/30 shadow-[0_24px_60px_rgba(8,14,42,0.9)]"
              >
                {resolvedUrl && !imgError ? (
                  <div className="relative w-full rounded-xl overflow-hidden bg-[#080E2A] flex items-center justify-center">
                    {!imgLoaded && (
                      <div className="w-full h-64 flex items-center justify-center animate-pulse">
                        <Sparkles className="w-7 h-7 text-[#80CFFF] animate-spin" />
                      </div>
                    )}
                    <img
                      src={resolvedUrl}
                      alt="Special gift photograph for Mozhi"
                      onLoad={() => setImgLoaded(true)}
                      onError={() => setImgError(true)}
                      className={`w-full h-auto max-h-[70vh] object-contain mx-auto transition-opacity duration-500 ${
                        imgLoaded ? 'opacity-100' : 'opacity-0 absolute'
                      }`}
                    />
                  </div>
                ) : (
                  <div className="rounded-xl bg-[radial-gradient(circle_at_50%_25%,rgba(128,97,217,0.28)_0%,rgba(16,19,51,0.95)_70%)] border border-[#B9A0FF]/20 py-14 px-6 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-[#1A1D3D] border border-[#80CFFF]/30 flex items-center justify-center mb-4">
                      <ImageIcon className="w-7 h-7 text-[#80CFFF]" />
                    </div>
                    <p className="font-display text-xl text-[#F4F2FF] mb-1.5">
                      A Little Something Made Just For You
                    </p>
                    <p className="text-xs text-[#B9B5D0] max-w-xs">
                      This special photograph slot is ready — upload your image in the Admin
                      Panel&apos;s Special Gift Manager.
                    </p>
                  </div>
                )}
              </motion.div>

              {/* Admin-written multiline message (hidden gracefully if empty) */}
              {resolvedMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.45 }}
                  className="cosmic-card rounded-2xl px-6 py-6 sm:px-8 sm:py-7 max-w-xl w-full mb-8 border-[#80CFFF]/25"
                >
                  <p className="font-display text-lg sm:text-xl text-[#F4F2FF] leading-relaxed whitespace-pre-line">
                    {resolvedMessage}
                  </p>
                </motion.div>
              )}

              <motion.button
                type="button"
                onClick={handleContinue}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.65 }}
                className="cosmic-button inline-flex items-center gap-3 px-9 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
              >
                <span>CONTINUE</span>
                <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
