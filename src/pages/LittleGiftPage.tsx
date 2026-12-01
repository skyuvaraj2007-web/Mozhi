import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Gift, Sparkles } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { useJourney } from '../context/JourneyContext';

export const LittleGiftPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [isOpened, setIsOpened] = useState(false);

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg mx-auto text-center flex flex-col items-center">
        {/* 3D Animated Gift Box */}
        <div className="relative mb-8">
          <div
            className={`absolute -inset-6 rounded-full blur-2xl transition-all duration-700 ${
              isOpened
                ? 'bg-gradient-to-r from-[#80CFFF]/40 to-[#8061D9]/45 scale-110'
                : 'bg-[#5425A8]/35'
            }`}
          />

          <motion.div
            animate={
              isOpened
                ? { scale: [1, 1.08, 1], rotate: [0, -2, 2, 0] }
                : { y: [0, -8, 0] }
            }
            transition={
              isOpened
                ? { duration: 0.6 }
                : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
            }
            onClick={() => setIsOpened(true)}
            className="relative w-44 h-44 sm:w-52 sm:h-52 cursor-pointer flex items-center justify-center"
          >
            <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_16px_32px_rgba(8,14,42,0.85)]">
              <defs>
                <linearGradient id="giftBoxBody" x1="30" y1="75" x2="170" y2="175" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#5425A8" />
                  <stop offset="100%" stopColor="#1A1D3D" />
                </linearGradient>
                <linearGradient id="giftRibbon" x1="85" y1="40" x2="115" y2="175" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#80CFFF" />
                  <stop offset="100%" stopColor="#B9A0FF" />
                </linearGradient>
              </defs>

              {/* Box Base */}
              <rect x="38" y="82" width="124" height="92" rx="10" fill="url(#giftBoxBody)" stroke="#8061D9" strokeWidth="2" />
              {/* Vertical Ribbon */}
              <rect x="88" y="82" width="24" height="92" fill="url(#giftRibbon)" opacity="0.9" />

              {/* Box Lid (lifts & tilts when opened) */}
              <g
                className="transition-all duration-700 ease-out origin-bottom-left"
                style={{
                  transform: isOpened ? 'translate(-12px, -36px) rotate(-18deg)' : 'translate(0, 0) rotate(0deg)',
                }}
              >
                <rect x="30" y="58" width="140" height="28" rx="8" fill="#8061D9" stroke="#B9A0FF" strokeWidth="1.5" />
                <rect x="88" y="58" width="24" height="28" fill="#80CFFF" />
                {/* Bow */}
                <path
                  d="M100 58 C82 32, 56 38, 68 58 C78 58, 92 58, 100 58 Z"
                  fill="#80CFFF"
                />
                <path
                  d="M100 58 C118 32, 144 38, 132 58 C122 58, 108 58, 100 58 Z"
                  fill="#B9A0FF"
                />
              </g>
            </svg>

            {isOpened && (
              <motion.div
                initial={{ opacity: 0, scale: 0.4, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: -18 }}
                className="absolute top-2 flex items-center gap-2"
              >
                <CosmicHeart variant="blue" size={22} />
                <Sparkles className="w-6 h-6 text-[#B9A0FF]" />
                <CosmicHeart variant="purple" size={22} />
              </motion.div>
            )}
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          {!isOpened ? (
            <motion.div
              key="closed"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center"
            >
              <h1 className="font-display text-3xl sm:text-4xl text-[#F4F2FF] mb-3">
                A Little Surprise
              </h1>
              <p className="text-sm sm:text-base text-[#B9B5D0] mb-8">
                Tap the gift box to see what is inside.
              </p>
              <button
                type="button"
                onClick={() => setIsOpened(true)}
                className="cosmic-button inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
              >
                <Gift className="w-5 h-5 text-[#80CFFF]" />
                <span>OPEN YOUR GIFT</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="opened"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="cosmic-card rounded-2xl p-6 sm:p-8 flex flex-col items-center"
            >
              <p className="font-display text-xl sm:text-2xl text-[#F4F2FF] leading-relaxed mb-7">
                “Indha chinna world unakkaga mattum create pannadhu!”
              </p>
              <button
                type="button"
                onClick={() => advanceTo('balloon-game')}
                className="cosmic-button inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
              >
                <span>START OUR LITTLE JOURNEY</span>
                <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
