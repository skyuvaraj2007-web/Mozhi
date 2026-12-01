import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Tracks page visibility (pauses expensive animations when tab is hidden)
 * and user's prefers-reduced-motion setting.
 */
export function use2DMotionControl(): {
  isHidden: boolean;
  reducedMotion: boolean;
  shouldAnimate: boolean;
} {
  const [isHidden, setIsHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const onVisibility = () => setIsHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    let mql: MediaQueryList | null = null;
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    if (typeof window.matchMedia === 'function') {
      mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      mql.addEventListener?.('change', onMotion);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      mql?.removeEventListener?.('change', onMotion);
    };
  }, []);

  return { isHidden, reducedMotion, shouldAnimate: !isHidden && !reducedMotion };
}

const STAR_SPECS = [
  { x: 11, y: 14, size: 2, dur: 3.4, delay: 0.1 },
  { x: 19, y: 27, size: 2.5, dur: 4.1, delay: 0.7 },
  { x: 26, y: 10, size: 1.8, dur: 3.8, delay: 1.4 },
  { x: 38, y: 18, size: 2.2, dur: 4.6, delay: 0.4 },
  { x: 48, y: 9, size: 2.5, dur: 3.2, delay: 1.9 },
  { x: 63, y: 16, size: 2, dur: 4.3, delay: 0.8 },
  { x: 72, y: 24, size: 2.8, dur: 3.7, delay: 1.1 },
  { x: 81, y: 12, size: 2.2, dur: 4.9, delay: 0.3 },
  { x: 89, y: 28, size: 1.8, dur: 3.5, delay: 1.7 },
  { x: 94, y: 15, size: 2.4, dur: 4.2, delay: 2.1 },
  { x: 15, y: 36, size: 1.6, dur: 3.9, delay: 1.2 },
  { x: 77, y: 39, size: 2, dur: 4.4, delay: 0.6 },
] as const;

/**
 * 2D twinkling sky stars at staggered natural intervals.
 */
export const TwinklingStarsLayer: React.FC<{ shouldAnimate: boolean }> = ({ shouldAnimate }) => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
    {STAR_SPECS.map((s, idx) => (
      <motion.span
        key={idx}
        style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
        animate={shouldAnimate ? { opacity: [0.35, 1, 0.35], scale: [0.9, 1.35, 0.9] } : undefined}
        transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute rounded-full bg-[#F4F2FF] shadow-[0_0_8px_#80CFFF]"
      />
    ))}
  </div>
);

const FIREFLY_SPECS = [
  { x: 14, y: 74, dx: 18, dy: -16, dur: 6.5, color: '#FFD699' },
  { x: 24, y: 82, dx: -14, dy: -22, dur: 7.4, color: '#B9A0FF' },
  { x: 35, y: 78, dx: 20, dy: -12, dur: 8.1, color: '#80CFFF' },
  { x: 66, y: 80, dx: -18, dy: -18, dur: 6.9, color: '#B9A0FF' },
  { x: 79, y: 72, dx: 15, dy: -20, dur: 7.8, color: '#80CFFF' },
  { x: 87, y: 84, dx: -12, dy: -14, dur: 6.2, color: '#FFD699' },
  { x: 48, y: 86, dx: 12, dy: -16, dur: 7.2, color: '#B9A0FF' },
] as const;

/**
 * 2D gently drifting foreground fireflies & magical dust particles.
 */
export const DriftingFirefliesLayer: React.FC<{
  shouldAnimate: boolean;
  tint?: 'mixed' | 'purple' | 'gold';
}> = ({ shouldAnimate, tint = 'mixed' }) => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
    {FIREFLY_SPECS.map((f, idx) => {
      const color =
        tint === 'purple'
          ? idx % 2 === 0
            ? '#B9A0FF'
            : '#80CFFF'
          : tint === 'gold'
            ? idx % 2 === 0
              ? '#FFE099'
              : '#B9A0FF'
            : f.color;
      return (
        <motion.span
          key={idx}
          style={{
            left: `${f.x}%`,
            top: `${f.y}%`,
            backgroundColor: color,
            boxShadow: `0 0 10px ${color}`,
          }}
          animate={
            shouldAnimate
              ? {
                  x: [0, f.dx, -f.dx * 0.5, 0],
                  y: [0, f.dy, f.dy * 0.4, 0],
                  opacity: [0.25, 0.9, 0.45, 0.25],
                }
              : undefined
          }
          transition={{ duration: f.dur, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-1.5 h-1.5 rounded-full"
        />
      );
    })}
  </div>
);

/**
 * Subtle 2D lake reflection shimmer overlay over the lower water region.
 */
export const LakeReflectionShimmer: React.FC<{ shouldAnimate: boolean }> = ({ shouldAnimate }) => (
  <motion.div
    aria-hidden="true"
    animate={
      shouldAnimate
        ? {
            opacity: [0.22, 0.42, 0.22],
            scaleX: [1, 1.03, 1],
          }
        : undefined
    }
    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
    className="absolute inset-x-0 bottom-0 h-[34%] pointer-events-none"
    style={{
      background:
        'radial-gradient(ellipse 55% 45% at 50% 45%, rgba(128, 207, 255, 0.16), rgba(128, 97, 217, 0.12) 55%, transparent 80%)',
      mixBlendMode: 'screen',
    }}
  />
);

/**
 * Slowly drifting & breathing 2D nebula light glow layer.
 */
export const SoftNebulaPulse: React.FC<{ shouldAnimate: boolean }> = ({ shouldAnimate }) => (
  <motion.div
    aria-hidden="true"
    animate={
      shouldAnimate
        ? {
            opacity: [0.28, 0.52, 0.28],
            x: [-10, 10, -10],
          }
        : undefined
    }
    transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
    className="absolute inset-0 pointer-events-none"
    style={{
      background:
        'radial-gradient(ellipse 65% 42% at 62% 24%, rgba(128, 97, 217, 0.22), rgba(128, 207, 255, 0.08) 45%, transparent 72%)',
      mixBlendMode: 'screen',
    }}
  />
);
