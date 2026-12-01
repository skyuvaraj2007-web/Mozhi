import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Mail, MailOpen, X } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { DEFAULT_SECRET_MESSAGES } from '../config/assets';
import { useJourney } from '../context/JourneyContext';
import { fetchSecretMessages } from '../services/journeyService';
import type { SecretMessage } from '../types';

export const SecretMessagesPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const [messages, setMessages] = useState<SecretMessage[]>(DEFAULT_SECRET_MESSAGES);
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [activeMessage, setActiveMessage] = useState<SecretMessage | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchSecretMessages()
      .then((list) => {
        if (mounted && list.length > 0) setMessages(list);
      })
      .catch(() => {
        // Keep seeded fallback messages
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleOpenEnvelope = (msg: SecretMessage) => {
    setActiveMessage(msg);
    setOpenedIds((prev) => (prev.includes(msg.id) ? prev : [...prev, msg.id]));
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#151839] border border-[#80CFFF]/25 mb-4">
          <CosmicHeart variant="blue" size={13} />
          <span className="text-xs font-semibold tracking-widest uppercase text-[#80CFFF]">
            SECRET LETTERS
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] mb-3">
          A Little Secret For You...
        </h1>
        <p className="text-sm sm:text-base text-[#B9B5D0] mb-10">
          Tap any glowing envelope to read what is tucked inside.
        </p>

        {/* Envelopes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          {messages.map((msg, idx) => {
            const isOpened = openedIds.includes(msg.id);
            return (
              <motion.button
                key={msg.id}
                type="button"
                onClick={() => handleOpenEnvelope(msg)}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                className="cosmic-card rounded-2xl p-7 flex flex-col items-center justify-center gap-4 cursor-pointer group border-[#8061D9]/30 hover:border-[#80CFFF]/50 transition-all"
              >
                <div className="w-16 h-16 rounded-2xl bg-[#101333] border border-[#B9A0FF]/25 flex items-center justify-center shadow-[0_0_24px_rgba(128,97,217,0.3)] group-hover:shadow-[0_0_28px_rgba(128,207,255,0.45)] transition-all">
                  {isOpened ? (
                    <MailOpen className="w-8 h-8 text-[#80CFFF]" />
                  ) : (
                    <Mail className="w-8 h-8 text-[#B9A0FF]" />
                  )}
                </div>

                <div>
                  <h2 className="font-display text-xl text-[#F4F2FF] mb-1">
                    {msg.title || `Secret Note #${idx + 1}`}
                  </h2>
                  <p className="text-xs uppercase tracking-widest text-[#80CFFF]">
                    {isOpened ? 'Read Again' : 'Tap to Open'}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => advanceTo('birthday-cake')}
          className="cosmic-button inline-flex items-center gap-3 px-9 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
        >
          <span>LET&apos;S CELEBRATE</span>
          <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
        </button>
      </div>

      {/* Opened Envelope Dialog */}
      <AnimatePresence>
        {activeMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#080E2A]/85 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Secret letter"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="cosmic-card rounded-2xl max-w-md w-full p-7 sm:p-8 text-center relative border-[#80CFFF]/35"
            >
              <button
                type="button"
                onClick={() => setActiveMessage(null)}
                aria-label="Close envelope"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#101333] flex items-center justify-center text-[#B9B5D0] hover:text-[#F4F2FF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <CosmicHeart variant="gradient" size={28} className="mx-auto mb-4" />

              {activeMessage.title && (
                <h3 className="font-display text-xl text-[#B9A0FF] mb-3">
                  {activeMessage.title}
                </h3>
              )}

              <p className="font-display text-lg sm:text-xl text-[#F4F2FF] leading-relaxed mb-7">
                “{activeMessage.message}”
              </p>

              <button
                type="button"
                onClick={() => setActiveMessage(null)}
                className="cosmic-button px-7 py-2.5 rounded-full text-sm font-semibold text-[#F4F2FF] cursor-pointer"
              >
                Fold Envelope
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
