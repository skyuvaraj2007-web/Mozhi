import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { FireworksCanvas } from '../components/common/FireworksCanvas';
import { useJourney } from '../context/JourneyContext';

export const BirthdayRevealPage: React.FC = () => {
  const { advanceTo } = useJourney();

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 overflow-hidden">
      <FireworksCanvas active intensity="normal" />

      <div className="relative z-30 max-w-2xl mx-auto text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#151839]/80 border border-[#B9A0FF]/30 mb-6"
        >
          <Sparkles className="w-4 h-4 text-[#80CFFF]" />
          <span className="text-xs font-semibold tracking-widest uppercase text-[#B9A0FF]">
            02 December
          </span>
          <CosmicHeart variant="blue" size={13} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#F4F2FF] mb-2 drop-shadow-[0_0_32px_rgba(128,97,217,0.55)]"
        >
          HAPPY BIRTHDAY
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="font-display text-5xl sm:text-7xl md:text-8xl font-bold bg-gradient-to-r from-[#80CFFF] via-[#B9A0FF] to-[#8061D9] bg-clip-text text-transparent mb-6 pb-1"
        >
          MOZHI!
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="text-base sm:text-xl text-[#B9B5D0] max-w-md leading-relaxed mb-10"
        >
          Today, this little universe belongs to you.
        </motion.p>

        <motion.button
          type="button"
          onClick={() => advanceTo('little-gift')}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75 }}
          className="cosmic-button inline-flex items-center gap-3 px-9 py-4 rounded-full text-base font-semibold tracking-wide text-[#F4F2FF] cursor-pointer"
        >
          <span>LITTLE SURPRISE</span>
          <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
        </motion.button>
      </div>
    </section>
  );
};
