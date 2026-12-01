import React, { useEffect, useRef } from 'react';
import { CosmicHeart } from '../common/CosmicHeart';

interface Star3D {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
}

const STAR_COLORS = ['#F4F2FF', '#80CFFF', '#B9A0FF', '#8061D9'] as const;

const FLOATING_HEARTS = [
  { top: '14%', left: '16%', variant: 'blue' as const, size: 15, opacity: 'opacity-40' },
  { top: '26%', right: '14%', variant: 'purple' as const, size: 13, opacity: 'opacity-35' },
  { bottom: '20%', left: '10%', variant: 'blue' as const, size: 17, opacity: 'opacity-40' },
  { bottom: '14%', right: '18%', variant: 'purple' as const, size: 14, opacity: 'opacity-35' },
];

export const GalaxyBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const starCount = isMobile ? 65 : 140;
    const maxDepth = 1000;

    const stars: Star3D[] = Array.from({ length: starCount }).map((_, idx) => ({
      x: (Math.random() - 0.5) * width * 1.6,
      y: (Math.random() - 0.5) * height * 1.6,
      z: Math.random() * maxDepth + 40,
      size: 0.9 + (idx % 3) * 0.55,
      color: STAR_COLORS[idx % STAR_COLORS.length],
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const render = () => {
      if (document.hidden) {
        animId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.z -= 0.45; // Gentle forward cosmic drift
        if (s.z <= 12) {
          s.z = maxDepth;
          s.x = (Math.random() - 0.5) * width * 1.6;
          s.y = (Math.random() - 0.5) * height * 1.6;
        }

        const scale = 320 / s.z;
        const sx = cx + s.x * scale;
        const sy = cy + s.y * scale;
        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const alpha = Math.min(0.9, (1 - s.z / maxDepth) * 1.15);
        const radius = Math.max(0.6, s.size * scale * 0.55);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Base Deep Volumetric Midnight Space */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#151839_0%,#0B102E_50%,#05081B_100%)]" />

      {/* Volumetric Nebula Clouds */}
      <div className="absolute -top-40 -left-24 w-[480px] h-[480px] rounded-full bg-[#5425A8]/28 blur-[140px]" />
      <div className="absolute -bottom-36 -right-24 w-[520px] h-[520px] rounded-full bg-[#80CFFF]/16 blur-[140px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] rounded-full bg-[#8061D9]/12 blur-[160px]" />

      {/* 3D-Projected Parallax Starfield Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Subtle Blue & Purple Floating Hearts */}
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
