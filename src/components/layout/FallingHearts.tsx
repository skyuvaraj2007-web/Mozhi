import React from 'react';

interface HeartParticle {
  left: string;
  size: number;
  color: '#80CFFF' | '#8061D9' | '#B9A0FF';
  duration: string;
  delay: string;
  sway: string;
  opacity: number;
  rotStart: string;
  rotMid: string;
  rotEnd: string;
  desktopOnly?: boolean;
}

// Strictly blue (#80CFFF), purple (#8061D9), and lavender (#B9A0FF) hearts only
const HEART_PARTICLES: readonly HeartParticle[] = [
  { left: '4%', size: 13, color: '#80CFFF', duration: '13s', delay: '-2s', sway: '18px', opacity: 0.5, rotStart: '-12deg', rotMid: '8deg', rotEnd: '20deg' },
  { left: '9%', size: 10, color: '#B9A0FF', duration: '16s', delay: '-9s', sway: '-16px', opacity: 0.4, rotStart: '10deg', rotMid: '-6deg', rotEnd: '-18deg', desktopOnly: true },
  { left: '14%', size: 16, color: '#8061D9', duration: '14.5s', delay: '-5s', sway: '22px', opacity: 0.48, rotStart: '-8deg', rotMid: '12deg', rotEnd: '26deg' },
  { left: '19%', size: 11, color: '#80CFFF', duration: '18s', delay: '-12s', sway: '-20px', opacity: 0.42, rotStart: '6deg', rotMid: '-10deg', rotEnd: '-22deg', desktopOnly: true },
  { left: '24%', size: 14, color: '#B9A0FF', duration: '12.5s', delay: '-7s', sway: '15px', opacity: 0.5, rotStart: '-14deg', rotMid: '6deg', rotEnd: '18deg' },
  { left: '29%', size: 12, color: '#8061D9', duration: '17s', delay: '-14s', sway: '-18px', opacity: 0.38, rotStart: '8deg', rotMid: '-12deg', rotEnd: '-24deg', desktopOnly: true },
  { left: '34%', size: 18, color: '#80CFFF', duration: '15s', delay: '-3s', sway: '24px', opacity: 0.45, rotStart: '-10deg', rotMid: '10deg', rotEnd: '22deg' },
  { left: '39%', size: 11, color: '#B9A0FF', duration: '19.5s', delay: '-11s', sway: '-14px', opacity: 0.4, rotStart: '12deg', rotMid: '-8deg', rotEnd: '-20deg', desktopOnly: true },
  { left: '44%', size: 15, color: '#8061D9', duration: '13.5s', delay: '-8s', sway: '20px', opacity: 0.46, rotStart: '-6deg', rotMid: '14deg', rotEnd: '24deg' },
  { left: '49%', size: 12, color: '#80CFFF', duration: '16.5s', delay: '-1s', sway: '-22px', opacity: 0.44, rotStart: '10deg', rotMid: '-10deg', rotEnd: '-20deg', desktopOnly: true },
  { left: '54%', size: 17, color: '#B9A0FF', duration: '14s', delay: '-6s', sway: '16px', opacity: 0.48, rotStart: '-12deg', rotMid: '8deg', rotEnd: '16deg' },
  { left: '59%', size: 10, color: '#80CFFF', duration: '20s', delay: '-15s', sway: '-15px', opacity: 0.38, rotStart: '8deg', rotMid: '-6deg', rotEnd: '-16deg', desktopOnly: true },
  { left: '64%', size: 14, color: '#8061D9', duration: '12.8s', delay: '-4s', sway: '22px', opacity: 0.5, rotStart: '-10deg', rotMid: '12deg', rotEnd: '22deg' },
  { left: '69%', size: 13, color: '#B9A0FF', duration: '17.5s', delay: '-13s', sway: '-24px', opacity: 0.42, rotStart: '14deg', rotMid: '-8deg', rotEnd: '-22deg', desktopOnly: true },
  { left: '74%', size: 16, color: '#80CFFF', duration: '15.5s', delay: '-10s', sway: '18px', opacity: 0.46, rotStart: '-8deg', rotMid: '10deg', rotEnd: '20deg' },
  { left: '79%', size: 11, color: '#8061D9', duration: '18.5s', delay: '-2.5s', sway: '-16px', opacity: 0.4, rotStart: '6deg', rotMid: '-12deg', rotEnd: '-24deg', desktopOnly: true },
  { left: '84%', size: 15, color: '#B9A0FF', duration: '13.2s', delay: '-7.5s', sway: '20px', opacity: 0.48, rotStart: '-12deg', rotMid: '8deg', rotEnd: '18deg' },
  { left: '89%', size: 12, color: '#80CFFF', duration: '16.2s', delay: '-11.5s', sway: '-18px', opacity: 0.44, rotStart: '10deg', rotMid: '-10deg', rotEnd: '-18deg', desktopOnly: true },
  { left: '94%', size: 14, color: '#8061D9', duration: '14.8s', delay: '-5.5s', sway: '16px', opacity: 0.46, rotStart: '-8deg', rotMid: '10deg', rotEnd: '22deg' },
];

export const FallingHearts: React.FC = React.memo(() => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-[1] overflow-hidden select-none"
      aria-hidden="true"
    >
      {HEART_PARTICLES.map((p, idx) => (
        <div
          key={idx}
          className={`falling-heart-item ${p.desktopOnly ? 'hidden sm:block' : ''}`}
          style={
            {
              left: p.left,
              '--heart-duration': p.duration,
              '--heart-delay': p.delay,
              '--heart-sway': p.sway,
              '--heart-opacity': p.opacity,
              '--heart-rot-start': p.rotStart,
              '--heart-rot-mid': p.rotMid,
              '--heart-rot-end': p.rotEnd,
            } as React.CSSProperties
          }
        >
          <svg
            width={p.size}
            height={p.size}
            viewBox="0 0 24 24"
            fill="none"
            style={{ filter: `drop-shadow(0 0 6px ${p.color}88)` }}
          >
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill={p.color}
            />
          </svg>
        </div>
      ))}
    </div>
  );
});

FallingHearts.displayName = 'FallingHearts';
