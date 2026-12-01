import React, { useEffect, useRef } from 'react';

interface FireworksCanvasProps {
  active?: boolean;
  intensity?: 'normal' | 'high';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  decay: number;
}

const COSMIC_COLORS = ['#80CFFF', '#B9A0FF', '#8061D9', '#5425A8', '#F4F2FF'];

export const FireworksCanvas: React.FC<FireworksCanvasProps> = ({
  active = true,
  intensity = 'normal',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const particles: Particle[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const createBurst = (cx: number, cy: number) => {
      const count = intensity === 'high' ? 42 : 26;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.5 + Math.random() * 4.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: COSMIC_COLORS[Math.floor(Math.random() * COSMIC_COLORS.length)],
          size: 1.8 + Math.random() * 2.2,
          decay: 0.012 + Math.random() * 0.012,
        });
      }
    };

    // Initial celebratory bursts
    createBurst(canvas.width * 0.3, canvas.height * 0.32);
    createBurst(canvas.width * 0.7, canvas.height * 0.28);

    const interval = window.setInterval(
      () => {
        createBurst(
          canvas.width * (0.18 + Math.random() * 0.64),
          canvas.height * (0.15 + Math.random() * 0.4)
        );
      },
      intensity === 'high' ? 900 : 1500
    );

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.035; // gentle gravity
        p.vx *= 0.99;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(interval);
      window.removeEventListener('resize', resize);
    };
  }, [active, intensity]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-20"
      aria-hidden="true"
    />
  );
};
