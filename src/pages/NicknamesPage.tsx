import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, LockOpen, Sparkles } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { useJourney } from '../context/JourneyContext';

interface NicknameCard {
  id: string;
  name: string;
  message: string;
  accent: string;
}

const NICKNAME_CARDS: NicknameCard[] = [
  {
    id: 'lusu',
    name: 'LUSU',
    message: 'My special little LUSU!',
    accent: 'from-[#80CFFF]/25 to-[#5425A8]/30',
  },
  {
    id: 'eruma',
    name: 'ERUMA',
    message: 'Enna Eruma, konjam sirichu paaru!',
    accent: 'from-[#B9A0FF]/25 to-[#8061D9]/30',
  },
  {
    id: 'paithyoo',
    name: 'PAITHYOO',
    message: 'My favourite Paithyoo!',
    accent: 'from-[#8061D9]/25 to-[#04729E]/30',
  },
];

export const NicknamesPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const toggleCard = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const allRevealed = revealedIds.length === NICKNAME_CARDS.length;

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#151839] border border-[#B9A0FF]/25 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#B9A0FF]" />
          <span className="text-xs font-semibold tracking-widest uppercase text-[#B9A0FF]">
            OUR NAMES
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] mb-10">
          Only We Know These Names!
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {NICKNAME_CARDS.map((card, idx) => {
            const isRevealed = revealedIds.includes(card.id);
            return (
              <motion.button
                key={card.id}
                type="button"
                onClick={() => toggleCard(card.id)}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                className={`cosmic-card rounded-2xl p-7 text-center flex flex-col items-center justify-between min-h-[220px] cursor-pointer bg-gradient-to-b ${card.accent}`}
              >
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F2FF] tracking-wide">
                    {card.name}
                  </h2>
                  <CosmicHeart variant={idx % 2 === 0 ? 'blue' : 'purple'} size={18} />
                </div>

                {isRevealed ? (
                  <motion.p
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-base sm:text-lg font-medium text-[#80CFFF] leading-relaxed my-4"
                  >
                    “{card.message}”
                  </motion.p>
                ) : (
                  <div className="my-4 flex flex-col items-center gap-2 text-[#B9B5D0]">
                    <LockOpen className="w-6 h-6 text-[#B9A0FF]" />
                    <span className="text-xs uppercase tracking-widest">Tap to Reveal</span>
                  </div>
                )}

                <span className="text-[11px] uppercase tracking-widest text-[#B9B5D0]/70">
                  {isRevealed ? 'Revealed' : 'Secret Card'}
                </span>
              </motion.button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => advanceTo('poetry')}
          className="cosmic-button inline-flex items-center gap-3 px-9 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
        >
          <span>{allRevealed ? 'NEXT CHAPTER' : 'CONTINUE'}</span>
          <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
        </button>
      </div>
    </section>
  );
};
