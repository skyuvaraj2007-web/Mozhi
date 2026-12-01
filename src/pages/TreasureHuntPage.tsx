import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Crown, Flower2, Gem, Heart, Sparkles, Star } from 'lucide-react';
import treasureBg from '../assets/scenes/treasure-bg.jpg';
import { CosmicHeart } from '../components/common/CosmicHeart';
import {
  DriftingFirefliesLayer,
  LakeReflectionShimmer,
  use2DMotionControl,
} from '../components/scenes/Atmosphere2D';
import { useJourney } from '../context/JourneyContext';

export interface TreasureSymbol {
  id: 'heart' | 'crown' | 'star' | 'butterfly' | 'flower';
  name: string;
  xPct: number;
  yPct: number;
  clue: string;
  color: string;
}

export const TREASURE_SYMBOLS: readonly TreasureSymbol[] = [
  {
    id: 'heart',
    name: 'Heart',
    xPct: 22,
    yPct: 44,
    clue: 'Clue 1: Follow the quiet glow where two hearts always meet.',
    color: '#D580FF',
  },
  {
    id: 'crown',
    name: 'Crown',
    xPct: 35,
    yPct: 36,
    clue: 'Clue 2: For the queen of this little universe, Mozhi.',
    color: '#FFD27D',
  },
  {
    id: 'star',
    name: 'Star',
    xPct: 50,
    yPct: 31,
    clue: 'Clue 3: Every memory with you shines brighter than starlight.',
    color: '#80CFFF',
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    xPct: 65,
    yPct: 36,
    clue: 'Clue 4: Little moments with you feel like magic taking flight.',
    color: '#B9A0FF',
  },
  {
    id: 'flower',
    name: 'Flower',
    xPct: 78,
    yPct: 44,
    clue: 'Clue 5: One last bloom unlocks the ancient treasure chest!',
    color: '#E09EFF',
  },
] as const;

export const TREASURE_FINAL_MESSAGE =
  'வாழ்க்கை படகில் நீண்ட தூரம் பயணிக்க வேண்டும் அதுவும், எனக்கு பிடித்த உன்னுடன் மட்டுமே.';

const CELEBRATION_SPARKS = Array.from({ length: 20 }).map((_, idx) => ({
  id: idx,
  dx: ((idx % 5) - 2) * 38,
  dy: -75 - (idx % 4) * 30,
  delay: (idx % 5) * 0.14,
  color: idx % 3 === 0 ? '#FFD27D' : idx % 3 === 1 ? '#80CFFF' : '#B9A0FF',
}));

export const TreasureHuntPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const { shouldAnimate } = use2DMotionControl();
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [activeClue, setActiveClue] = useState<TreasureSymbol | null>(null);
  const [chestOpened, setChestOpened] = useState(false);

  const totalSymbols = TREASURE_SYMBOLS.length;
  const foundCount = foundIds.length;
  const allFound = foundCount === totalSymbols;

  useEffect(() => {
    if (!allFound) return;
    const delayMs = shouldAnimate ? 950 : 80;
    const timer = window.setTimeout(() => {
      setChestOpened(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [allFound, shouldAnimate]);

  const handleDiscover = (symbol: TreasureSymbol) => {
    setActiveClue(symbol);
    setFoundIds((prev) => (prev.includes(symbol.id) ? prev : [...prev, symbol.id]));
  };

  const renderSymbolGraphic = (id: TreasureSymbol['id'], color: string) => {
    const props = { className: 'w-6 h-6 sm:w-7 sm:h-7', style: { color } };
    switch (id) {
      case 'heart':
        return <Heart {...props} fill={color} />;
      case 'crown':
        return <Crown {...props} fill={color} />;
      case 'star':
        return <Star {...props} fill={color} />;
      case 'butterfly':
        return <Sparkles {...props} />;
      case 'flower':
        return <Flower2 {...props} />;
    }
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between px-4 sm:px-8 py-6 sm:py-8">
      {/* Layer 1: Realistic 2D Forest Temple Ruins Background */}
      <motion.div
        aria-hidden="true"
        animate={shouldAnimate ? { scale: allFound ? 1.05 : [1.01, 1.03, 1.01] } : undefined}
        transition={{
          duration: allFound ? 1.6 : 20,
          repeat: allFound ? 0 : Infinity,
          ease: 'easeInOut',
        }}
        className="fixed inset-0 z-0 pointer-events-none"
      >
        <img
          src={treasureBg}
          alt=""
          className={`w-full h-full object-cover object-center select-none transition-all duration-1000 ${
            allFound ? 'brightness-115' : 'brightness-100'
          }`}
        />
        <div
          className={`absolute inset-0 transition-colors duration-1000 ${
            allFound ? 'bg-[#5425A8]/8' : 'bg-[#080E2A]/22'
          }`}
        />
      </motion.div>

      {/* Layer 2: Independent 2D Temple Animations */}
      <div className="fixed inset-0 z-[1] pointer-events-none">
        {/* Continuous 2D waterfall flow shimmer */}
        <motion.div
          animate={shouldAnimate ? { y: ['-18%', '18%'], opacity: [0.22, 0.42, 0.22] } : undefined}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
          className="absolute right-[4%] top-[36%] w-16 sm:w-24 h-44 rounded-full blur-md"
          style={{
            background: 'linear-gradient(180deg, transparent, rgba(128,207,255,0.45), transparent)',
            mixBlendMode: 'screen',
          }}
        />

        <LakeReflectionShimmer shouldAnimate={shouldAnimate} />
        <DriftingFirefliesLayer shouldAnimate={shouldAnimate} tint="purple" />

        {/* Central Chest Golden & Purple Magical Light */}
        <motion.div
          animate={
            allFound
              ? { scale: [1, 1.55, 1.4], opacity: [0.5, 0.95, 0.88] }
              : shouldAnimate
                ? { opacity: [0.35, 0.58, 0.35] }
                : undefined
          }
          transition={{
            duration: allFound ? 1.3 : 3.2,
            repeat: allFound ? 0 : Infinity,
            ease: 'easeInOut',
          }}
          className="absolute left-1/2 top-[63%] -translate-x-1/2 -translate-y-1/2 w-64 h-52 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 210, 125, 0.7), rgba(185, 160, 255, 0.4) 50%, transparent 75%)',
            mixBlendMode: 'screen',
          }}
        />

        {/* 2D Animated Treasure Chest Lid Opening Sequence on Completion */}
        {allFound && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="absolute left-1/2 top-[65%] -translate-x-1/2 -translate-y-1/2 w-36 sm:w-44 h-28 pointer-events-none"
          >
            <svg viewBox="0 0 180 120" className="w-full h-full overflow-visible">
              {/* Soft magical radial aura inside open chest */}
              <ellipse cx="90" cy="68" rx="64" ry="26" fill="rgba(255, 218, 128, 0.65)" />
              {/* Chest Base */}
              <rect
                x="28"
                y="62"
                width="124"
                height="48"
                rx="6"
                fill="#3E271E"
                stroke="#D4A656"
                strokeWidth="3.5"
              />
              <rect x="54" y="62" width="10" height="48" fill="#D4A656" />
              <rect x="116" y="62" width="10" height="48" fill="#D4A656" />
              {/* Smooth 2D Animated Hinged Lid */}
              <motion.g
                style={{ originX: '90px', originY: '62px' }}
                initial={{ y: 0, scaleY: 1 }}
                animate={{ y: -22, scaleY: 0.72 }}
                transition={{ duration: shouldAnimate ? 0.9 : 0.1, ease: 'easeOut' }}
              >
                <path
                  d="M26 62 C26 30, 154 30, 154 62 Z"
                  fill="#4E3124"
                  stroke="#D4A656"
                  strokeWidth="3.5"
                />
                <rect x="83" y="54" width="14" height="12" rx="3" fill="#FFD27D" />
              </motion.g>
            </svg>
          </motion.div>
        )}

        {/* Emerging golden, blue & purple particles from inside opened chest */}
        {allFound &&
          shouldAnimate &&
          CELEBRATION_SPARKS.map((sp) => (
            <motion.span
              key={sp.id}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.5 }}
              animate={{ x: sp.dx, y: sp.dy, opacity: [0, 1, 0], scale: [0.6, 1.25, 0.4] }}
              transition={{ duration: 2.2, delay: sp.delay, repeat: Infinity, ease: 'easeOut' }}
              style={{
                left: '50%',
                top: '62%',
                backgroundColor: sp.color,
                boxShadow: `0 0 12px ${sp.color}`,
              }}
              className="absolute w-2 h-2 rounded-full"
            />
          ))}
      </div>

      {/* Layer 3: Interactive 5 Glowing Symbol Orbs */}
      <div className="fixed inset-0 z-[5] pointer-events-none">
        {TREASURE_SYMBOLS.map((sym, idx) => {
          const isFound = foundIds.includes(sym.id);
          const isSelected = activeClue?.id === sym.id;

          return (
            <motion.button
              key={sym.id}
              type="button"
              onClick={() => handleDiscover(sym)}
              aria-label={`Discover ${sym.name}`}
              style={{ left: `${sym.xPct}%`, top: `${sym.yPct}%` }}
              animate={
                shouldAnimate
                  ? { y: [0, -6, 0], scale: allFound ? 1.15 : isSelected ? 1.16 : 1 }
                  : { scale: isSelected ? 1.12 : 1 }
              }
              transition={{ duration: 3.0 + idx * 0.3, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group focus:outline-none touch-manipulation"
            >
              {(isFound || allFound) && (
                <motion.span
                  initial={{ scale: 0.7, opacity: 0.9 }}
                  animate={{ scale: allFound ? 1.85 : 1.55, opacity: allFound ? 0.7 : 0.45 }}
                  transition={{ duration: 0.6 }}
                  className="absolute -inset-2 rounded-full pointer-events-none"
                  style={{
                    background: `radial-gradient(circle, ${sym.color}99, transparent 70%)`,
                  }}
                />
              )}

              <div
                className={`relative w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
                  isFound
                    ? 'bg-[#101333]/65 border-[#F4F2FF]/85'
                    : 'bg-[#101333]/50 border-white/35 group-hover:border-[#80CFFF]'
                }`}
                style={{
                  boxShadow: isFound
                    ? `0 0 28px ${sym.color}, inset 0 0 16px ${sym.color}66`
                    : `0 0 18px ${sym.color}88, inset 0 0 10px ${sym.color}44`,
                }}
              >
                {renderSymbolGraphic(sym.id, sym.color)}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Top Center Heading */}
      <header className="relative z-10 pointer-events-none text-center max-w-xl mx-auto pt-1">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] drop-shadow-[0_2px_18px_rgba(8,14,42,0.85)]">
          Hidden Treasure Hunt
        </h1>
        <div className="mt-1.5 flex items-center justify-center gap-3 text-xs sm:text-sm text-[#B9B5D0]">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#B9A0FF]/70" />
          <span>Find the 5 magical symbols</span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#B9A0FF]/70" />
        </div>
      </header>

      {/* Center / Bottom Reveal: Clue -> Opened Chest Tamil Message + Counter */}
      <div className="relative z-10 flex flex-col items-center gap-3 max-w-xl w-full mx-auto pointer-events-none">
        <AnimatePresence mode="wait">
          {activeClue && !allFound && (
            <motion.div
              key={activeClue.id}
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-auto w-full max-w-md rounded-2xl px-5 py-3.5 text-center bg-[#080E2A]/68 backdrop-blur-xl border border-[#B9A0FF]/45 shadow-[0_0_26px_rgba(128,97,217,0.28)]"
            >
              <p className="text-[11px] font-semibold tracking-widest uppercase text-[#B9A0FF] mb-0.5">
                {activeClue.name}
              </p>
              <p className="text-xs sm:text-sm text-[#F4F2FF]">{activeClue.clue}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {chestOpened && (
          <motion.div
            initial={shouldAnimate ? { opacity: 0, y: 20, scale: 0.95 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="pointer-events-auto rounded-3xl px-6 py-6 max-w-lg w-full text-center flex flex-col items-center bg-[#080E2A]/82 backdrop-blur-xl border border-[#FFD27D]/45 shadow-[0_0_50px_rgba(255,210,125,0.25),0_0_36px_rgba(185,160,255,0.28)]"
          >
            <CosmicHeart variant="gradient" size={24} className="mb-3" />
            <p
              lang="ta"
              className="text-base sm:text-xl font-medium text-[#F4F2FF] leading-relaxed mb-5"
              style={{ fontFamily: "'Noto Sans Tamil', 'Latha', 'Vijaya', sans-serif" }}
            >
              {TREASURE_FINAL_MESSAGE}
            </p>
            <button
              type="button"
              onClick={() => advanceTo('make-a-wish')}
              className="cosmic-button inline-flex items-center gap-2.5 px-7 py-3 rounded-full font-semibold text-sm text-[#F4F2FF] cursor-pointer"
            >
              <span>CONTINUE</span>
              <ArrowRight className="w-4 h-4 text-[#80CFFF]" />
            </button>
          </motion.div>
        )}

        <motion.div
          key={foundCount}
          animate={shouldAnimate ? { scale: [1, 1.08, 1] } : undefined}
          transition={{ duration: 0.35 }}
          className="pointer-events-auto inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#080E2A]/72 backdrop-blur-md border border-[#B9A0FF]/40 shadow-[0_0_24px_rgba(128,97,217,0.28)]"
          aria-live="polite"
        >
          <Gem className="w-3.5 h-3.5 text-[#B9A0FF]" />
          <span className="text-xs sm:text-sm font-medium text-[#F4F2FF]">
            {foundCount} / {totalSymbols} Symbols Found
          </span>
        </motion.div>
      </div>
    </section>
  );
};
