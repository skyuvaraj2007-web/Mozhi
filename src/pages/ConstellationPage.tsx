import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import constellationBg from '../assets/scenes/constellation-bg.jpg';
import { CosmicHeart } from '../components/common/CosmicHeart';
import {
  DriftingFirefliesLayer,
  LakeReflectionShimmer,
  SoftNebulaPulse,
  TwinklingStarsLayer,
  use2DMotionControl,
} from '../components/scenes/Atmosphere2D';
import { useJourney } from '../context/JourneyContext';

export interface ConstellationStar {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  color: '#80CFFF' | '#B9A0FF' | '#8061D9';
  title: string;
  message: string;
}

// 7 stars positioned to match the top-left reference constellation arc
export const CONSTELLATION_STARS: readonly ConstellationStar[] = [
  {
    id: 'star-1',
    label: 'Star 1',
    xPct: 29,
    yPct: 33,
    color: '#80CFFF',
    title: 'Our First Adventure',
    message: 'Together, we explore the universe of happiness.',
  },
  {
    id: 'star-2',
    label: 'Star 2',
    xPct: 39,
    yPct: 24,
    color: '#B9A0FF',
    title: 'Midnight Laughter',
    message: 'Your laugh is still my favourite sound in the whole galaxy.',
  },
  {
    id: 'star-3',
    label: 'Star 3',
    xPct: 45,
    yPct: 38,
    color: '#80CFFF',
    title: 'Warm Tea Moments',
    message: 'Even an ordinary evening feels magical with a cup of tea and you.',
  },
  {
    id: 'star-4',
    label: 'Star 4',
    xPct: 53,
    yPct: 30,
    color: '#B9A0FF',
    title: 'Little LUSU',
    message: 'Only we know the joy behind every silly nickname.',
  },
  {
    id: 'star-5',
    label: 'Star 5',
    xPct: 62,
    yPct: 28,
    color: '#80CFFF',
    title: 'Heart Anchor',
    message: 'No matter how far the stars are, my heart always points back to you.',
  },
  {
    id: 'star-6',
    label: 'Star 6',
    xPct: 56,
    yPct: 44,
    color: '#8061D9',
    title: 'Quiet Poetry',
    message: 'Some feelings live beyond words, glowing softly between us.',
  },
  {
    id: 'star-7',
    label: 'Star 7',
    xPct: 35,
    yPct: 40,
    color: '#80CFFF',
    title: 'Forever Star',
    message: 'Connected across time, memories, and every birthday to come.',
  },
] as const;

const CONSTELLATION_EDGES: readonly [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 0],
];

export const ConstellationPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const { shouldAnimate } = use2DMotionControl();
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [selectedStar, setSelectedStar] = useState<ConstellationStar | null>(null);

  const totalStars = CONSTELLATION_STARS.length;
  const discoveredCount = discoveredIds.length;
  const allDiscovered = discoveredCount === totalStars;

  const handleStarClick = (star: ConstellationStar) => {
    setSelectedStar(star);
    setDiscoveredIds((prev) => (prev.includes(star.id) ? prev : [...prev, star.id]));
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between px-4 sm:px-8 py-6 sm:py-8">
      {/* Layer 1: Realistic 2D Painted Nighttime Mountain Lake Background */}
      <motion.div
        aria-hidden="true"
        animate={shouldAnimate ? { scale: [1.02, 1.05, 1.02], x: [0, -8, 0] } : undefined}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed inset-0 z-0 pointer-events-none"
      >
        <img
          src={constellationBg}
          alt=""
          className="w-full h-full object-cover object-center select-none"
        />
        <div className="absolute inset-0 bg-[#080E2A]/20" />
      </motion.div>

      {/* Layer 2: Independent 2D Atmospheric Animations */}
      <div className="fixed inset-0 z-[1] pointer-events-none">
        <SoftNebulaPulse shouldAnimate={shouldAnimate} />
        <TwinklingStarsLayer shouldAnimate={shouldAnimate} />
        <LakeReflectionShimmer shouldAnimate={shouldAnimate} />
        <DriftingFirefliesLayer shouldAnimate={shouldAnimate} tint="mixed" />

        {/* Warm Lantern Pulsing Glow on Bottom-Left Rocks */}
        <motion.div
          animate={shouldAnimate ? { opacity: [0.45, 0.82, 0.45], scale: [0.95, 1.08, 0.95] } : undefined}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[7%] bottom-[13%] w-32 h-32 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(255, 186, 102, 0.45), transparent 70%)',
            mixBlendMode: 'screen',
          }}
        />
      </div>

      {/* Layer 3: Interactive 2D Constellation SVG Lines & 7 Stars */}
      <div className="fixed inset-0 z-[5] pointer-events-none">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          {CONSTELLATION_EDGES.map(([fromIdx, toIdx], idx) => {
            const from = CONSTELLATION_STARS[fromIdx];
            const to = CONSTELLATION_STARS[toIdx];
            const bothDiscovered =
              discoveredIds.includes(from.id) && discoveredIds.includes(to.id);
            return (
              <g key={`${from.id}-${to.id}-${idx}`}>
                {/* Faint guide thread */}
                <line
                  x1={from.xPct}
                  y1={from.yPct}
                  x2={to.xPct}
                  y2={to.yPct}
                  stroke="#80CFFF"
                  strokeOpacity="0.22"
                  strokeWidth="0.18"
                />
                {/* Animated glowing stroke when both stars are discovered */}
                {bothDiscovered && (
                  <motion.line
                    x1={from.xPct}
                    y1={from.yPct}
                    x2={to.xPct}
                    y2={to.yPct}
                    stroke="#C7EEFF"
                    strokeOpacity="0.92"
                    strokeWidth="0.34"
                    initial={shouldAnimate ? { pathLength: 0, opacity: 0 } : false}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.75, ease: 'easeOut' }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {CONSTELLATION_STARS.map((star, idx) => {
          const isDiscovered = discoveredIds.includes(star.id);
          const isSelected = selectedStar?.id === star.id;

          return (
            <motion.button
              key={star.id}
              type="button"
              onClick={() => handleStarClick(star)}
              aria-label={`Discover ${star.label}: ${star.title}`}
              style={{ left: `${star.xPct}%`, top: `${star.yPct}%` }}
              initial={shouldAnimate ? { opacity: 0, scale: 0.4 } : false}
              animate={{ opacity: 1, scale: isSelected ? 1.25 : 1 }}
              transition={{ delay: idx * 0.12, duration: 0.55 }}
              className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 p-3 cursor-pointer group focus:outline-none touch-manipulation"
            >
              {/* Soft expanding glow burst on discovery/selection */}
              {(isDiscovered || isSelected) && (
                <motion.span
                  initial={{ scale: 0.7, opacity: 0.8 }}
                  animate={
                    shouldAnimate
                      ? { scale: [1, 1.85, 1.3], opacity: [0.7, 0.2, 0.55] }
                      : { scale: 1.35, opacity: 0.5 }
                  }
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-1 rounded-full pointer-events-none"
                  style={{
                    background: `radial-gradient(circle, ${star.color}88, transparent 70%)`,
                  }}
                />
              )}

              {/* 4-point star glow core */}
              <motion.span
                animate={
                  shouldAnimate
                    ? { opacity: [0.82, 1, 0.82], scale: [1, 1.12, 1] }
                    : undefined
                }
                transition={{ duration: 2.4 + idx * 0.2, repeat: Infinity, ease: 'easeInOut' }}
                className="relative flex items-center justify-center w-6 h-6 rounded-full"
                style={{
                  boxShadow: isDiscovered
                    ? `0 0 24px ${star.color}, 0 0 42px #FFFFFFAA`
                    : `0 0 14px ${star.color}CC`,
                }}
              >
                <Star
                  className="w-5 h-5 transition-transform group-hover:scale-125"
                  style={{
                    color: '#F4F2FF',
                    fill: isDiscovered ? '#FFFFFF' : star.color,
                  }}
                />
              </motion.span>
            </motion.button>
          );
        })}
      </div>

      {/* Top Center Heading (exact Top-Left reference composition) */}
      <header className="relative z-10 pointer-events-none text-center max-w-xl mx-auto pt-1">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] drop-shadow-[0_2px_18px_rgba(8,14,42,0.85)]">
          Interactive Constellation
        </h1>
        <div className="mt-1.5 flex items-center justify-center gap-3 text-xs sm:text-sm text-[#B9B5D0]">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#80CFFF]/70" />
          <span>Discover the 7 stars of our bond</span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#80CFFF]/70" />
        </div>
      </header>

      {/* Right-Side Translucent Dark-Glass Message Card */}
      <div className="relative z-10 flex-1 flex items-center justify-end pointer-events-none my-4">
        <AnimatePresence mode="wait">
          {selectedStar && (
            <motion.aside
              key={selectedStar.id}
              initial={shouldAnimate ? { opacity: 0, x: 24, scale: 0.96 } : false}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="pointer-events-auto relative w-full max-w-[270px] sm:max-w-[295px] rounded-2xl px-6 py-6 text-center bg-[#080E2A]/62 backdrop-blur-xl border border-[#B9A0FF]/45 shadow-[0_0_32px_rgba(128,97,217,0.28)]"
            >
              <div className="flex justify-center -mt-9 mb-3">
                <div className="w-8 h-8 rounded-full bg-[#101333]/90 border border-[#80CFFF]/60 flex items-center justify-center shadow-[0_0_16px_rgba(128,207,255,0.65)]">
                  <Star className="w-4 h-4 text-[#80CFFF] fill-[#80CFFF]" />
                </div>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F4F2FF] mb-2">
                {selectedStar.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#B9B5D0] leading-relaxed mb-4">
                {selectedStar.message}
              </p>
              <div className="flex justify-center">
                <CosmicHeart variant="purple" size={16} />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Center Progress Pill + Completion */}
      <div className="relative z-10 flex flex-col items-center gap-3 max-w-xl w-full mx-auto pointer-events-none">
        {allDiscovered && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-auto rounded-2xl px-6 py-4 text-center flex flex-col items-center bg-[#080E2A]/80 backdrop-blur-xl border border-[#B9A0FF]/45 shadow-[0_0_36px_rgba(185,160,255,0.3)]"
          >
            <p className="font-display text-lg text-[#80CFFF] mb-3">
              Our constellation is complete, Mozhi!
            </p>
            <button
              type="button"
              onClick={() => advanceTo('treasure-hunt')}
              className="cosmic-button inline-flex items-center gap-2.5 px-7 py-3 rounded-full font-semibold text-sm text-[#F4F2FF] cursor-pointer"
            >
              <span>CONTINUE</span>
              <ArrowRight className="w-4 h-4 text-[#80CFFF]" />
            </button>
          </motion.div>
        )}

        <div
          className="pointer-events-auto inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#080E2A]/72 backdrop-blur-md border border-[#B9A0FF]/40 shadow-[0_0_24px_rgba(128,97,217,0.28)]"
          aria-live="polite"
        >
          <Star className="w-3.5 h-3.5 text-[#B9A0FF] fill-[#B9A0FF]" />
          <span className="text-xs sm:text-sm font-medium text-[#F4F2FF]">
            {discoveredCount} / {totalStars} Stars Discovered
          </span>
        </div>
      </div>
    </section>
  );
};
