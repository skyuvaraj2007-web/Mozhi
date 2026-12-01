import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Coffee } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { useJourney } from '../context/JourneyContext';

export const TeaCornerPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl mx-auto text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#151839] border border-[#80CFFF]/25 mb-4">
          <Coffee className="w-3.5 h-3.5 text-[#80CFFF]" />
          <span className="text-xs font-semibold tracking-widest uppercase text-[#80CFFF]">
            TEA TIME
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] mb-3">
          THE TEA LOVER&apos;S CORNER
        </h1>
        <p className="text-sm sm:text-base text-[#B9B5D0] mb-10">
          Specially made for my favourite tea lover!
        </p>

        {/* Steaming SVG Tea Cup */}
        <div
          onClick={() => setRevealed(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setRevealed(true);
          }}
          aria-label="Tap the steaming tea cup"
          className="relative w-52 h-52 flex flex-col items-center justify-center cursor-pointer mb-8 group"
        >
          {/* Steam Wisps */}
          <div className="flex gap-4 mb-1">
            <div className="w-2 h-8 rounded-full bg-gradient-to-t from-[#80CFFF]/50 to-transparent blur-[2px] animate-steam-1" />
            <div className="w-2.5 h-10 rounded-full bg-gradient-to-t from-[#B9A0FF]/55 to-transparent blur-[2px] animate-steam-2" />
            <div className="w-2 h-8 rounded-full bg-gradient-to-t from-[#80CFFF]/50 to-transparent blur-[2px] animate-steam-3" />
          </div>

          <svg viewBox="0 0 180 120" className="w-44 h-32 drop-shadow-[0_12px_28px_rgba(128,207,255,0.25)] group-hover:scale-105 transition-transform">
            <defs>
              <linearGradient id="cupGrad" x1="35" y1="20" x2="135" y2="100" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8061D9" />
                <stop offset="100%" stopColor="#1A1D3D" />
              </linearGradient>
            </defs>
            {/* Saucer */}
            <ellipse cx="85" cy="104" rx="64" ry="10" fill="#242748" stroke="#80CFFF" strokeOpacity="0.35" strokeWidth="1.5" />
            {/* Handle */}
            <path d="M132 38 C158 38, 158 78, 128 78" fill="none" stroke="#B9A0FF" strokeWidth="7" strokeLinecap="round" />
            {/* Cup Body */}
            <path d="M36 30 H134 V64 C134 90, 112 100, 85 100 C58 100, 36 90, 36 64 Z" fill="url(#cupGrad)" stroke="#B9A0FF" strokeWidth="2" />
            {/* Tea Liquid */}
            <ellipse cx="85" cy="30" rx="49" ry="9" fill="#5425A8" stroke="#80CFFF" strokeOpacity="0.5" strokeWidth="1.5" />
            {/* Heart on Cup */}
            <path
              d="M85 75 C85 75 73 67 73 59 C73 55 76 52 80 52 C82.5 52 84.2 53.5 85 55 C85.8 53.5 87.5 52 90 52 C94 52 97 55 97 59 C97 67 85 75 85 75 Z"
              fill="#80CFFF"
            />
          </svg>
        </div>

        {!revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="cosmic-button inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
          >
            <span>TAP FOR A WARM SIP</span>
            <CosmicHeart variant="blue" size={16} />
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="cosmic-card rounded-2xl p-6 sm:p-8 w-full space-y-4"
          >
            <p className="font-display text-xl sm:text-2xl text-[#F4F2FF] leading-relaxed">
              “Enna nadanthaalum, un tea love mattum maarakoodathu!”
            </p>
            <p className="text-base text-[#80CFFF] font-medium">
              “Tea illama un day complete aaguma, LUSU?”
            </p>
            <div className="pt-3">
              <button
                type="button"
                onClick={() => advanceTo('nicknames')}
                className="cosmic-button inline-flex items-center gap-3 px-8 py-3.5 rounded-full font-semibold text-sm sm:text-base text-[#F4F2FF] cursor-pointer"
              >
                <span>CONTINUE</span>
                <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
