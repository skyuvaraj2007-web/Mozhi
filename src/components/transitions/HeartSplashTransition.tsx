import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { StageId } from '../../types';

interface EntranceProfile {
  label: string;
  portalScale: number;
  glowColor: string;
  accentKind: 'fireworks' | 'frames' | 'sparkles' | 'gift' | 'hearts' | 'portal';
}

export const STAGE_ENTRANCE_PROFILES: Record<StageId, EntranceProfile> = {
  welcome: {
    label: 'Galaxy awakening',
    portalScale: 2.8,
    glowColor: 'rgba(128,207,255,0.45)',
    accentKind: 'sparkles',
  },
  'birthday-key': {
    label: 'Magical heart portal',
    portalScale: 3.0,
    glowColor: 'rgba(185,160,255,0.5)',
    accentKind: 'portal',
  },
  'birthday-reveal': {
    label: 'Heart explosion and fireworks',
    portalScale: 3.3,
    glowColor: 'rgba(128,207,255,0.6)',
    accentKind: 'fireworks',
  },
  'little-gift': {
    label: 'Glowing gift portal',
    portalScale: 3.0,
    glowColor: 'rgba(128,97,217,0.55)',
    accentKind: 'gift',
  },
  'balloon-game': {
    label: 'Floating heart shower',
    portalScale: 3.0,
    glowColor: 'rgba(128,207,255,0.5)',
    accentKind: 'hearts',
  },
  memories: {
    label: 'Polaroid and sparkle reveal',
    portalScale: 3.0,
    glowColor: 'rgba(185,160,255,0.5)',
    accentKind: 'frames',
  },
  'personal-gift': {
    label: 'Magical gift opening',
    portalScale: 3.1,
    glowColor: 'rgba(128,97,217,0.55)',
    accentKind: 'gift',
  },
  'tea-corner': {
    label: 'Floating hearts and warm cosmic glow',
    portalScale: 2.9,
    glowColor: 'rgba(128,207,255,0.48)',
    accentKind: 'hearts',
  },
  nicknames: {
    label: 'Playful heart burst',
    portalScale: 3.0,
    glowColor: 'rgba(185,160,255,0.55)',
    accentKind: 'hearts',
  },
  poetry: {
    label: 'Soft elegant sparkles',
    portalScale: 2.9,
    glowColor: 'rgba(185,160,255,0.45)',
    accentKind: 'sparkles',
  },
  'secret-messages': {
    label: 'Envelope and sparkle reveal',
    portalScale: 3.0,
    glowColor: 'rgba(128,207,255,0.5)',
    accentKind: 'sparkles',
  },
  'birthday-cake': {
    label: 'Birthday light explosion',
    portalScale: 3.2,
    glowColor: 'rgba(128,207,255,0.58)',
    accentKind: 'fireworks',
  },
  'final-gift': {
    label: 'Premium glowing portal',
    portalScale: 3.2,
    glowColor: 'rgba(128,97,217,0.6)',
    accentKind: 'gift',
  },
  'final-password': {
    label: 'Mysterious galaxy reveal',
    portalScale: 3.0,
    glowColor: 'rgba(185,160,255,0.52)',
    accentKind: 'portal',
  },
  'special-photo-gift': {
    label: 'Magical photo-frame reveal',
    portalScale: 3.3,
    glowColor: 'rgba(128,207,255,0.58)',
    accentKind: 'frames',
  },
  constellation: {
    label: 'Interactive starlight constellation',
    portalScale: 3.3,
    glowColor: 'rgba(128,207,255,0.6)',
    accentKind: 'sparkles',
  },
  'treasure-hunt': {
    label: 'Cosmic treasure map reveal',
    portalScale: 3.2,
    glowColor: 'rgba(185,160,255,0.58)',
    accentKind: 'portal',
  },
  'make-a-wish': {
    label: 'Shooting star wish awakening',
    portalScale: 3.4,
    glowColor: 'rgba(128,207,255,0.65)',
    accentKind: 'sparkles',
  },
  'final-reveal': {
    label: 'Grand cinematic heart explosion',
    portalScale: 3.8,
    glowColor: 'rgba(128,207,255,0.7)',
    accentKind: 'fireworks',
  },
};

const GATHER_POINTS: readonly {
  sx: number;
  sy: number;
  size: number;
  color: string;
  desktopOnly?: boolean;
}[] = [
  { sx: -160, sy: -110, size: 15, color: '#80CFFF' },
  { sx: 160, sy: -105, size: 14, color: '#B9A0FF' },
  { sx: -185, sy: 15, size: 16, color: '#8061D9', desktopOnly: true },
  { sx: 185, sy: 20, size: 15, color: '#80CFFF', desktopOnly: true },
  { sx: -125, sy: 125, size: 14, color: '#B9A0FF' },
  { sx: 130, sy: 120, size: 16, color: '#8061D9' },
];

const EXPLOSION_HEARTS: readonly {
  angleDeg: number;
  distance: number;
  size: number;
  color: string;
  rotate: number;
  delay: number;
  desktopOnly?: boolean;
}[] = [
  { angleDeg: 0, distance: 160, size: 18, color: '#80CFFF', rotate: 24, delay: 0.28 },
  { angleDeg: 35, distance: 205, size: 14, color: '#B9A0FF', rotate: -22, delay: 0.31, desktopOnly: true },
  { angleDeg: 70, distance: 175, size: 20, color: '#8061D9', rotate: 28, delay: 0.29 },
  { angleDeg: 108, distance: 215, size: 13, color: '#80CFFF', rotate: -18, delay: 0.32, desktopOnly: true },
  { angleDeg: 145, distance: 165, size: 17, color: '#B9A0FF', rotate: 24, delay: 0.3 },
  { angleDeg: 180, distance: 195, size: 19, color: '#80CFFF', rotate: -24, delay: 0.28 },
  { angleDeg: 218, distance: 175, size: 15, color: '#8061D9', rotate: 30, delay: 0.31, desktopOnly: true },
  { angleDeg: 255, distance: 210, size: 14, color: '#B9A0FF', rotate: -20, delay: 0.29 },
  { angleDeg: 292, distance: 165, size: 18, color: '#80CFFF', rotate: 22, delay: 0.3, desktopOnly: true },
  { angleDeg: 328, distance: 190, size: 16, color: '#8061D9', rotate: -26, delay: 0.32 },
];

const SPARKLES = Array.from({ length: 12 }).map((_, idx) => ({
  angleDeg: idx * 30 + 12,
  distance: 200 + (idx % 3) * 30,
  size: idx % 2 === 0 ? 5 : 4,
  color: idx % 2 === 0 ? '#80CFFF' : '#B9A0FF',
  delay: 0.3 + (idx % 4) * 0.03,
  desktopOnly: idx % 2 === 1,
}));

interface HeartSplashTransitionProps {
  splashId: number;
  targetStage: StageId;
}

export const HeartSplashTransition: React.FC<HeartSplashTransitionProps> = ({
  splashId,
  targetStage,
}) => {
  const [visibleSplashId, setVisibleSplashId] = useState<number | null>(null);

  useEffect(() => {
    if (splashId <= 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisibleSplashId(null);
      return;
    }

    setVisibleSplashId(splashId);
    const timer = window.setTimeout(() => {
      setVisibleSplashId((curr) => (curr === splashId ? null : curr));
    }, 1250);

    return () => {
      window.clearTimeout(timer);
    };
  }, [splashId]);

  if (visibleSplashId === null) {
    return null;
  }

  const profile = STAGE_ENTRANCE_PROFILES[targetStage];

  return (
    <motion.div
      key={visibleSplashId}
      data-testid="heart-splash-overlay"
      data-stage-entrance={targetStage}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      {/* Step 1: Environmental Theater Dimming */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.65, 0] }}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 bg-[#040718]"
      />

      {/* Step 2: Blue & purple energy hearts gathering towards the centre */}
      {GATHER_POINTS.map((gp, idx) => (
        <motion.div
          key={`gather-${idx}`}
          initial={{ x: gp.sx, y: gp.sy, scale: 0.7, opacity: 0 }}
          animate={{ x: 0, y: 0, scale: [0.7, 1, 0.3], opacity: [0, 0.85, 0] }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute ${gp.desktopOnly ? 'hidden sm:block' : ''}`}
        >
          <svg width={gp.size} height={gp.size} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill={gp.color}
            />
          </svg>
        </motion.div>
      ))}

      {/* Step 3: Glowing heart formation + cosmic light wave */}
      <motion.div
        initial={{ scale: 0.25, opacity: 0 }}
        animate={{ scale: [0.25, 1.15, 2.3], opacity: [0, 0.85, 0] }}
        transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute w-44 h-44 rounded-full blur-xl"
        style={{
          background: `radial-gradient(circle, ${profile.glowColor} 0%, rgba(128,97,217,0.3) 48%, transparent 75%)`,
        }}
      />

      {/* Step 4: Expanding luminous heart-shaped portal + shockwave energy ring */}
      <motion.div
        initial={{ scale: 0.25, opacity: 0 }}
        animate={{ scale: [0.25, 3.6], opacity: [0, 0.55, 0] }}
        transition={{ duration: 0.9, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="absolute w-44 h-44 rounded-full border border-[#80CFFF]/60 shadow-[0_0_32px_rgba(128,207,255,0.45)]"
      />
      <motion.svg
        width="180"
        height="180"
        viewBox="0 0 24 24"
        fill="none"
        initial={{ scale: 0.2, opacity: 0 }}
        animate={{ scale: [0.2, 1.2, profile.portalScale + 0.5], opacity: [0, 0.95, 0] }}
        transition={{ duration: 0.92, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="absolute"
        style={{ filter: 'drop-shadow(0 0 24px rgba(128,207,255,0.75))' }}
      >
        <defs>
          <linearGradient id="heartPortalStroke" x1="2" y1="3" x2="22" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#80CFFF" />
            <stop offset="50%" stopColor="#B9A0FF" />
            <stop offset="100%" stopColor="#8061D9" />
          </linearGradient>
        </defs>
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          stroke="url(#heartPortalStroke)"
          strokeWidth="1.2"
          fill="rgba(128,97,217,0.12)"
        />
      </motion.svg>

      {/* Step 3b: Outward exploding blue & purple hearts */}
      {EXPLOSION_HEARTS.map((h, idx) => {
        const rad = (h.angleDeg * Math.PI) / 180;
        const tx = Math.cos(rad) * h.distance;
        const ty = Math.sin(rad) * h.distance;

        return (
          <motion.div
            key={`heart-${idx}`}
            initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
            animate={{ x: tx, y: ty, scale: 1.05, opacity: [0, 0.95, 0], rotate: h.rotate }}
            transition={{
              duration: 0.72,
              delay: h.delay,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`absolute ${h.desktopOnly ? 'hidden sm:block' : ''}`}
          >
            <svg
              width={h.size}
              height={h.size}
              viewBox="0 0 24 24"
              fill="none"
              style={{ filter: `drop-shadow(0 0 8px ${h.color})` }}
            >
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill={h.color}
              />
            </svg>
          </motion.div>
        );
      })}

      {/* Step 5: Destination-specific entrance particle variation */}
      {profile.accentKind === 'frames' &&
        [-110, 110].map((offsetX, idx) => (
          <motion.div
            key={`frame-${idx}`}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 0 }}
            animate={{
              x: offsetX,
              y: idx === 0 ? -45 : 45,
              scale: 1,
              opacity: [0, 0.65, 0],
              rotate: idx === 0 ? -12 : 12,
            }}
            transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute w-12 h-14 rounded-md border border-[#B9A0FF]/60 bg-[#151839]/30"
          />
        ))}

      {SPARKLES.map((s, idx) => {
        const rad = (s.angleDeg * Math.PI) / 180;
        const mult = profile.accentKind === 'fireworks' ? 1.25 : 1;
        const tx = Math.cos(rad) * s.distance * mult;
        const ty = Math.sin(rad) * s.distance * mult;

        return (
          <motion.span
            key={`sparkle-${idx}`}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 0 }}
            animate={{ x: tx, y: ty, scale: [0.4, 1.2, 0], opacity: [0, 0.95, 0] }}
            transition={{
              duration: 0.7,
              delay: s.delay,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`absolute rounded-full ${s.desktopOnly ? 'hidden sm:block' : ''}`}
            style={{
              width: `${s.size}px`,
              height: `${s.size}px`,
              backgroundColor: s.color,
              boxShadow: `0 0 10px ${s.color}`,
            }}
          />
        );
      })}
    </motion.div>
  );
};
