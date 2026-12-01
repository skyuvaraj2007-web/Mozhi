import React from 'react';
import { motion } from 'framer-motion';

const SKY_STARS = [
  { x: 6, y: 11, s: 2, d: 3.1, delay: 0.2 },
  { x: 14, y: 22, s: 3, d: 4.2, delay: 0.8 },
  { x: 23, y: 8, s: 2, d: 3.5, delay: 1.4 },
  { x: 31, y: 19, s: 2.5, d: 4.7, delay: 0.4 },
  { x: 42, y: 6, s: 2, d: 3.8, delay: 1.9 },
  { x: 56, y: 12, s: 3, d: 4.1, delay: 0.6 },
  { x: 64, y: 24, s: 2, d: 3.3, delay: 1.1 },
  { x: 73, y: 9, s: 2.5, d: 4.6, delay: 0.3 },
  { x: 82, y: 18, s: 2, d: 3.9, delay: 1.6 },
  { x: 92, y: 27, s: 3, d: 4.4, delay: 0.9 },
  { x: 18, y: 34, s: 2, d: 3.7, delay: 1.3 },
  { x: 69, y: 36, s: 2.5, d: 4.5, delay: 0.5 },
  { x: 88, y: 42, s: 2, d: 3.6, delay: 1.7 },
  { x: 9, y: 40, s: 2, d: 4.0, delay: 0.7 },
] as const;

/**
 * Layer A: Deep midnight-blue galaxy sky with drifting nebula, twinkling stars & shooting star.
 */
export const CountdownGalaxyLayer: React.FC<{ shouldAnimate: boolean }> = ({ shouldAnimate }) => (
  <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#080E2A]" aria-hidden="true">
    {/* Deep gradient sky */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 90% 65% at 50% 35%, #161B4A 0%, #101333 48%, #080E2A 100%)',
      }}
    />

    {/* Slowly drifting purple & blue nebula */}
    <motion.div
      animate={shouldAnimate ? { x: [-18, 18, -18], opacity: [0.45, 0.72, 0.45] } : undefined}
      transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-24 left-[15%] w-[70vw] h-[55vh] rounded-full blur-[90px]"
      style={{
        background:
          'radial-gradient(circle, rgba(84,37,168,0.55) 0%, rgba(128,207,255,0.22) 55%, transparent 78%)',
      }}
    />
    <motion.div
      animate={shouldAnimate ? { x: [14, -14, 14], opacity: [0.35, 0.62, 0.35] } : undefined}
      transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute top-[18%] right-[8%] w-[45vw] h-[45vh] rounded-full blur-[85px]"
      style={{
        background:
          'radial-gradient(circle, rgba(128,97,217,0.45) 0%, rgba(128,207,255,0.2) 55%, transparent 78%)',
      }}
    />

    {/* Multi-sized twinkling stars */}
    {SKY_STARS.map((st, idx) => (
      <motion.span
        key={idx}
        style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s }}
        animate={shouldAnimate ? { opacity: [0.3, 1, 0.3], scale: [0.85, 1.35, 0.85] } : undefined}
        transition={{ duration: st.d, delay: st.delay, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute rounded-full bg-[#F4F2FF] shadow-[0_0_8px_#80CFFF]"
      />
    ))}

    {/* Occasional shooting star */}
    {shouldAnimate && (
      <motion.div
        initial={{ left: '78%', top: '12%', opacity: 0 }}
        animate={{ left: ['78%', '32%'], top: ['12%', '28%'], opacity: [0, 0.95, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 7, ease: 'easeOut' }}
        className="absolute w-32 h-0.5 rounded-full"
        style={{
          rotate: '-20deg',
          background: 'linear-gradient(90deg, #F4F2FF, #80CFFF, transparent)',
        }}
      />
    )}
  </div>
);

/**
 * Layer B: Upper-right independent crescent moon with breathing glow, rays, and tiny stars.
 */
export const MoonLayer: React.FC<{ shouldAnimate: boolean }> = ({ shouldAnimate }) => (
  <motion.div
    aria-hidden="true"
    animate={shouldAnimate ? { y: [0, -7, 0] } : undefined}
    transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
    className="fixed top-4 right-5 sm:top-7 sm:right-12 z-[2] pointer-events-none"
  >
    <div className="relative w-20 h-20 sm:w-28 sm:h-28 flex items-center justify-center">
      {/* Breathing outer halo */}
      <motion.div
        animate={shouldAnimate ? { scale: [0.95, 1.12, 0.95], opacity: [0.45, 0.78, 0.45] } : undefined}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-full blur-xl"
        style={{
          background: 'radial-gradient(circle, rgba(128,207,255,0.55), rgba(185,160,255,0.2), transparent 72%)',
        }}
      />
      <svg viewBox="0 0 100 100" className="relative w-16 h-16 sm:w-24 sm:h-24 drop-shadow-[0_0_20px_rgba(128,207,255,0.75)]">
        <defs>
          <linearGradient id="lusuMoonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F4F2FF" />
            <stop offset="55%" stopColor="#80CFFF" />
            <stop offset="100%" stopColor="#B9A0FF" />
          </linearGradient>
        </defs>
        <path
          d="M68 14 C44 16, 26 36, 26 56 C26 76, 44 90, 68 88 C51 82, 42 69, 42 54 C42 36, 52 22, 68 14 Z"
          fill="url(#lusuMoonGrad)"
        />
        <circle cx="76" cy="30" r="1.6" fill="#F4F2FF" />
        <circle cx="84" cy="48" r="1.2" fill="#80CFFF" />
        <circle cx="72" cy="68" r="1.5" fill="#B9A0FF" />
      </svg>
    </div>
  </motion.div>
);

/**
 * Layer C: Lower-left fantasy castle with animated glowing windows and spire sparkles.
 */
export const CastleLayer: React.FC<{ shouldAnimate: boolean }> = ({ shouldAnimate }) => (
  <div
    aria-hidden="true"
    className="fixed left-0 bottom-[10%] sm:bottom-[11%] z-[2] pointer-events-none w-52 sm:w-80 md:w-96 opacity-95"
  >
    {/* Magical castle backdrop aura */}
    <motion.div
      animate={shouldAnimate ? { opacity: [0.4, 0.72, 0.4] } : undefined}
      transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute inset-x-4 bottom-4 h-36 rounded-full blur-2xl"
      style={{
        background: 'radial-gradient(circle, rgba(128,97,217,0.55), rgba(128,207,255,0.22), transparent 72%)',
      }}
    />

    <svg viewBox="0 0 320 260" className="relative w-full h-auto">
      <defs>
        <linearGradient id="castleWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#262E6B" />
          <stop offset="100%" stopColor="#0D1234" />
        </linearGradient>
      </defs>

      {/* Main Castle Keep & Towers */}
      <path
        d="M30 245 L30 170 L50 170 L50 120 L65 80 L80 120 L80 165 L105 165 L105 95 L125 40 L145 95 L145 145 L175 145 L175 105 L192 65 L208 105 L208 165 L235 165 L235 130 L250 98 L265 130 L265 245 Z"
        fill="url(#castleWallGrad)"
        stroke="#80CFFF"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />

      {/* Glowing Castle Gate */}
      <path d="M128 245 L128 206 C128 192, 154 192, 154 206 L154 245 Z" fill="#B9A0FF" opacity="0.85" />

      {/* Animated Glowing Castle Windows */}
      {[
        { x: 62, y: 136, delay: 0 },
        { x: 121, y: 108, delay: 0.7 },
        { x: 121, y: 138, delay: 1.4 },
        { x: 188, y: 120, delay: 0.4 },
        { x: 246, y: 148, delay: 1.1 },
      ].map((w, idx) => (
        <motion.rect
          key={idx}
          x={w.x}
          y={w.y}
          width="8"
          height="14"
          rx="4"
          fill="#FFE0A3"
          animate={shouldAnimate ? { opacity: [0.45, 1, 0.55] } : undefined}
          transition={{ duration: 2.8 + idx * 0.3, delay: w.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* Spire Magical Lights */}
      {[
        { cx: 65, cy: 76, color: '#80CFFF' },
        { cx: 125, cy: 36, color: '#B9A0FF' },
        { cx: 192, cy: 61, color: '#80CFFF' },
        { cx: 250, cy: 94, color: '#B9A0FF' },
      ].map((sp, idx) => (
        <motion.circle
          key={idx}
          cx={sp.cx}
          cy={sp.cy}
          r="3.2"
          fill={sp.color}
          animate={shouldAnimate ? { opacity: [0.4, 1, 0.4], r: [2.5, 4.2, 2.5] } : undefined}
          transition={{ duration: 2.2, delay: idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  </div>
);

/**
 * Layer D: Independently animated reflective lake along the bottom,
 * brightening dynamically when fireworks explode.
 */
export const LakeReflectionLayer: React.FC<{
  shouldAnimate: boolean;
  reflectionFlash: number;
}> = ({ shouldAnimate, reflectionFlash }) => (
  <div
    aria-hidden="true"
    className="fixed inset-x-0 bottom-0 h-[15%] sm:h-[17%] z-[3] pointer-events-none overflow-hidden"
  >
    {/* Deep water base */}
    <div
      className="absolute inset-0"
      style={{
        background: 'linear-gradient(180deg, rgba(16,19,51,0.85) 0%, #070B22 100%)',
      }}
    />

    {/* Horizontal shimmering blue & purple light reflections */}
    <motion.div
      animate={shouldAnimate ? { x: [-24, 24, -24] } : undefined}
      transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute inset-0 transition-opacity duration-200"
      style={{
        opacity: Math.min(1, 0.55 + reflectionFlash * 0.45),
        background:
          'radial-gradient(ellipse 35% 75% at 22% 45%, rgba(128,97,217,0.55), transparent 70%), radial-gradient(ellipse 40% 80% at 52% 55%, rgba(128,207,255,0.5), transparent 72%), radial-gradient(ellipse 35% 75% at 82% 45%, rgba(185,160,255,0.55), transparent 70%)',
      }}
    />

    {/* Subtle horizontal water ripple lines */}
    <div
      className="absolute inset-0 opacity-30"
      style={{
        backgroundImage:
          'repeating-linear-gradient(180deg, rgba(128,207,255,0.22) 0px, transparent 2px, transparent 8px)',
      }}
    />
  </div>
);

const SIDE_HEARTS = [
  { x: 6, y: 34, size: 22, color: '#8061D9', dur: 6.2, rot: -12 },
  { x: 11, y: 68, size: 32, color: '#80CFFF', dur: 7.4, rot: 10 },
  { x: 18, y: 55, size: 18, color: '#B9A0FF', dur: 5.6, rot: -8 },
  { x: 89, y: 24, size: 26, color: '#80CFFF', dur: 6.8, rot: 14 },
  { x: 84, y: 46, size: 18, color: '#B9A0FF', dur: 5.9, rot: -10 },
  { x: 91, y: 66, size: 34, color: '#8061D9', dur: 7.2, rot: 8 },
  { x: 80, y: 78, size: 20, color: '#80CFFF', dur: 6.1, rot: -14 },
] as const;

/**
 * Layer E: Individual luminous blue & purple floating hearts along the sides (never covering center text).
 */
export const FloatingHeartsLayer: React.FC<{ shouldAnimate: boolean }> = ({ shouldAnimate }) => (
  <div className="fixed inset-0 z-[5] pointer-events-none overflow-hidden" aria-hidden="true">
    {SIDE_HEARTS.map((h, idx) => (
      <motion.div
        key={idx}
        style={{ left: `${h.x}%`, top: `${h.y}%` }}
        animate={
          shouldAnimate
            ? {
                y: [0, -14, 0],
                x: [0, idx % 2 === 0 ? 6 : -6, 0],
                rotate: [h.rot - 4, h.rot + 4, h.rot - 4],
                opacity: [0.65, 0.98, 0.65],
              }
            : { rotate: h.rot, opacity: 0.78 }
        }
        transition={{ duration: h.dur, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -translate-x-1/2 -translate-y-1/2"
      >
        <svg
          width={h.size}
          height={h.size}
          viewBox="0 0 24 24"
          style={{ filter: `drop-shadow(0 0 12px ${h.color})` }}
        >
          <path
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            fill={h.color}
            fillOpacity="0.72"
            stroke="#F4F2FF"
            strokeOpacity="0.65"
            strokeWidth="0.9"
          />
        </svg>
      </motion.div>
    ))}
  </div>
);
