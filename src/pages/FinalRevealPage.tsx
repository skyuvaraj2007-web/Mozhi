import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { FireworksCanvas } from '../components/common/FireworksCanvas';
import { useJourney } from '../context/JourneyContext';

const GATHER_HEARTS = [
  { x: -120, y: -80, color: '#80CFFF' },
  { x: 120, y: -75, color: '#B9A0FF' },
  { x: -150, y: 20, color: '#8061D9' },
  { x: 150, y: 25, color: '#80CFFF' },
  { x: -95, y: 105, color: '#B9A0FF' },
  { x: 95, y: 100, color: '#8061D9' },
];

const BURST_POINTS = Array.from({ length: 16 }).map((_, idx) => {
  // Parametric heart curve for Stage 2 grand heart explosion
  const t = (Math.PI * 2 * idx) / 16;
  const hx = 16 * Math.pow(Math.sin(t), 3);
  const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  return {
    tx: hx * 11,
    ty: hy * 11,
    color: idx % 3 === 0 ? '#80CFFF' : idx % 3 === 1 ? '#B9A0FF' : '#8061D9',
    size: idx % 2 === 0 ? 15 : 11,
    desktopOnly: idx % 2 === 1,
  };
});

const MAIN_WORDS = ['I', 'LOVE', 'YOU', 'MOZHI'] as const;

export const FinalRevealPage: React.FC = () => {
  const { replayJourney } = useJourney();
  const [prefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [stageStep, setStageStep] = useState(() => (prefersReducedMotion ? 5 : 1));

  useEffect(() => {
    if (prefersReducedMotion || stageStep >= 5) return;
    const timer = window.setTimeout(() => {
      setStageStep((prev) => prev + 1);
    }, 850);
    return () => clearTimeout(timer);
  }, [stageStep, prefersReducedMotion]);

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-14 overflow-hidden">
      {/* Stage 4+: Grand Blue-Purple Fireworks */}
      {stageStep >= 4 && <FireworksCanvas active intensity="high" />}

      {/* Stage 1+: Subtle Central Awakening Light & Stars */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center" aria-hidden="true">
        <motion.div
          initial={{ scale: 0.4, opacity: 0.25 }}
          animate={{
            scale: stageStep >= 2 ? [1.2, 1.45, 1.25] : 1,
            opacity: stageStep >= 2 ? 0.65 : 0.4,
          }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full bg-[radial-gradient(circle,rgba(128,207,255,0.22)_0%,rgba(128,97,217,0.2)_45%,transparent_75%)] blur-2xl"
        />

        {/* Stage 2+: Cinematic Light Rays */}
        {stageStep >= 2 && !prefersReducedMotion && (
          <motion.div
            initial={{ opacity: 0, rotate: 0 }}
            animate={{ opacity: 0.22, rotate: 360 }}
            transition={{ opacity: { duration: 0.9 }, rotate: { duration: 36, repeat: Infinity, ease: 'linear' } }}
            className="absolute w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(128,207,255,0.28)_20deg,transparent_45deg,rgba(185,160,255,0.28)_110deg,transparent_140deg,rgba(128,97,217,0.25)_220deg,transparent_260deg)] blur-xl"
          />
        )}
      </div>

      <div className="relative z-30 max-w-3xl mx-auto text-center flex flex-col items-center">
        {/* Stage 1: Gathering Hearts -> Central Glowing Blue-Purple Heart */}
        <div className="relative mb-8 flex items-center justify-center">
          {stageStep === 1 &&
            !prefersReducedMotion &&
            GATHER_HEARTS.map((gh, idx) => (
              <motion.div
                key={`gather-${idx}`}
                initial={{ x: gh.x, y: gh.y, opacity: 0, scale: 0.5 }}
                animate={{ x: 0, y: 0, opacity: [0, 0.85, 0], scale: [0.5, 1, 0.3] }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="absolute pointer-events-none"
                aria-hidden="true"
              >
                <CosmicHeart variant={gh.color === '#80CFFF' ? 'blue' : 'purple'} size={16} />
              </motion.div>
            ))}

          {/* Stage 2: Grand Heart-Shaped Particle Burst */}
          {stageStep >= 2 &&
            !prefersReducedMotion &&
            BURST_POINTS.map((bp, idx) => (
              <motion.div
                key={`burst-${idx}`}
                initial={{ x: 0, y: 0, opacity: 0.95, scale: 0.3 }}
                animate={{ x: bp.tx, y: bp.ty, opacity: 0, scale: 1.1 }}
                transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
                className={`absolute pointer-events-none ${bp.desktopOnly ? 'hidden sm:block' : ''}`}
                aria-hidden="true"
              >
                <CosmicHeart variant={bp.color === '#80CFFF' ? 'blue' : 'purple'} size={bp.size} />
              </motion.div>
            ))}

          <motion.div
            animate={prefersReducedMotion ? undefined : { scale: [1, 1.1, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="relative"
          >
            <div className="absolute -inset-6 rounded-full bg-gradient-to-r from-[#80CFFF]/35 to-[#8061D9]/45 blur-2xl" />
            <CosmicHeart
              variant="gradient"
              size={84}
              className="relative drop-shadow-[0_0_28px_rgba(128,207,255,0.65)]"
            />
          </motion.div>
        </div>

        {/* Stage 3: Main Reveal — I LOVE YOU MOZHI (word-by-word) + FOREVER */}
        {stageStep >= 3 && (
          <div className="mb-6">
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#F4F2FF] mb-3 drop-shadow-[0_0_28px_rgba(185,160,255,0.55)] flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4">
              {MAIN_WORDS.map((word, idx) => (
                <motion.span
                  key={word}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : idx * 0.14 }}
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, letterSpacing: '0.5em' }}
              animate={{ opacity: 1, letterSpacing: '0.28em' }}
              transition={{ duration: 0.75, delay: prefersReducedMotion ? 0 : 0.45 }}
              className="text-xl sm:text-3xl font-semibold text-[#80CFFF] uppercase drop-shadow-[0_0_16px_rgba(128,207,255,0.5)]"
            >
              FOREVER
            </motion.p>
          </div>
        )}

        {/* Stage 4: Birthday Celebration — HAPPY BIRTHDAY! MOZHI! */}
        {stageStep >= 4 && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="mb-7"
          >
            <p className="font-display text-2xl sm:text-4xl text-[#B9A0FF] mb-1">
              HAPPY BIRTHDAY!
            </p>
            <p className="font-display text-3xl sm:text-5xl font-bold bg-gradient-to-r from-[#80CFFF] to-[#B9A0FF] bg-clip-text text-transparent">
              MOZHI!
            </p>
          </motion.div>
        )}

        {/* Stage 5: Final Identity — Y M + Closing Message + Replay */}
        {stageStep >= 5 && (
          <>
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="cosmic-card rounded-2xl px-8 py-6 mb-9 max-w-md w-full border-[#80CFFF]/30"
            >
              <div className="flex items-center justify-center gap-3 font-display text-2xl font-bold mb-2">
                <span className="text-[#B9A0FF] drop-shadow-[0_0_10px_rgba(185,160,255,0.5)]">Y</span>
                <CosmicHeart variant="blue" size={20} />
                <span className="text-[#80CFFF] drop-shadow-[0_0_10px_rgba(128,207,255,0.5)]">M</span>
              </div>
              <p className="text-sm sm:text-base text-[#B9B5D0] leading-relaxed">
                Forever a special part of my little universe.
              </p>
            </motion.div>

            <motion.button
              type="button"
              onClick={replayJourney}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="cosmic-button inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
            >
              <RotateCcw className="w-5 h-5 text-[#80CFFF]" />
              <span>REPLAY OUR JOURNEY</span>
            </motion.button>
          </>
        )}
      </div>
    </section>
  );
};
