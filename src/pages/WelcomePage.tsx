import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, LockOpen, Sparkles } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { CinematicScene, VolumetricBeam } from '../components/transitions/CinematicCamera';
import { useJourney } from '../context/JourneyContext';

export const WelcomePage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    setTimeout(() => {
      advanceTo('birthday-key');
    }, 950);
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 overflow-hidden">
      <VolumetricBeam color="purple" />
      <CinematicScene shot="establishing" className="w-full max-w-xl mx-auto flex flex-col items-center text-center">
        {/* Top Tag */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#151839]/80 border border-[#80CFFF]/25 mb-6 shadow-[0_0_20px_rgba(128,207,255,0.15)]"
        >
          <span className="w-2 h-2 rounded-full bg-[#80CFFF] animate-ping" />
          <span className="text-[11px] font-semibold tracking-widest uppercase text-[#80CFFF]">
            Secret Transmission
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold text-[#F4F2FF] tracking-tight mb-3 drop-shadow-[0_0_24px_rgba(185,160,255,0.4)]"
        >
          Hey Mozhi...
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-base sm:text-lg text-[#B9B5D0] max-w-md leading-relaxed mb-10"
        >
          Someone has prepared something special for you.
        </motion.p>

        {/* Glowing Cosmic Envelope */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="relative w-full max-w-sm sm:max-w-md mb-10"
        >
          <div
            className={`absolute -inset-4 rounded-2xl bg-gradient-to-r from-[#5425A8]/35 via-[#80CFFF]/25 to-[#8061D9]/35 blur-2xl transition-opacity duration-700 ${
              isOpening ? 'opacity-100 scale-105' : 'opacity-70'
            }`}
          />

          <div
            onClick={handleOpen}
            role="button"
            tabIndex={0}
            aria-label="Open cosmic envelope"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleOpen();
            }}
            className="relative cosmic-card rounded-2xl p-6 sm:p-8 cursor-pointer group overflow-hidden"
          >
            <div className="relative w-full h-44 sm:h-52 flex items-center justify-center">
              <svg className="w-full h-full drop-shadow-xl" viewBox="0 0 320 200" fill="none">
                <rect x="20" y="24" width="280" height="156" rx="10" fill="#151839" stroke="#8061D9" strokeOpacity="0.3" />
                {/* Letter inside rising on open */}
                <g
                  className="transition-all duration-700 ease-out"
                  style={{
                    transform: isOpening ? 'translateY(-28px)' : 'translateY(14px)',
                    opacity: isOpening ? 1 : 0.25,
                  }}
                >
                  <rect x="52" y="34" width="216" height="128" rx="6" fill="#080E2A" stroke="#80CFFF" strokeOpacity="0.35" />
                  <line x1="80" y1="62" x2="240" y2="62" stroke="#B9A0FF" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="80" y1="84" x2="210" y2="84" stroke="#B9B5D0" strokeWidth="1.5" strokeOpacity="0.6" strokeLinecap="round" />
                  <line x1="80" y1="102" x2="225" y2="102" stroke="#B9B5D0" strokeWidth="1.5" strokeOpacity="0.6" strokeLinecap="round" />
                </g>

                {/* Envelope Folds */}
                <path d="M20 180 L135 96 L20 24 Z" fill="#1A1D3D" />
                <path d="M300 180 L185 96 L300 24 Z" fill="#1A1D3D" />
                <path d="M20 180 L160 92 L300 180 Z" fill="#242748" />

                {/* Top Flap */}
                <path
                  d="M20 24 L160 116 L300 24 Z"
                  fill="#2F3253"
                  className="transition-all duration-700 ease-in-out origin-top"
                  style={{
                    transform: isOpening ? 'rotateX(165deg)' : 'rotateX(0deg)',
                    opacity: isOpening ? 0.45 : 1,
                  }}
                />
              </svg>

              {/* Wax Crest Seal Y ♡ M */}
              <div
                className={`absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ${
                  isOpening ? 'scale-150 opacity-0' : 'group-hover:scale-105'
                }`}
              >
                <div className="absolute -inset-2 rounded-full bg-[#80CFFF]/25 blur-md animate-pulse" />
                <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-[#5425A8] via-[#8061D9] to-[#80CFFF]/80 flex flex-col items-center justify-center shadow-[0_0_24px_rgba(128,207,255,0.45)] border border-[#F4F2FF]/25">
                  <div className="flex items-center gap-1 font-display text-sm font-bold text-white">
                    <span>Y</span>
                    <CosmicHeart variant="blue" size={12} />
                    <span>M</span>
                  </div>
                  <span className="text-[8px] uppercase tracking-widest text-[#80CFFF]">LUSU</span>
                </div>
              </div>

              {isOpening && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <Sparkles className="w-10 h-10 text-[#80CFFF] animate-ping" />
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-center gap-2 text-[11px] tracking-widest uppercase text-[#B9B5D0]/80">
              <span className="w-1.5 h-1.5 rounded-full bg-[#80CFFF]" />
              <span>A Little Universe for Mozhi</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#B9A0FF]" />
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={isOpening}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="cosmic-button inline-flex items-center gap-3 px-9 py-4 rounded-full text-base font-semibold tracking-wide text-[#F4F2FF] cursor-pointer disabled:opacity-70"
        >
          <LockOpen className="w-5 h-5 text-[#80CFFF]" />
          <span>{isOpening ? 'OPENING...' : 'TAP TO OPEN'}</span>
          <ArrowRight className="w-5 h-5 text-[#B9A0FF]" />
        </motion.button>
      </CinematicScene>
    </section>
  );
};
