import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Loader2, Sparkles, Star, Wand2 } from 'lucide-react';
import wishBg from '../assets/scenes/wish-bg.jpg';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { FireworksCanvas } from '../components/common/FireworksCanvas';
import {
  DriftingFirefliesLayer,
  LakeReflectionShimmer,
  SoftNebulaPulse,
  TwinklingStarsLayer,
  use2DMotionControl,
} from '../components/scenes/Atmosphere2D';
import { useJourney } from '../context/JourneyContext';
import { visitorWishSchema } from '../lib/validations';
import { submitVisitorWish } from '../services/journeyService';

const WISH_TRAIL_SPARKLES = [
  { id: 1, dx: -28, dy: 14, delay: 0.15, color: '#80CFFF', size: 6 },
  { id: 2, dx: 22, dy: 24, delay: 0.28, color: '#B9A0FF', size: 5 },
  { id: 3, dx: -18, dy: -16, delay: 0.42, color: '#FFE099', size: 7 },
  { id: 4, dx: 30, dy: -10, delay: 0.56, color: '#8061D9', size: 5 },
  { id: 5, dx: -24, dy: 20, delay: 0.72, color: '#F4F2FF', size: 4 },
  { id: 6, dx: 16, dy: 18, delay: 0.88, color: '#80CFFF', size: 6 },
  { id: 7, dx: -12, dy: -22, delay: 1.02, color: '#B9A0FF', size: 5 },
  { id: 8, dx: 26, dy: -14, delay: 1.18, color: '#FFE099', size: 6 },
] as const;

export const MakeAWishPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const { shouldAnimate } = use2DMotionControl();

  const [wishText, setWishText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);
  const [wishSent, setWishSent] = useState(false);
  const launchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }
    };
  }, []);

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || isLaunching || wishSent) return;

    const parsed = visitorWishSchema.safeParse({ wishMessage: wishText });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Please write your birthday wish first.');
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);

    try {
      const result = await submitVisitorWish(parsed.data.wishMessage);
      if (!result.ok) {
        setIsSaving(false);
        setErrorMessage(
          result.error ?? 'Could not save your wish right now. Please try again in a moment.'
        );
        return;
      }

      setIsSaving(false);
      setIsLaunching(true);
      const delayMs = shouldAnimate ? 1550 : 120;
      launchTimerRef.current = window.setTimeout(() => {
        setIsLaunching(false);
        setWishSent(true);
      }, delayMs);
    } catch {
      setIsSaving(false);
      setErrorMessage('Could not save your wish right now. Please try again in a moment.');
    }
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between px-4 sm:px-8 py-6 sm:py-10">
      {/* Layer 1: Realistic 2D Lakeside Cabin & Starry Night Background */}
      <motion.div
        aria-hidden="true"
        animate={shouldAnimate ? { scale: [1.02, 1.045, 1.02], x: [0, 6, 0] } : undefined}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed inset-0 z-0 pointer-events-none"
      >
        <img
          src={wishBg}
          alt=""
          className="w-full h-full object-cover object-center select-none"
        />
        <div className="absolute inset-0 bg-[#080E2A]/18" />
      </motion.div>

      {/* Layer 2: Independent 2D Atmospheric Animations */}
      <div className="fixed inset-0 z-[1] pointer-events-none">
        <SoftNebulaPulse shouldAnimate={shouldAnimate} />
        <TwinklingStarsLayer shouldAnimate={shouldAnimate} />
        <LakeReflectionShimmer shouldAnimate={shouldAnimate} />
        <DriftingFirefliesLayer shouldAnimate={shouldAnimate} tint="gold" />

        {/* Warm Cabin Lights Soft Glow on Left Side */}
        <motion.div
          animate={shouldAnimate ? { opacity: [0.42, 0.72, 0.42] } : undefined}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[10%] top-[52%] w-48 h-40 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255, 188, 102, 0.42), transparent 72%)',
            mixBlendMode: 'screen',
          }}
        />

        {/* Ambient Diagonal Shooting Star */}
        {shouldAnimate && !isLaunching && (
          <motion.div
            initial={{ left: '72%', top: '16%', opacity: 0 }}
            animate={{
              left: ['72%', '24%'],
              top: ['16%', '36%'],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 4.2,
              repeat: Infinity,
              repeatDelay: 2.2,
              ease: 'easeOut',
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{ rotate: '-22deg' }}
          >
            <div className="relative flex items-center">
              <div
                className="w-3.5 h-3.5 rounded-full bg-[#FFF7DF]"
                style={{
                  boxShadow: '0 0 18px #FFE099, 0 0 36px #B9A0FF, 0 0 54px #80CFFF',
                }}
              />
              <div
                className="w-44 sm:w-72 h-1 rounded-full -ml-1"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,244,210,0.95) 0%, rgba(185,160,255,0.7) 45%, rgba(128,207,255,0.25) 78%, transparent 100%)',
                }}
              />
            </div>
          </motion.div>
        )}

        {/* Colourful Flying Wish Star + Particle Trail on Submission */}
        {isLaunching && (
          <motion.div
            initial={{ left: '50%', top: '68%', scale: 0.9, opacity: 0 }}
            animate={{
              left: ['50%', '62%', '76%'],
              top: ['68%', '42%', '15%'],
              scale: [0.95, 1.45, 0.75, 0.18],
              opacity: [0, 1, 1, 0],
            }}
            transition={{ duration: 1.65, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          >
            {/* Colourful fading particle trail behind the star */}
            <div
              className="absolute right-3 top-1/2 -translate-y-1/2 w-36 sm:w-56 h-2 rounded-full blur-[1px]"
              style={{
                transform: 'rotate(-42deg)',
                transformOrigin: 'right center',
                background:
                  'linear-gradient(270deg, #FFFFFF 0%, #FFE099 22%, #B9A0FF 52%, #8061D9 75%, rgba(128,207,255,0) 100%)',
              }}
            />

            {/* Spreading blue, purple, lavender, golden & white sparkles */}
            {WISH_TRAIL_SPARKLES.map((sp) => (
              <motion.span
                key={sp.id}
                initial={{ x: 0, y: 0, opacity: 0.95, scale: 1 }}
                animate={{ x: sp.dx, y: sp.dy, opacity: 0, scale: 0.2 }}
                transition={{ duration: 0.85, delay: sp.delay * 0.4, ease: 'easeOut' }}
                style={{
                  width: sp.size,
                  height: sp.size,
                  backgroundColor: sp.color,
                  boxShadow: `0 0 10px ${sp.color}`,
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              />
            ))}

            {/* Glowing Wish Star Core */}
            <div
              className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-[#FFE099] via-[#F4F2FF] to-[#80CFFF] flex items-center justify-center"
              style={{
                boxShadow: '0 0 28px #FFE099, 0 0 48px #B9A0FF, 0 0 72px #80CFFF',
              }}
            >
              <Star className="w-4 h-4 text-[#FFFFFF] fill-[#FFFFFF]" />
            </div>
          </motion.div>
        )}
      </div>

      {wishSent && <FireworksCanvas active intensity="high" />}

      {/* Top Center Heading */}
      <header className="relative z-20 pointer-events-none text-center max-w-xl mx-auto pt-1">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] drop-shadow-[0_2px_18px_rgba(8,14,42,0.85)]">
          Make a Wish
        </h1>
        <div className="mt-1.5 flex items-center justify-center gap-3 text-xs sm:text-sm text-[#B9B5D0]">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#80CFFF]/70" />
          <span>Let your dreams reach the stars</span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#80CFFF]/70" />
        </div>
      </header>

      {/* Lower-Center Translucent Glass Wish Panel */}
      <div className="relative z-20 w-full max-w-lg mx-auto pb-4">
        <AnimatePresence mode="wait">
          {!wishSent ? (
            <motion.form
              key="wish-form"
              onSubmit={handleWishSubmit}
              initial={shouldAnimate ? { opacity: 0, scale: 0.96, y: 12 } : false}
              animate={{ opacity: isLaunching ? 0.45 : 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -16 }}
              transition={{ duration: 0.45 }}
              className="w-full rounded-3xl p-6 sm:p-7 bg-[#080E2A]/62 backdrop-blur-xl border border-[#B9A0FF]/45 shadow-[0_0_40px_rgba(128,97,217,0.3)] space-y-4 text-center"
            >
              <div className="inline-flex items-center justify-center gap-2 text-base sm:text-lg font-display text-[#F4F2FF]">
                <Wand2 className="w-4 h-4 text-[#B9A0FF]" />
                <span>What is your wish?</span>
              </div>

              <div>
                <label htmlFor="birthday-wish-input" className="sr-only">
                  What is your wish?
                </label>
                <input
                  id="birthday-wish-input"
                  type="text"
                  value={wishText}
                  disabled={isSaving || isLaunching}
                  onChange={(e) => {
                    setWishText(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Type your wish here..."
                  className="w-full px-5 py-3.5 rounded-full bg-[#080E2A]/75 border border-[#B9A0FF]/35 focus:border-[#80CFFF] focus:outline-none text-sm sm:text-base text-[#F4F2FF] placeholder:text-[#B9B5D0]/55 disabled:opacity-70"
                />
              </div>

              {errorMessage && (
                <p role="alert" className="text-xs sm:text-sm text-[#FFB4C8]">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={!wishText.trim() || isSaving || isLaunching}
                className={`cosmic-button px-8 py-3 rounded-full font-semibold text-sm sm:text-base text-[#F4F2FF] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-all ${
                  isLaunching
                    ? 'shadow-[0_0_38px_#FFE099,0_0_64px_#B9A0FF]'
                    : 'shadow-[0_0_24px_rgba(128,207,255,0.35)]'
                }`}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 text-[#80CFFF] animate-spin" />
                    <span>Saving your wish...</span>
                  </>
                ) : (
                  <>
                    <span>{isLaunching ? 'Sending to the Stars...' : 'Make My Wish'}</span>
                    <Sparkles className="w-4 h-4 text-[#FFE4A0]" />
                  </>
                )}
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="wish-celebration"
              initial={shouldAnimate ? { opacity: 0, y: 16, scale: 0.94 } : false}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="w-full rounded-3xl p-7 sm:p-8 bg-[#080E2A]/78 backdrop-blur-xl border border-[#80CFFF]/45 shadow-[0_0_45px_rgba(128,207,255,0.3)] flex flex-col items-center text-center"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#5425A8] to-[#80CFFF] flex items-center justify-center mb-3 shadow-[0_0_28px_rgba(128,207,255,0.65)]">
                <Star className="w-6 h-6 text-white fill-white" />
              </div>

              <h2 className="font-display text-2xl sm:text-3xl text-[#80CFFF] mb-2">
                Your wish is now among the stars! ✨
              </h2>
              <p className="text-sm text-[#B9B5D0] mb-5 flex items-center gap-2">
                <CosmicHeart variant="blue" size={14} />
                <span>May every dream you carry come true, Mozhi.</span>
                <CosmicHeart variant="purple" size={14} />
              </p>

              <button
                type="button"
                onClick={() => advanceTo('final-reveal')}
                className="cosmic-button inline-flex items-center gap-3 px-7 py-3 rounded-full font-semibold text-sm sm:text-base text-[#F4F2FF] cursor-pointer"
              >
                <span>CONTINUE TO FINAL REVEAL</span>
                <ArrowRight className="w-4 h-4 text-[#80CFFF]" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
