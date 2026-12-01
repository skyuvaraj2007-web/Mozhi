import React, { useEffect, useRef } from 'react';
import type { CountdownPhase } from './countdownSchedule';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  size: 'small' | 'normal' | 'grand';
  trail: Array<{ x: number; y: number }>;
}

interface SparkParticle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  radius: number;
  isSecondary?: boolean;
}

interface HeartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  alpha: number;
  decay: number;
  color: string;
}

const FIREWORK_PALETTE = ['#80CFFF', '#38A3FF', '#8061D9', '#5425A8', '#B9A0FF'] as const;

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = size * 0.8;

  const s = size * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.7);
  ctx.bezierCurveTo(-s * 1.1, -s * 0.1, -s * 1.1, -s * 0.9, -s * 0.45, -s * 0.9);
  ctx.bezierCurveTo(-s * 0.1, -s * 0.9, 0, -s * 0.55, 0, -s * 0.55);
  ctx.bezierCurveTo(0, -s * 0.55, s * 0.1, -s * 0.9, s * 0.45, -s * 0.9);
  ctx.bezierCurveTo(s * 1.1, -s * 0.9, s * 1.1, -s * 0.1, 0, s * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

interface FireworksEngineProps {
  phase: CountdownPhase;
  reducedMotion: boolean;
  onExplosion?: (intensity: number, xNorm: number, size: 'normal' | 'grand') => void;
}

/**
 * Full-screen Canvas 2D fireworks launcher + midnight heart explosion engine.
 */
export const FireworksEngine: React.FC<FireworksEngineProps> = ({
  phase,
  reducedMotion,
  onExplosion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<CountdownPhase>(phase);
  const onExplosionRef = useRef(onExplosion);
  const midnightTriggeredRef = useRef(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    onExplosionRef.current = onExplosion;
  }, [onExplosion]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: Rocket[] = [];
    const particles: SparkParticle[] = [];
    const hearts: HeartParticle[] = [];

    const spawnRocket = (side?: 'left' | 'right' | 'center', forcedSize?: Rocket['size']) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const chosenSide = side ?? (Math.random() < 0.45 ? 'left' : Math.random() < 0.85 ? 'right' : 'center');
      const startX =
        chosenSide === 'left'
          ? w * (0.08 + Math.random() * 0.2)
          : chosenSide === 'right'
            ? w * (0.72 + Math.random() * 0.2)
            : w * (0.35 + Math.random() * 0.3);
      const targetY = h * (0.14 + Math.random() * 0.26);
      const color = FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
      const size: Rocket['size'] =
        forcedSize ?? (Math.random() < 0.35 ? 'grand' : Math.random() < 0.7 ? 'normal' : 'small');

      rockets.push({
        x: startX,
        y: h * 0.88,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(8.5 + Math.random() * 3.5),
        targetY,
        color,
        size,
        trail: [],
      });
    };

    const explodeRocket = (r: Rocket) => {
      const countBase = r.size === 'grand' ? 76 : r.size === 'normal' ? 48 : 28;
      const count = isMobile ? Math.floor(countBase * 0.55) : countBase;
      const speedMax = r.size === 'grand' ? 6.2 : r.size === 'normal' ? 4.6 : 3.2;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 1.2 + Math.random() * speedMax;
        const pColor =
          Math.random() < 0.7
            ? r.color
            : FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
        particles.push({
          x: r.x,
          y: r.y,
          prevX: r.x,
          prevY: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: pColor,
          radius: r.size === 'grand' ? 2.4 : 1.8,
        });
      }

      // Secondary outer sparkles
      const sparkleCount = isMobile ? 8 : 16;
      for (let i = 0; i < sparkleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = speedMax * (0.8 + Math.random() * 0.45);
        particles.push({
          x: r.x,
          y: r.y,
          prevX: r.x,
          prevY: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.95,
          decay: 0.02 + Math.random() * 0.015,
          color: '#F4F2FF',
          radius: 1.4,
          isSecondary: true,
        });
      }

      onExplosionRef.current?.(
        r.size === 'grand' ? 1.0 : 0.6,
        r.x / Math.max(1, window.innerWidth),
        r.size === 'grand' ? 'grand' : 'normal'
      );
    };

    const spawnMidnightHeartExplosion = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.48;
      const count = isMobile ? 38 : 72;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const isForeground = i % 5 === 0;
        const speed = isForeground ? 2.6 + Math.random() * 3.4 : 1.4 + Math.random() * 3.8;
        const color = FIREWORK_PALETTE[i % FIREWORK_PALETTE.length];
        hearts.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          size: isForeground ? 26 + Math.random() * 14 : 11 + Math.random() * 11,
          rotation: (Math.random() - 0.5) * 0.7,
          vRot: (Math.random() - 0.5) * 0.03,
          alpha: 1,
          decay: isForeground ? 0.0045 : 0.0065,
          color,
        });
      }
    };

    // Launch initial pair for instant visual life
    spawnRocket('left', 'grand');
    spawnRocket('right', 'normal');

    let lastSpawn = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (document.hidden) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const currentPhase = phaseRef.current;

      if (currentPhase === 'midnight-celebration' && !midnightTriggeredRef.current) {
        midnightTriggeredRef.current = true;
        spawnRocket('left', 'grand');
        spawnRocket('right', 'grand');
        spawnRocket('center', 'grand');
        spawnMidnightHeartExplosion();
      } else if (currentPhase !== 'midnight-celebration') {
        midnightTriggeredRef.current = false;
      }

      const spawnInterval =
        currentPhase === 'midnight-celebration'
          ? isMobile
            ? 550
            : 380
          : currentPhase === 'final-countdown'
            ? 750
            : 1350;

      if (now - lastSpawn > spawnInterval) {
        lastSpawn = now;
        spawnRocket();
      }

      // Update & draw rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = r.color;
          ctx.globalAlpha = (t + 1) / r.trail.length;
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (r.y <= r.targetY || r.vy >= -0.5) {
          explodeRocket(r);
          rockets.splice(i, 1);
        }
      }

      // Update & draw firework spark trails
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.045;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw midnight heart explosion particles
      for (let i = hearts.length - 1; i >= 0; i--) {
        const hp = hearts[i];
        hp.vx *= 0.985;
        hp.vy = hp.vy * 0.985 + 0.015;
        hp.x += hp.vx;
        hp.y += hp.vy;
        hp.rotation += hp.vRot;
        hp.alpha -= hp.decay;

        if (hp.alpha <= 0) {
          hearts.splice(i, 1);
          continue;
        }

        drawHeart(ctx, hp.x, hp.y, hp.size, hp.rotation, hp.color, hp.alpha);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="countdown-fireworks-canvas"
      className="fixed inset-0 z-[4] pointer-events-none"
      aria-hidden="true"
    />
  );
};
