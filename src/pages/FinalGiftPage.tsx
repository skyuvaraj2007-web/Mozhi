import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { useJourney } from '../context/JourneyContext';

export const FinalGiftPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenFinalGift = () => {
    if (isOpening) return;
    setIsOpening(true);
    setTimeout(() => {
      advanceTo('final-password');
    }, 950);
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl mx-auto text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#151839] border border-[#B9A0FF]/30 mb-5"
        >
          <CosmicHeart variant="purple" size={14} />
          <span className="text-xs font-semibold tracking-widest uppercase text-[#B9A0FF]">
            FINAL CHAPTER
          </span>
        </motion.div>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] mb-4">
          Wait Mozhi... One Last Gift For You!
        </h1>
        <p className="text-base sm:text-lg text-[#B9B5D0] max-w-md leading-relaxed mb-10">
          Indha gift konjam special. Unakku mattum therinja oru secret irukku!
        </p>

        {/* Glowing Final Gift Box */}
        <div className="relative mb-10">
          <div
            className={`absolute -inset-8 rounded-full blur-2xl transition-all duration-700 ${
              isOpening
                ? 'bg-gradient-to-r from-[#80CFFF]/50 to-[#B9A0FF]/55 scale-125'
                : 'bg-[#5425A8]/40'
            }`}
          />
          <motion.div
            animate={isOpening ? { scale: 1.12, rotate: [0, -3, 3, 0] } : { y: [0, -8, 0] }}
            transition={isOpening ? { duration: 0.7 } : { duration: 3, repeat: Infinity }}
            onClick={handleOpenFinalGift}
            className="relative w-44 h-44 sm:w-52 sm:h-52 cursor-pointer flex items-center justify-center"
          >
            <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_16px_36px_rgba(128,97,217,0.45)]">
              <rect x="36" y="82" width="128" height="92" rx="12" fill="#151839" stroke="#80CFFF" strokeWidth="2" />
              <rect x="88" y="82" width="24" height="92" fill="#8061D9" />
              <g
                className="transition-all duration-700 origin-bottom-right"
                style={{
                  transform: isOpening ? 'translate(16px, -38px) rotate(18deg)' : 'translate(0, 0)',
                }}
              >
                <rect x="28" y="56" width="144" height="28" rx="8" fill="#5425A8" stroke="#B9A0FF" strokeWidth="2" />
                <rect x="88" y="56" width="24" height="28" fill="#80CFFF" />
                <circle cx="100" cy="48" r="12" fill="#80CFFF" />
              </g>
            </svg>
          </motion.div>
        </div>

        <button
          type="button"
          onClick={handleOpenFinalGift}
          disabled={isOpening}
          className="cosmic-button inline-flex items-center gap-3 px-9 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer disabled:opacity-70"
        >
          <Sparkles className="w-5 h-5 text-[#80CFFF]" />
          <span>{isOpening ? 'OPENING FINAL GIFT...' : 'OPEN YOUR FINAL GIFT'}</span>
          <ArrowRight className="w-5 h-5 text-[#B9A0FF]" />
        </button>
      </div>
    </section>
  );
};
