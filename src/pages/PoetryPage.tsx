import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Moon } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { TAMIL_POEM_LINES } from '../config/assets';
import { useJourney } from '../context/JourneyContext';

export const PoetryPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [visibleLines, setVisibleLines] = useState(1);

  useEffect(() => {
    if (visibleLines >= TAMIL_POEM_LINES.length) return;
    const timer = window.setTimeout(() => {
      setVisibleLines((prev) => prev + 1);
    }, 950);
    return () => clearTimeout(timer);
  }, [visibleLines]);

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl mx-auto text-center">
        {/* Glowing Moon */}
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#151839] border border-[#B9A0FF]/30 flex items-center justify-center shadow-[0_0_32px_rgba(185,160,255,0.3)]">
          <Moon className="w-7 h-7 text-[#B9A0FF]" />
        </div>

        <h1 className="font-tamil text-xl sm:text-3xl font-semibold text-[#80CFFF] leading-relaxed mb-8">
          சில உணர்வுகள் வார்த்தைகளால் சொல்ல முடியாது...
        </h1>

        <div className="cosmic-card rounded-2xl p-7 sm:p-10 mb-10 space-y-4">
          {TAMIL_POEM_LINES.map((line, idx) => {
            const isShown = idx < visibleLines;
            return (
              <motion.p
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={isShown ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.7 }}
                className="font-tamil text-lg sm:text-2xl text-[#F4F2FF] leading-loose tracking-wide"
              >
                {line}
              </motion.p>
            );
          })}

          <div className="pt-4 flex items-center justify-center gap-2">
            <CosmicHeart variant="blue" size={16} />
            <CosmicHeart variant="purple" size={16} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => advanceTo('secret-messages')}
          className="cosmic-button inline-flex items-center gap-3 px-9 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
        >
          <span>READ ONE MORE SECRET</span>
          <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
        </button>
      </div>
    </section>
  );
};
