import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { CosmicHeart } from '../common/CosmicHeart';
import { use2DMotionControl } from '../scenes/Atmosphere2D';
import { CountdownAudioManager } from './CountdownAudioManager';
import {
  CastleLayer,
  CountdownGalaxyLayer,
  FloatingHeartsLayer,
  LakeReflectionLayer,
  MoonLayer,
} from './CountdownSceneLayers';
import type { CountdownState } from './countdownSchedule';
import { FireworksEngine } from './FireworksEngine';

function pad2(n: number): string {
  return String(Math.max(0, n)).padStart(2, '0');
}

interface CountdownCardsProps {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  shouldAnimate: boolean;
}

const CountdownCards: React.FC<CountdownCardsProps> = ({
  days,
  hours,
  minutes,
  seconds,
  shouldAnimate,
}) => {
  const items = [
    { label: 'DAYS', value: pad2(days), isSeconds: false },
    { label: 'HOURS', value: pad2(hours), isSeconds: false },
    { label: 'MINUTES', value: pad2(minutes), isSeconds: false },
    { label: 'SECONDS', value: pad2(seconds), isSeconds: true },
  ] as const;

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-5 max-w-xl w-full mx-auto px-2">
      {items.map((item) => (
        <motion.div
          key={item.label}
          animate={
            shouldAnimate && item.isSeconds
              ? {
                  boxShadow: [
                    '0 0 26px rgba(128,97,217,0.55), inset 0 0 18px rgba(185,160,255,0.22)',
                    '0 0 42px rgba(185,160,255,0.85), inset 0 0 24px rgba(128,97,217,0.38)',
                    '0 0 26px rgba(128,97,217,0.55), inset 0 0 18px rgba(185,160,255,0.22)',
                  ],
                }
              : undefined
          }
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className={`relative rounded-2xl py-3 sm:py-5 px-2 sm:px-4 flex flex-col items-center justify-center backdrop-blur-md border ${
            item.isSeconds
              ? 'bg-[#15123D]/75 border-[#B9A0FF]/75 shadow-[0_0_32px_rgba(128,97,217,0.65)]'
              : 'bg-[#0C1238]/72 border-[#80CFFF]/55 shadow-[0_0_22px_rgba(128,207,255,0.3)]'
          }`}
        >
          <div className="h-10 sm:h-14 flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={item.value}
                initial={shouldAnimate ? { y: 14, opacity: 0, scale: 0.9 } : false}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={shouldAnimate ? { y: -14, opacity: 0, scale: 0.9 } : undefined}
                transition={{ duration: 0.32, ease: 'easeOut' }}
                className={`font-display text-3xl sm:text-5xl font-bold tracking-tight ${
                  item.isSeconds
                    ? 'text-[#E3CEFF] drop-shadow-[0_0_16px_rgba(185,160,255,0.85)]'
                    : 'text-[#C8EEFF] drop-shadow-[0_0_14px_rgba(128,207,255,0.75)]'
                }`}
              >
                {item.value}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="mt-1 text-[9px] sm:text-xs font-semibold tracking-[0.2em] text-[#B9B5D0]">
            {item.label}
          </span>
        </motion.div>
      ))}
    </div>
  );
};

interface BirthdayCountdownSceneProps {
  state: CountdownState;
}

export const BirthdayCountdownScene: React.FC<BirthdayCountdownSceneProps> = ({ state }) => {
  const { shouldAnimate, reducedMotion } = use2DMotionControl();
  const [muted, setMuted] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [reflectionFlash, setReflectionFlash] = useState(0);

  const audioRef = useRef<CountdownAudioManager | null>(null);
  const lastFinalSecRef = useRef<number | null>(null);
  const lastLiveSecRef = useRef<number | null>(null);
  const midnightPlayedRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mgr = new CountdownAudioManager();
    audioRef.current = mgr;
    return () => {
      mgr.dispose();
      audioRef.current = null;
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const unlockAudio = useCallback(() => {
    if (!audioRef.current) return;
    const ok = audioRef.current.unlock();
    if (ok) setAudioUnlocked(true);
  }, []);

  useEffect(() => {
    const onInteract = () => unlockAudio();
    window.addEventListener('pointerdown', onInteract, { once: true });
    window.addEventListener('keydown', onInteract, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onInteract);
      window.removeEventListener('keydown', onInteract);
    };
  }, [unlockAudio]);

  const handleToggleMute = () => {
    unlockAudio();
    setMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  };

  // Synchronized audio triggers for live seconds, 10->1 final countdown, and midnight impact
  useEffect(() => {
    const mgr = audioRef.current;
    if (!mgr) return;

    if (state.phase === 'live-countdown') {
      if (lastLiveSecRef.current !== state.seconds) {
        lastLiveSecRef.current = state.seconds;
        mgr.playClockImpact(0.25);
      }
    } else if (state.phase === 'final-countdown' && state.finalSecond !== null) {
      if (lastFinalSecRef.current !== state.finalSecond) {
        lastFinalSecRef.current = state.finalSecond;
        const tension = (11 - state.finalSecond) / 10;
        mgr.playClockImpact(0.4 + tension * 0.6);
      }
    } else if (state.phase === 'midnight-celebration' && !midnightPlayedRef.current) {
      midnightPlayedRef.current = true;
      mgr.playMidnightImpact();
    }
  }, [state.phase, state.seconds, state.finalSecond]);

  const handleExplosion = useCallback(
    (intensity: number, _xNorm: number, size: 'normal' | 'grand') => {
      setReflectionFlash(intensity);
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      flashTimerRef.current = window.setTimeout(() => setReflectionFlash(0), 260);
      audioRef.current?.playFireworkBurst(size);
    },
    []
  );

  const isCelebration = state.phase === 'midnight-celebration';
  const isFinalTen = state.phase === 'final-countdown';
  const fadeNearEnd = isCelebration && state.celebrationElapsedMs > 8200;

  return (
    <motion.section
      data-testid="birthday-countdown-scene"
      data-countdown-phase={state.phase}
      animate={{ opacity: fadeNearEnd ? 0.25 : 1 }}
      transition={{ duration: 1.2, ease: 'easeInOut' }}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between items-center px-4 py-6 sm:py-8 select-none"
    >
      {/* Independent Animated Scene Layers */}
      <CountdownGalaxyLayer shouldAnimate={shouldAnimate} />
      <MoonLayer shouldAnimate={shouldAnimate} />
      <CastleLayer shouldAnimate={shouldAnimate} />
      <LakeReflectionLayer shouldAnimate={shouldAnimate} reflectionFlash={reflectionFlash} />
      <FireworksEngine
        phase={state.phase}
        reducedMotion={reducedMotion}
        onExplosion={handleExplosion}
      />
      <FloatingHeartsLayer shouldAnimate={shouldAnimate} />

      {/* Midnight Radial Light Rays */}
      {isCelebration && shouldAnimate && (
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: [0, 0.75, 0.35], scale: [0.7, 1.4, 1.2] }}
          transition={{ duration: 2.2, ease: 'easeOut' }}
          className="fixed inset-0 z-[3] pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(128,207,255,0.45), rgba(185,160,255,0.22) 38%, transparent 72%)',
          }}
        />
      )}

      {/* Audio Mute / Unmute Control */}
      <div className="fixed top-4 left-4 z-30">
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? 'Unmute countdown audio' : 'Mute countdown audio'}
          className="px-3.5 py-2 rounded-full bg-[#101333]/75 backdrop-blur-md border border-[#80CFFF]/35 text-xs font-medium text-[#F4F2FF] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#80CFFF]"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#B9B5D0]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#80CFFF]" />
          )}
          <span>{muted ? 'Muted' : audioUnlocked ? 'Sound On' : 'Tap for Sound'}</span>
        </button>
      </div>

      {/* Top Elegant Heading */}
      <header className="relative z-10 text-center max-w-2xl mx-auto pt-4 sm:pt-2">
        <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-wide text-[#F4F2FF] drop-shadow-[0_0_24px_rgba(185,160,255,0.65)]">
          MOZHI&apos;S SPECIAL MOMENT
        </h1>
        <p className="font-display italic text-lg sm:text-2xl text-[#E3CEFF] mt-0.5 drop-shadow-[0_0_12px_rgba(128,97,217,0.6)]">
          is almost here...
        </p>

        <div className="mt-2.5 flex items-center justify-center gap-3">
          <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent via-[#80CFFF] to-[#B9A0FF]" />
          <CosmicHeart variant="purple" size={16} />
          <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent via-[#80CFFF] to-[#B9A0FF]" />
        </div>

        <p className="mt-2 font-display text-sm sm:text-lg tracking-[0.28em] text-[#C8EEFF]">
          02 &middot; 12 &middot; 2026
        </p>
      </header>

      {/* Center Stage: Countdown Cards OR Final 10->1 Overlay */}
      <div className="relative z-20 w-full flex flex-col items-center justify-center my-4">
        <AnimatePresence mode="wait">
          {isFinalTen && state.finalSecond !== null ? (
            <motion.div
              key={`final-${state.finalSecond}`}
              initial={shouldAnimate ? { scale: 0.55, opacity: 0 } : false}
              animate={{ scale: 1.08, opacity: 1 }}
              exit={shouldAnimate ? { scale: 1.45, opacity: 0 } : undefined}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-center py-6"
            >
              <span
                className="font-display text-7xl sm:text-9xl font-bold text-[#F4F2FF]"
                style={{
                  textShadow:
                    '0 0 36px #80CFFF, 0 0 72px #8061D9, 0 0 110px rgba(185,160,255,0.85)',
                }}
              >
                {state.finalSecond}
              </span>
              <span className="mt-2 text-xs sm:text-sm uppercase tracking-[0.35em] text-[#B9A0FF]">
                The Final Countdown...
              </span>
            </motion.div>
          ) : (
            <div className="w-full flex flex-col items-center">
              <CountdownCards
                days={state.days}
                hours={state.hours}
                minutes={state.minutes}
                seconds={state.seconds}
                shouldAnimate={shouldAnimate}
              />
              <p className="mt-4 font-display italic text-base sm:text-xl text-[#E3CEFF] drop-shadow-[0_0_12px_rgba(128,97,217,0.5)]">
                The Final Countdown...
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Layer I: Lower Birthday Typography Reveal */}
      <footer className="relative z-10 text-center pb-6 sm:pb-8">
        <motion.p
          animate={
            isCelebration && shouldAnimate
              ? { scale: [1, 1.06, 1], opacity: 1 }
              : { opacity: isCelebration ? 1 : 0.9 }
          }
          transition={{ duration: 1.2, repeat: isCelebration ? Infinity : 0 }}
          className="font-display text-xl sm:text-3xl md:text-4xl font-semibold tracking-[0.18em] text-[#F4F2FF] drop-shadow-[0_0_18px_rgba(185,160,255,0.75)]"
        >
          HAPPY BIRTHDAY
        </motion.p>

        <motion.h2
          initial={false}
          animate={
            isCelebration
              ? {
                  scale: shouldAnimate ? [0.92, 1.12, 1.04] : 1.04,
                  opacity: 1,
                }
              : { scale: 1, opacity: 0.95 }
          }
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-[0.14em] bg-gradient-to-b from-[#F4F2FF] via-[#80CFFF] to-[#B9A0FF] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(128,207,255,0.8)]"
        >
          MOZHI!
        </motion.h2>

        <div className="mt-1.5 flex justify-center">
          <CosmicHeart variant="purple" size={18} />
        </div>
      </footer>
    </motion.section>
  );
};
