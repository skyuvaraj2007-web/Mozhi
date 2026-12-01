import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BALLOON_MESSAGES } from '../config/assets';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { useJourney } from '../context/JourneyContext';

const BALLOON_STYLES = [
  { gradient: 'from-[#80CFFF] to-[#04729E]', glow: 'rgba(128,207,255,0.45)', delay: 0 },
  { gradient: 'from-[#B9A0FF] to-[#5425A8]', glow: 'rgba(185,160,255,0.45)', delay: 0.3 },
  { gradient: 'from-[#8061D9] to-[#5425A8]', glow: 'rgba(128,97,217,0.45)', delay: 0.6 },
  { gradient: 'from-[#80CFFF] to-[#8061D9]', glow: 'rgba(128,207,255,0.4)', delay: 0.2 },
  { gradient: 'from-[#B9A0FF] to-[#8061D9]', glow: 'rgba(185,160,255,0.45)', delay: 0.5 },
  { gradient: 'from-[#80CFFF] to-[#04729E]', glow: 'rgba(128,207,255,0.45)', delay: 0.8 },
  { gradient: 'from-[#8061D9] to-[#5425A8]', glow: 'rgba(128,97,217,0.45)', delay: 0.1 },
  { gradient: 'from-[#B9A0FF] to-[#5425A8]', glow: 'rgba(185,160,255,0.45)', delay: 0.4 },
  { gradient: 'from-[#80CFFF] to-[#8061D9]', glow: 'rgba(128,207,255,0.4)', delay: 0.7 },
  { gradient: 'from-[#B9A0FF] to-[#8061D9]', glow: 'rgba(185,160,255,0.45)', delay: 0.9 },
];

export const BalloonGamePage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [poppedIds, setPoppedIds] = useState<number[]>([]);
  const [lastMessage, setLastMessage] = useState<string | null>(null);

  const totalBalloons = BALLOON_MESSAGES.length; // 10
  const poppedCount = poppedIds.length;
  const allPopped = poppedCount === totalBalloons;

  const handlePop = (index: number) => {
    setPoppedIds((prev) => {
      if (prev.includes(index)) return prev; // Prevent duplicate pop events
      return [...prev, index];
    });
    setLastMessage(BALLOON_MESSAGES[index]);
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl mx-auto text-center">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F2FF] mb-2">
          Pop Every Starlight Balloon!
        </h1>
        <p className="text-sm sm:text-base text-[#B9B5D0] mb-5">
          Tap each blue &amp; purple balloon to uncover a little note.
        </p>

        {/* Progress Counter */}
        <div
          className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-[#151839] border border-[#80CFFF]/30 mb-6"
          aria-live="polite"
        >
          <CosmicHeart variant="blue" size={14} />
          <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#80CFFF]">
            {poppedCount} / {totalBalloons} BALLOONS POPPED
          </span>
        </div>

        {/* Latest Revealed Message Banner */}
        <div className="min-h-[64px] flex items-center justify-center mb-6">
          <AnimatePresence mode="wait">
            {lastMessage && (
              <motion.div
                key={lastMessage}
                initial={{ opacity: 0, scale: 0.92, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="cosmic-card px-6 py-3 rounded-xl inline-flex items-center gap-2.5 border-[#80CFFF]/30"
              >
                <Sparkles className="w-4 h-4 text-[#80CFFF] shrink-0" />
                <span className="text-sm sm:text-base font-medium text-[#F4F2FF]">
                  {lastMessage}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 10 Balloons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-5 sm:gap-6 max-w-3xl mx-auto mb-10">
          {BALLOON_MESSAGES.map((msg, idx) => {
            const isPopped = poppedIds.includes(idx);
            const style = BALLOON_STYLES[idx];

            return (
              <div key={idx} className="flex flex-col items-center justify-center min-h-[140px]">
                {!isPopped ? (
                  <motion.button
                    type="button"
                    onClick={() => handlePop(idx)}
                    aria-label={`Pop balloon ${idx + 1}`}
                    animate={{ y: [0, -10, 0] }}
                    transition={{
                      duration: 2.8 + (idx % 3) * 0.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: style.delay,
                    }}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.9 }}
                    className="group relative flex flex-col items-center cursor-pointer focus:outline-none touch-manipulation"
                  >
                    <div
                      className={`w-20 h-24 sm:w-22 sm:h-26 rounded-[50%_50%_50%_50%/45%_45%_55%_55%] bg-gradient-to-br ${style.gradient} relative flex items-center justify-center border border-white/20`}
                      style={{ boxShadow: `0 8px 24px ${style.glow}` }}
                    >
                      <div className="absolute top-3 left-3.5 w-3.5 h-6 rounded-full bg-white/30 rotate-[-20deg]" />
                      <span className="font-display text-sm font-bold text-white/90">
                        {idx + 1}
                      </span>
                    </div>
                    {/* Balloon Knot & String */}
                    <div className="w-2.5 h-2 bg-[#B9A0FF] rotate-45 -mt-1 rounded-xs" />
                    <div className="w-px h-8 bg-gradient-to-b from-[#B9A0FF]/60 to-transparent" />
                  </motion.button>
                ) : (
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="cosmic-card rounded-xl p-3 w-full h-full flex flex-col items-center justify-center text-center border-[#8061D9]/35"
                  >
                    <CosmicHeart variant={idx % 2 === 0 ? 'blue' : 'purple'} size={14} className="mb-1.5" />
                    <p className="text-xs text-[#F4F2FF] leading-snug">{msg}</p>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* Completion State */}
        {allPopped && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="cosmic-card rounded-2xl p-6 sm:p-8 max-w-md mx-auto flex flex-col items-center"
          >
            <h2 className="font-display text-2xl sm:text-3xl text-[#80CFFF] mb-5">
              YAYYY! You found something special!
            </h2>
            <button
              type="button"
              onClick={() => advanceTo('memories')}
              className="cosmic-button inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
            >
              <span>FIND YOUR GIFT</span>
              <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
};
