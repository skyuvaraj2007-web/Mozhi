import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BALLOON_MESSAGES } from '../config/assets';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { useJourney } from '../context/JourneyContext';

interface BalloonConfig {
  id: number;
  startXPct: number;
  startYPct: number;
  vx: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  sizeClass: string;
  gradient: string;
  glow: string;
  particleColor: string;
}

interface BurstEffect {
  key: string;
  x: number;
  y: number;
  color: string;
}

const BURST_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324] as const;

const PALETTES = [
  {
    gradient: 'from-[#80CFFF] via-[#38A3E0] to-[#04729E]',
    glow: 'rgba(128,207,255,0.45)',
    particleColor: '#80CFFF',
  },
  {
    gradient: 'from-[#B9A0FF] via-[#8061D9] to-[#5425A8]',
    glow: 'rgba(185,160,255,0.45)',
    particleColor: '#B9A0FF',
  },
  {
    gradient: 'from-[#8061D9] via-[#663EC2] to-[#3B1782]',
    glow: 'rgba(128,97,217,0.45)',
    particleColor: '#8061D9',
  },
  {
    gradient: 'from-[#80CFFF] via-[#8061D9] to-[#5425A8]',
    glow: 'rgba(128,207,255,0.4)',
    particleColor: '#80CFFF',
  },
] as const;

const SIZE_CLASSES = [
  'w-13 h-16 sm:w-16 sm:h-20',
  'w-14 h-17 sm:w-18 sm:h-22',
  'w-15 h-18 sm:w-20 sm:h-24',
] as const;

const INITIAL_VECTORS: readonly [number, number, number, number][] = [
  [6, 18, 48, 22],
  [85, 24, -52, 26],
  [18, 78, 34, -44],
  [72, 74, -38, -42],
  [42, 14, 56, 18],
  [58, 82, -46, -36],
  [10, 48, 60, -18],
  [88, 52, -58, 20],
  [28, 32, 32, 46],
  [66, 36, -34, 48],
  [14, 64, 44, -28],
  [78, 16, -42, 38],
  [48, 66, 26, -50],
  [34, 84, -48, -32],
  [90, 76, -54, -26],
  [8, 84, 52, -34],
  [54, 28, -28, 44],
  [24, 12, 40, 36],
  [62, 58, 46, -24],
  [38, 48, -50, 28],
];

const BALLOONS: readonly BalloonConfig[] = BALLOON_MESSAGES.map((_, idx) => {
  const palette = PALETTES[idx % PALETTES.length];
  const [startXPct, startYPct, vx, vy] = INITIAL_VECTORS[idx];
  return {
    id: idx + 1,
    startXPct,
    startYPct,
    vx,
    vy,
    swayAmp: 6 + (idx % 4) * 2.5,
    swayFreq: 1.1 + (idx % 5) * 0.25,
    phase: idx * 0.85,
    sizeClass: SIZE_CLASSES[idx % SIZE_CLASSES.length],
    gradient: palette.gradient,
    glow: palette.glow,
    particleColor: palette.particleColor,
  };
});

export const BalloonGamePage: React.FC = () => {
  const { advanceTo } = useJourney();
  const prefersReducedMotion = useReducedMotion();
  const [poppedIds, setPoppedIds] = useState<number[]>([]);
  const [burstingIds, setBurstingIds] = useState<number[]>([]);
  const [bursts, setBursts] = useState<BurstEffect[]>([]);
  const [lastPopped, setLastPopped] = useState<{
    id: number;
    message: string;
    seq: number;
  } | null>(null);

  const balloonRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timersRef = useRef<number[]>([]);
  const physicsRef = useRef<
    Array<{ x: number; y: number; vx: number; vy: number; initialized: boolean }>
  >(
    BALLOONS.map((b) => ({
      x: 0,
      y: 0,
      vx: b.vx,
      vy: b.vy,
      initialized: false,
    }))
  );

  const totalBalloons = BALLOONS.length; // 20
  const poppedCount = poppedIds.length;
  const allPopped = poppedCount === totalBalloons;

  useEffect(() => {
    if (prefersReducedMotion || allPopped) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const marginX = vw < 640 ? 72 : 92;
      const marginY = vw < 640 ? 110 : 130;

      for (let i = 0; i < BALLOONS.length; i++) {
        const el = balloonRefs.current[i];
        const state = physicsRef.current[i];
        const cfg = BALLOONS[i];
        if (!el || !state) continue;

        if (!state.initialized) {
          state.x = Math.max(12, Math.min(vw - marginX, (cfg.startXPct / 100) * vw));
          state.y = Math.max(16, Math.min(vh - marginY, (cfg.startYPct / 100) * vh));
          state.initialized = true;
        }

        state.x += state.vx * dt;
        state.y += state.vy * dt;

        if (state.x <= 8) {
          state.x = 8;
          state.vx = Math.abs(state.vx);
        } else if (state.x >= vw - marginX) {
          state.x = Math.max(8, vw - marginX);
          state.vx = -Math.abs(state.vx);
        }

        if (state.y <= 12) {
          state.y = 12;
          state.vy = Math.abs(state.vy);
        } else if (state.y >= vh - marginY) {
          state.y = Math.max(12, vh - marginY);
          state.vy = -Math.abs(state.vy);
        }

        const swayX = Math.sin(t * cfg.swayFreq + cfg.phase) * cfg.swayAmp;
        const rot = Math.sin(t * (cfg.swayFreq * 0.8) + cfg.phase) * 7 + (state.vx > 0 ? 3 : -3);

        el.style.transform = `translate3d(${state.x + swayX}px, ${state.y}px, 0) rotate(${rot}deg)`;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, allPopped]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const handleBalloonClick = (index: number) => {
    // Prevent repeated clicks on already-popped or currently-bursting balloons
    if (poppedIds.includes(index) || burstingIds.includes(index)) return;

    const cfg = BALLOONS[index];
    const el = balloonRefs.current[index];
    const rect = el?.getBoundingClientRect();
    const state = physicsRef.current[index];
    const burstX = rect && rect.width > 0 ? rect.left + rect.width / 2 : state.x + 32;
    const burstY = rect && rect.height > 0 ? rect.top + rect.height * 0.38 : state.y + 36;

    setPoppedIds((prev) => (prev.includes(index) ? prev : [...prev, index]));
    setLastPopped((prev) => ({
      id: cfg.id,
      message: BALLOON_MESSAGES[index],
      seq: (prev?.seq ?? 0) + 1,
    }));

    if (prefersReducedMotion) {
      return;
    }

    setBurstingIds((prev) => [...prev, index]);
    const burstKey = `burst-${cfg.id}-${Date.now()}`;
    setBursts((prev) => [
      ...prev,
      { key: burstKey, x: burstX, y: burstY, color: cfg.particleColor },
    ]);

    const t1 = window.setTimeout(() => {
      setBurstingIds((prev) => prev.filter((id) => id !== index));
    }, 320);

    const t2 = window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.key !== burstKey));
    }, 450);

    timersRef.current.push(t1, t2);
  };

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      {/* Full-Viewport Free-Floating Empty Balloons Layer (z-10 behind reserved central UI z-30) */}
      <div
        className="fixed inset-0 z-10 pointer-events-none overflow-hidden"
        aria-label="Floating balloons sky"
      >
        {BALLOONS.map((balloon, idx) => {
          const isPopped = poppedIds.includes(idx);
          const isBursting = burstingIds.includes(idx);

          // Remove from screen once burst animation completes
          if (isPopped && !isBursting) {
            return null;
          }

          return (
            <div
              key={balloon.id}
              ref={(el) => {
                balloonRefs.current[idx] = el;
              }}
              style={
                prefersReducedMotion
                  ? {
                      position: 'absolute',
                      left: `${balloon.startXPct}%`,
                      top: `${balloon.startYPct}%`,
                    }
                  : {
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      transform: `translate3d(${balloon.startXPct}vw, ${balloon.startYPct}vh, 0)`,
                      willChange: 'transform',
                    }
              }
            >
              <motion.button
                type="button"
                disabled={isBursting}
                onClick={() => handleBalloonClick(idx)}
                aria-label={`Pop balloon ${balloon.id}`}
                animate={
                  isBursting
                    ? { scale: [1, 1.24, 0], opacity: [1, 0.95, 0] }
                    : { scale: 1, opacity: 1 }
                }
                transition={
                  isBursting
                    ? { duration: 0.28, ease: 'easeOut' }
                    : { duration: 0.2 }
                }
                whileHover={isBursting ? undefined : { scale: 1.1 }}
                whileTap={isBursting ? undefined : { scale: 0.94 }}
                className="pointer-events-auto group flex flex-col items-center cursor-pointer focus:outline-none touch-manipulation"
              >
                {/* Empty Realistic Rounded Helium Balloon */}
                <div
                  className={`${balloon.sizeClass} rounded-[50%_50%_50%_50%/44%_44%_56%_56%] bg-gradient-to-br ${balloon.gradient} relative border border-white/25`}
                  style={{ boxShadow: `0 10px 26px ${balloon.glow}` }}
                >
                  <div className="absolute top-2.5 left-2.5 w-2.5 h-5 sm:w-3 sm:h-6 rounded-full bg-white/35 rotate-[-22deg] pointer-events-none" />
                  <div className="absolute top-5 left-5 w-1 h-1.5 rounded-full bg-white/40 pointer-events-none" />
                </div>

                {/* Attached Knot & Swaying String */}
                <div className="w-2 h-1.5 bg-[#B9A0FF] rotate-45 -mt-0.5 rounded-[1px]" />
                <svg
                  width="12"
                  height="28"
                  viewBox="0 0 12 28"
                  fill="none"
                  className="opacity-70"
                  aria-hidden="true"
                >
                  <path
                    d="M6 0 C9 8, 3 18, 6 28"
                    stroke="#B9A0FF"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              </motion.button>
            </div>
          );
        })}

        {/* Outward Pop Burst Particles & Sparkles */}
        {bursts.map((burst) => (
          <div
            key={burst.key}
            data-testid="balloon-burst-effect"
            style={{ left: `${burst.x}px`, top: `${burst.y}px` }}
            className="fixed pointer-events-none -translate-x-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            {/* Soft flash ring */}
            <motion.div
              initial={{ scale: 0.3, opacity: 0.85 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.38, ease: 'easeOut' }}
              className="w-14 h-14 rounded-full border-2 border-[#80CFFF]/70"
            />
            {BURST_ANGLES.map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const dist = 36 + (i % 3) * 14;
              const px = Math.cos(rad) * dist;
              const py = Math.sin(rad) * dist;
              const dotColor = i % 2 === 0 ? burst.color : '#B9A0FF';

              return (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: px, y: py, scale: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: dotColor,
                    boxShadow: `0 0 8px ${dotColor}`,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Reserved Central UI Area (z-30 — balloons float behind and never cover text) */}
      <div className="relative z-30 w-full max-w-xl mx-auto text-center flex flex-col items-center gap-5 pointer-events-none">
        <div className="w-full rounded-3xl bg-[#080E2A]/80 backdrop-blur-xl px-6 py-6 border border-[#B9A0FF]/25 shadow-[0_20px_50px_rgba(8,14,42,0.85)]">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F2FF] mb-2">
            Pop Every Starlight Balloon!
          </h1>
          <p className="text-sm sm:text-base text-[#B9B5D0] mb-5">
            Tap the floating blue &amp; purple balloons across the sky to reveal every hidden note.
          </p>

          <div
            className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-[#151839] border border-[#80CFFF]/35"
            aria-live="polite"
          >
            <CosmicHeart variant="blue" size={14} />
            <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#80CFFF]">
              {poppedCount} / {totalBalloons} BALLOONS POPPED
            </span>
          </div>
        </div>

        {/* Dedicated Floating Glassmorphism Message Card */}
        <div className="w-full min-h-[104px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {lastPopped && (
              <motion.div
                key={lastPopped.seq}
                initial={{ opacity: 0, scale: 0.94, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="w-full rounded-2xl bg-[linear-gradient(135deg,rgba(16,19,51,0.86)_0%,rgba(84,37,168,0.28)_100%)] backdrop-blur-xl border border-[#B9A0FF]/40 shadow-[0_16px_40px_rgba(8,14,42,0.85),0_0_24px_rgba(128,207,255,0.18)] px-6 py-5 text-center"
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-[#80CFFF]" />
                  <span className="text-[11px] font-semibold tracking-widest uppercase text-[#B9A0FF]">
                    Balloon #{lastPopped.id}
                  </span>
                </div>
                <p className="font-display text-lg sm:text-xl text-[#F4F2FF] leading-relaxed">
                  {lastPopped.message}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Completion State */}
        {allPopped && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full rounded-3xl bg-[#080E2A]/85 backdrop-blur-xl border border-[#80CFFF]/35 p-7 sm:p-8 flex flex-col items-center shadow-[0_20px_50px_rgba(8,14,42,0.9)] pointer-events-auto"
          >
            <CosmicHeart variant="gradient" size={30} className="mb-3" />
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
