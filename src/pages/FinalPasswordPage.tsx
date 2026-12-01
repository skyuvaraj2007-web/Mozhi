import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { useJourney } from '../context/JourneyContext';
import { finalPasswordSchema } from '../lib/validations';
import { validateFinalPassword } from '../services/journeyService';

export const FinalPasswordPage: React.FC = () => {
  const { birthdayToken, unlockWithFinalToken } = useJourney();
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const parsed = finalPasswordSchema.safeParse({ password: passwordInput });
    if (!parsed.success) {
      setErrorMessage('Hehe! Think again, Mozhi!');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await validateFinalPassword(parsed.data.password, birthdayToken);
      if (result.valid && result.stageToken) {
        unlockWithFinalToken(result.stageToken);
      } else {
        setErrorMessage(result.message || 'Hehe! Think again, Mozhi!');
      }
    } catch {
      setErrorMessage('Hehe! Think again, Mozhi!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md cosmic-card rounded-2xl p-7 sm:p-9 text-center"
      >
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[#101333] border border-[#B9A0FF]/30 flex items-center justify-center shadow-[0_0_24px_rgba(185,160,255,0.25)]">
          <Lock className="w-7 h-7 text-[#B9A0FF]" />
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F2FF] mb-3">
          A Little Secret Between Us...
        </h1>
        <p className="text-sm sm:text-base text-[#B9B5D0] leading-relaxed mb-7">
          Some words are special because only two people understand them.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="final-password-input" className="sr-only">
              Enter the secret words
            </label>
            <input
              id="final-password-input"
              type="password"
              placeholder="Enter the secret words"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              disabled={isSubmitting}
              autoComplete="off"
              className="w-full px-5 py-3.5 rounded-xl bg-[#080E2A]/90 border border-[#8061D9]/40 focus:border-[#80CFFF] focus:outline-none focus:ring-2 focus:ring-[#80CFFF]/25 text-center text-base text-[#F4F2FF] placeholder:text-[#B9B5D0]/45 transition-all"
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
            disabled={isSubmitting || !passwordInput.trim()}
            className="cosmic-button w-full py-3.5 px-6 rounded-full font-semibold text-sm sm:text-base tracking-wide text-[#F4F2FF] inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#80CFFF]" />
                <span>VERIFYING...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#80CFFF]" />
                <span>UNLOCK MY FINAL GIFT</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#B9B5D0]/70">
          <ShieldCheck className="w-3.5 h-3.5 text-[#8061D9]" />
          <span>Encrypted server verification</span>
          <CosmicHeart variant="blue" size={12} />
        </div>
      </motion.div>
    </section>
  );
};
