import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { FireworksCanvas } from '../components/common/FireworksCanvas';
import { useJourney } from '../context/JourneyContext';

export const FinalRevealPage: React.FC = () => {
  const { replayJourney } = useJourney();
  const [stageStep, setStageStep] = useState(1);

  useEffect(() => {
    if (stageStep >= 5) return;
    const timer = window.setTimeout(() => {
      setStageStep((prev) => prev + 1);
    }, 950);
    return () => clearTimeout(timer);
  }, [stageStep]);

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-14 overflow-hidden">
      <FireworksCanvas active intensity="high" />

      <div className="relative z-30 max-w-3xl mx-auto text-center flex flex-col items-center">
        {/* Glowing Blue-Purple Heart */}
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="mb-8 relative"
        >
          <div className="absolute -inset-6 rounded-full bg-gradient-to-r from-[#80CFFF]/35 to-[#8061D9]/45 blur-2xl" />
          <CosmicHeart
            variant="gradient"
            size={84}
            className="relative drop-shadow-[0_0_28px_rgba(128,207,255,0.65)]"
          />
        </motion.div>

        {/* Stage 1: I LOVE YOU MOZHI */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#F4F2FF] mb-3 drop-shadow-[0_0_28px_rgba(185,160,255,0.5)]"
        >
          I LOVE YOU MOZHI
        </motion.h1>

        {/* Stage 2: FOREVER */}
        {stageStep >= 2 && (
          <motion.p
            initial={{ opacity: 0, letterSpacing: '0.5em' }}
            animate={{ opacity: 1, letterSpacing: '0.28em' }}
            transition={{ duration: 0.8 }}
            className="text-xl sm:text-3xl font-semibold text-[#80CFFF] uppercase mb-6"
          >
            FOREVER
          </motion.p>
        )}

        {/* Stage 3: HAPPY BIRTHDAY! MOZHI! */}
        {stageStep >= 3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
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

        {/* Stage 4: Special Identity Y M & Closing Message */}
        {stageStep >= 4 && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="cosmic-card rounded-2xl px-8 py-6 mb-9 max-w-md w-full"
          >
            <div className="flex items-center justify-center gap-3 font-display text-2xl font-bold mb-2">
              <span className="text-[#B9A0FF]">Y</span>
              <CosmicHeart variant="blue" size={20} />
              <span className="text-[#80CFFF]">M</span>
            </div>
            <p className="text-sm sm:text-base text-[#B9B5D0] leading-relaxed">
              Forever a special part of my little universe.
            </p>
          </motion.div>
        )}

        {/* Stage 5: Replay CTA */}
        {stageStep >= 5 && (
          <motion.button
            type="button"
            onClick={replayJourney}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="cosmic-button inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
          >
            <RotateCcw className="w-5 h-5 text-[#80CFFF]" />
            <span>REPLAY OUR JOURNEY</span>
          </motion.button>
        )}
      </div>
    </section>
  );
};
