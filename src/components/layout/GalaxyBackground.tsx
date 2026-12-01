import React from 'react';
import { CosmicHeart } from '../common/CosmicHeart';

const STARS = [
  { top: '8%', left: '12%', size: 2, color: '#80CFFF', delay: '0s' },
  { top: '16%', left: '82%', size: 2.5, color: '#B9A0FF', delay: '0.8s' },
  { top: '24%', left: '34%', size: 1.5, color: '#F4F2FF', delay: '1.4s' },
  { top: '38%', left: '91%', size: 2, color: '#80CFFF', delay: '2.1s' },
  { top: '45%', left: '7%', size: 2, color: '#B9A0FF', delay: '0.4s' },
  { top: '58%', left: '76%', size: 1.5, color: '#F4F2FF', delay: '1.8s' },
  { top: '67%', left: '21%', size: 2.5, color: '#80CFFF', delay: '1.1s' },
  { top: '78%', left: '87%', size: 2, color: '#B9A0FF', delay: '2.6s' },
  { top: '86%', left: '44%', size: 1.5, color: '#80CFFF', delay: '0.5s' },
  { top: '91%', left: '15%', size: 2, color: '#B9A0FF', delay: '1.9s' },
];

const FLOATING_HEARTS = [
  { top: '14%', left: '16%', variant: 'blue' as const, size: 15, opacity: 'opacity-45' },
  { top: '26%', right: '14%', variant: 'purple' as const, size: 13, opacity: 'opacity-40' },
  { bottom: '20%', left: '10%', variant: 'blue' as const, size: 17, opacity: 'opacity-45' },
  { bottom: '14%', right: '18%', variant: 'purple' as const, size: 14, opacity: 'opacity-35' },
];

export const GalaxyBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Base midnight gradient */}
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#080E2A_0%,#101333_55%,#080E2A_100%)]" />

      {/* Nebula radial glows */}
      <div className="absolute -top-36 -left-24 w-[420px] h-[420px] rounded-full bg-[#5425A8]/25 blur-[130px]" />
      <div className="absolute -bottom-32 -right-24 w-[460px] h-[460px] rounded-full bg-[#80CFFF]/15 blur-[130px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] rounded-full bg-[#8061D9]/10 blur-[150px]" />

      {/* Twinkling stars */}
      {STARS.map((star, idx) => (
        <div
          key={idx}
          className="absolute rounded-full animate-pulse"
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size * 2}px`,
            height: `${star.size * 2}px`,
            backgroundColor: star.color,
            boxShadow: `0 0 10px ${star.color}`,
            animationDelay: star.delay,
            animationDuration: '3.2s',
          }}
        />
      ))}

      {/* Subtle blue & purple floating hearts */}
      {FLOATING_HEARTS.map((heart, idx) => (
        <div
          key={idx}
          className={`absolute animate-pulse ${heart.opacity}`}
          style={{
            top: heart.top,
            left: heart.left,
            right: heart.right,
            bottom: heart.bottom,
            animationDuration: `${3.5 + idx * 0.7}s`,
          }}
        >
          <CosmicHeart
            variant={heart.variant}
            size={heart.size}
            className={
              heart.variant === 'blue'
                ? 'drop-shadow-[0_0_8px_rgba(128,207,255,0.6)]'
                : 'drop-shadow-[0_0_8px_rgba(185,160,255,0.6)]'
            }
          />
        </div>
      ))}
    </div>
  );
};
