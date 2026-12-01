import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type CameraShot = 'establishing' | 'push-in' | 'dramatic-reveal' | 'orbit';

interface CinematicSceneProps {
  children: React.ReactNode;
  shot?: CameraShot;
  className?: string;
}

const SHOT_VARIANTS: Record<
  CameraShot,
  { initial: { opacity: number; scale: number; y: number }; animate: { opacity: number; scale: number; y: number } }
> = {
  establishing: {
    initial: { opacity: 0, scale: 1.05, y: 12 },
    animate: { opacity: 1, scale: 1, y: 0 },
  },
  'push-in': {
    initial: { opacity: 0, scale: 0.93, y: 14 },
    animate: { opacity: 1, scale: 1, y: 0 },
  },
  'dramatic-reveal': {
    initial: { opacity: 0, scale: 0.9, y: 20 },
    animate: { opacity: 1, scale: 1, y: 0 },
  },
  orbit: {
    initial: { opacity: 0, scale: 0.96, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0 },
  },
};

export const CinematicScene: React.FC<CinematicSceneProps> = ({
  children,
  shot = 'establishing',
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const v = SHOT_VARIANTS[shot];

  return (
    <motion.div
      initial={prefersReducedMotion ? false : v.initial}
      animate={v.animate}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface VolumetricBeamProps {
  color?: 'blue' | 'purple';
  className?: string;
}

export const VolumetricBeam: React.FC<VolumetricBeamProps> = ({
  color = 'purple',
  className = '',
}) => {
  const gradient =
    color === 'blue'
      ? 'from-[#80CFFF]/22 via-[#8061D9]/10 to-transparent'
      : 'from-[#B9A0FF]/22 via-[#5425A8]/12 to-transparent';

  return (
    <div
      className={`pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[340px] sm:w-[480px] h-[75vh] bg-gradient-to-b ${gradient} blur-3xl opacity-75 ${className}`}
      aria-hidden="true"
    />
  );
};
