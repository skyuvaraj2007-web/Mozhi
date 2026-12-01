import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { CosmicHeart } from '../common/CosmicHeart';
import { use2DMotionControl } from '../scenes/Atmosphere2D';
import { CountdownGalaxyLayer, FloatingHeartsLayer } from './CountdownSceneLayers';

interface BirthdaySplash19Props {
  splashElapsedMs: number;
}

/**
 * 8-second 19th birthday splash screen displayed at 12:00:10 AM – 12:00:17 AM IST
 * before entering Screen 01 WelcomePage.
 */
export const BirthdaySplash19: React.FC<BirthdaySplash19Props> = ({ splashElapsedMs }) => {
  const { shouldAnimate } = use2DMotionControl();
  const fadeOutNearEnd = splashElapsedMs > 6800;

  return (
    <motion.section
      data-testid="birthday-splash-19"
      initial={shouldAnimate ? { opacity: 0 } : false}
      animate={{ opacity: fadeOutNearEnd ? 0.15 : 1 }}
      transition={{ duration: 0.9, ease: 'easeInOut' }}
      className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center px-6 text-center select-none"
    >
      <CountdownGalaxyLayer shouldAnimate={shouldAnimate} />
      <FloatingHeartsLayer shouldAnimate={shouldAnimate} />

      <motion.div
        initial={shouldAnimate ? { opacity: 0, scale: 0.9, y: 18 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-2xl mx-auto flex flex-col items-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#101333]/80 border border-[#80CFFF]/35 mb-6 shadow-[0_0_24px_rgba(128,207,255,0.25)]">
          <Sparkles className="w-4 h-4 text-[#80CFFF]" />
          <span className="text-xs font-semibold tracking-[0.28em] uppercase text-[#B9A0FF]">
            HAPPY 19TH BIRTHDAY, MOZHI
          </span>
        </div>

        <div className="mb-4 flex items-center justify-center gap-3">
          <CosmicHeart variant="blue" size={22} />
          <span className="font-display text-6xl sm:text-8xl font-bold bg-gradient-to-b from-[#F4F2FF] via-[#80CFFF] to-[#B9A0FF] bg-clip-text text-transparent drop-shadow-[0_0_32px_rgba(128,207,255,0.75)]">
            19
          </span>
          <CosmicHeart variant="purple" size={22} />
        </div>

        <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-wider text-[#F4F2FF] drop-shadow-[0_0_26px_rgba(185,160,255,0.65)] leading-tight">
          19 CHEERS &amp; MILES TO GO AHEAD
        </h1>

        <div className="mt-6 h-px w-48 bg-gradient-to-r from-transparent via-[#80CFFF] to-transparent" />
        <p className="mt-4 text-xs sm:text-sm tracking-[0.25em] uppercase text-[#B9B5D0]">
          Entering your little universe...
        </p>
      </motion.div>
    </motion.section>
  );
};
