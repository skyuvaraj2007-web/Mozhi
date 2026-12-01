import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { KeyRound, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { CinematicScene, VolumetricBeam } from '../components/transitions/CinematicCamera';
import { useJourney } from '../context/JourneyContext';
import { birthdayKeySchema } from '../lib/validations';
import { validateBirthdayKey } from '../services/journeyService';

export const BirthdayKeyPage: React.FC = () => {
  const { unlockWithBirthdayToken } = useJourney();
  const [keyInput, setKeyInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const parsed = birthdayKeySchema.safeParse({ key: keyInput });
    if (!parsed.success) {
      setErrorMessage('Oops! Think again, LUSU!');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await validateBirthdayKey(parsed.data.key);
      if (result.valid && result.stageToken) {
        unlockWithBirthdayToken(result.stageToken);
      } else {
        setErrorMessage(result.message || 'Oops! Think again, LUSU!');
      }
    } catch {
      setErrorMessage('Oops! Think again, LUSU!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden">
      <VolumetricBeam color="blue" />
      <CinematicScene shot="push-in" className="w-full max-w-md">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full cosmic-card rounded-2xl p-7 sm:p-9 text-center relative overflow-hidden"
      >
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[#101333] border border-[#80CFFF]/30 flex items-center justify-center shadow-[0_0_24px_rgba(128,207,255,0.2)]">
          <KeyRound className="w-7 h-7 text-[#80CFFF]" />
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F2FF] mb-3">
          Wait, Mozhi!
        </h1>

        <p className="text-sm sm:text-base text-[#B9B5D0] leading-relaxed mb-7">
          This little universe is locked. Only you know the secret.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="birthday-key-input" className="sr-only">
              Birthday Secret Key (DD.MM.YYYY)
            </label>
            <input
              id="birthday-key-input"
              type="text"
              inputMode="numeric"
              placeholder="DD.MM.YYYY"
              value={keyInput}
              onChange={(e) => {
                setKeyInput(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              disabled={isSubmitting}
              autoComplete="off"
              className="w-full px-5 py-3.5 rounded-xl bg-[#080E2A]/90 border border-[#8061D9]/40 focus:border-[#80CFFF] focus:outline-none focus:ring-2 focus:ring-[#80CFFF]/25 text-center text-lg tracking-[0.2em] text-[#F4F2FF] placeholder:text-[#B9B5D0]/45 transition-all"
            />
          </div>

          {errorMessage && (
            <motion.p
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm font-medium text-[#80CFFF] bg-[#101333] border border-[#80CFFF]/30 rounded-lg py-2 px-3"
            >
              {errorMessage}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !keyInput.trim()}
            className="cosmic-button w-full py-3.5 px-6 rounded-full font-semibold text-sm sm:text-base tracking-wide text-[#F4F2FF] inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#80CFFF]" />
                <span>UNLOCKING...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#80CFFF]" />
                <span>UNLOCK MY SURPRISE</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#B9B5D0]/70">
          <ShieldCheck className="w-3.5 h-3.5 text-[#8061D9]" />
          <span>Protected by server-side verification</span>
          <CosmicHeart variant="purple" size={12} />
        </div>
      </motion.div>
      </CinematicScene>
    </section>
  );
};
