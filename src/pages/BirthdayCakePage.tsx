import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, Sparkles } from 'lucide-react';
import { FireworksCanvas } from '../components/common/FireworksCanvas';
import { useJourney } from '../context/JourneyContext';

const CANDLE_COUNT = 5;

export const BirthdayCakePage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [litCandles, setLitCandles] = useState<number[]>([]);

  const toggleCandle = (idx: number) => {
    setLitCandles((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const allLit = litCandles.length === CANDLE_COUNT;

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 overflow-hidden">
      {allLit && <FireworksCanvas active intensity="normal" />}

      <div className="relative z-30 w-full max-w-xl mx-auto text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#151839] border border-[#80CFFF]/25 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#80CFFF]" />
          <span className="text-xs font-semibold tracking-widest uppercase text-[#80CFFF]">
            MAKE A WISH
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] mb-3">
          One More Birthday Moment!
        </h1>
        <p className="text-sm sm:text-base text-[#B9B5D0] mb-10">
          Tap each candle on the cake to light it up ({litCandles.length} / {CANDLE_COUNT})
        </p>

        {/* Three-Layer Blue-Purple Birthday Cake */}
        <div className="relative flex flex-col items-center mb-10 select-none">
          {/* Candles Row */}
          <div className="flex items-end justify-center gap-4 sm:gap-6 mb-[-6px] z-10">
            {Array.from({ length: CANDLE_COUNT }).map((_, idx) => {
              const isLit = litCandles.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleCandle(idx)}
                  aria-label={isLit ? `Candle ${idx + 1} lit` : `Light candle ${idx + 1}`}
                  className="flex flex-col items-center cursor-pointer group focus:outline-none touch-manipulation"
                >
                  {/* Flame */}
                  <div className="h-7 flex items-end justify-center mb-1">
                    {isLit ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: [1, 1.15, 1] }}
                        transition={{ duration: 0.9, repeat: Infinity }}
                        className="w-4 h-6 rounded-full bg-gradient-to-t from-[#80CFFF] via-[#F4F2FF] to-[#B9A0FF] shadow-[0_0_16px_#80CFFF]"
                      />
                    ) : (
                      <Flame className="w-4 h-4 text-[#B9B5D0]/30 group-hover:text-[#80CFFF]/70 transition-colors" />
                    )}
                  </div>
                  {/* Candle Stick */}
                  <div
                    className={`w-3.5 h-12 rounded-t-sm border border-white/20 transition-colors ${
                      idx % 2 === 0
                        ? 'bg-gradient-to-b from-[#80CFFF] to-[#04729E]'
                        : 'bg-gradient-to-b from-[#B9A0FF] to-[#5425A8]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Top Cake Layer */}
          <div className="w-44 sm:w-52 h-12 rounded-t-2xl bg-gradient-to-r from-[#8061D9] via-[#B9A0FF] to-[#8061D9] border border-[#F4F2FF]/20 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-3 bg-[#80CFFF]/35 rounded-t-2xl" />
          </div>

          {/* Middle Cake Layer */}
          <div className="w-60 sm:w-72 h-14 rounded-t-xl bg-gradient-to-r from-[#5425A8] via-[#8061D9] to-[#5425A8] border border-[#B9A0FF]/25 shadow-lg relative">
            <div className="absolute top-0 inset-x-0 h-3 bg-[#B9A0FF]/30" />
          </div>

          {/* Bottom Cake Layer */}
          <div className="w-76 sm:w-88 h-16 rounded-t-xl rounded-b-lg bg-gradient-to-r from-[#1A1D3D] via-[#5425A8] to-[#1A1D3D] border border-[#80CFFF]/30 shadow-[0_16px_40px_rgba(8,14,42,0.9)] relative">
            <div className="absolute top-0 inset-x-0 h-3 bg-[#80CFFF]/30" />
          </div>

          {/* Cake Stand */}
          <div className="w-84 sm:w-96 h-3 rounded-full bg-gradient-to-r from-transparent via-[#80CFFF]/60 to-transparent mt-1" />
        </div>

        {allLit && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="cosmic-card rounded-2xl p-6 sm:p-8 flex flex-col items-center"
          >
            <h2 className="font-display text-2xl sm:text-3xl text-[#80CFFF] mb-5">
              Happy Birthday Once Again, Mozhi!
            </h2>
            <button
              type="button"
              onClick={() => advanceTo('final-gift')}
              className="cosmic-button inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
            >
              <span>ONE LAST SURPRISE</span>
              <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
};
