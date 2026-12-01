import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Gift, Loader2, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { CosmicHeart } from '../components/common/CosmicHeart';
import { AssetImage } from '../components/media/AssetImage';
import { useAudio } from '../context/AudioContext';
import { useJourney } from '../context/JourneyContext';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const PersonalGiftPage: React.FC = () => {
  const { advanceTo } = useJourney();
  const { assets, pauseBgForVoice, resumeBgAfterVoice } = useAudio();

  const [isGiftOpened, setIsGiftOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const photoUrl = assets.SPECIAL_GIFT_PHOTO?.url ?? null;
  const voiceUrl = assets.MOZHI_VOICE_NOTE?.url ?? null;

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
      }
      resumeBgAfterVoice();
    };
  }, [resumeBgAfterVoice]);

  const handleTogglePlay = async () => {
    if (!voiceUrl) {
      setAudioError('Voice recording will be available once uploaded in Admin Panel.');
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      resumeBgAfterVoice();
      return;
    }

    try {
      setAudioError(null);
      setIsAudioLoading(true);
      pauseBgForVoice();
      await audio.play();
      setIsPlaying(true);
    } catch {
      setAudioError('Unable to play the voice note right now.');
    } finally {
      setIsAudioLoading(false);
    }
  };

  const handleReplay = async () => {
    const audio = audioRef.current;
    if (!audio || !voiceUrl) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    setAudioError(null);
    pauseBgForVoice();
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setAudioError('Unable to replay audio.');
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#151839] border border-[#80CFFF]/25 mb-4">
          <CosmicHeart variant="purple" size={13} />
          <span className="text-xs font-semibold tracking-widest uppercase text-[#80CFFF]">
            PERSONAL GIFT
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F2FF] mb-3">
          A Special Gift For You, Mozhi!
        </h1>
        <p className="text-sm sm:text-base text-[#B9B5D0] mb-10">
          This one comes straight from me.
        </p>

        <AnimatePresence mode="wait">
          {!isGiftOpened ? (
            <motion.div
              key="gift-closed"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="cosmic-card rounded-2xl p-8 sm:p-12 max-w-md mx-auto flex flex-col items-center"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#5425A8] to-[#8061D9] flex items-center justify-center mb-6 shadow-[0_0_32px_rgba(128,97,217,0.5)] border border-[#B9A0FF]/40"
              >
                <Gift className="w-11 h-11 text-[#80CFFF]" />
              </motion.div>
              <button
                type="button"
                onClick={() => setIsGiftOpened(true)}
                className="cosmic-button inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-semibold text-base text-[#F4F2FF] cursor-pointer"
              >
                <span>UNWRAP YOUR GIFT</span>
                <ArrowRight className="w-5 h-5 text-[#80CFFF]" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="gift-opened"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center text-left"
            >
              {/* Premium 4:5 Photo Frame */}
              <div className="cosmic-card rounded-2xl p-4 border-[#B9A0FF]/30 shadow-[0_20px_50px_rgba(8,14,42,0.9)]">
                <AssetImage
                  src={photoUrl}
                  alt="Special Gift Portrait for Mozhi"
                  aspectRatioClass="aspect-[4/5]"
                  placeholderTitle="A Special Portrait for Mozhi"
                  placeholderSubtitle="Framed in starlight, straight from Yuva"
                  badgeText="SPECIAL GIFT PHOTO"
                />
              </div>

              {/* Voice Note Audio Player */}
              <div className="cosmic-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101333] border border-[#80CFFF]/25 mb-4">
                    <Volume2 className="w-3.5 h-3.5 text-[#80CFFF]" />
                    <span className="text-[11px] font-semibold tracking-widest uppercase text-[#80CFFF]">
                      A VOICE FROM ME
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl text-[#F4F2FF] flex items-center gap-2 mb-2">
                    <span>Happy Birthday, Mozhi!</span>
                    <CosmicHeart variant="blue" size={20} />
                  </h2>
                  <p className="text-sm text-[#B9B5D0] mb-6">
                    {voiceUrl
                      ? 'Press play to listen whenever you are ready.'
                      : 'Voice note slot ready — awaiting your personal MP3 upload.'}
                  </p>
                </div>

                {/* Hidden HTML5 Audio Element (No autoplay) */}
                {voiceUrl && (
                  <audio
                    ref={audioRef}
                    src={voiceUrl}
                    preload="metadata"
                    onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onEnded={() => {
                      setIsPlaying(false);
                      resumeBgAfterVoice();
                    }}
                    onError={() => {
                      setIsPlaying(false);
                      setAudioError('Could not load the audio file.');
                    }}
                  />
                )}

                {/* Waveform Bars */}
                <div
                  className="flex items-end justify-between gap-1 h-12 px-3 py-2 rounded-xl bg-[#080E2A]/80 border border-[#8061D9]/25 mb-4"
                  aria-hidden="true"
                >
                  {Array.from({ length: 24 }).map((_, i) => {
                    const activeBar = (i / 24) * 100 <= progressPct;
                    const barHeight = 25 + ((i * 19) % 65);
                    return (
                      <div
                        key={i}
                        className={`w-1.5 rounded-full transition-all duration-200 ${
                          activeBar
                            ? 'bg-gradient-to-t from-[#8061D9] to-[#80CFFF]'
                            : 'bg-[#2F3253]'
                        } ${isPlaying ? 'animate-pulse' : ''}`}
                        style={{ height: `${barHeight}%` }}
                      />
                    );
                  })}
                </div>

                {/* Progress Bar & Time */}
                <div className="mb-5">
                  <div className="w-full h-1.5 rounded-full bg-[#101333] overflow-hidden mb-1.5">
                    <div
                      className="h-full bg-gradient-to-r from-[#8061D9] to-[#80CFFF] transition-all duration-150"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-[#B9B5D0]">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {audioError && (
                  <p role="alert" className="text-xs text-[#80CFFF] mb-4">
                    {audioError}
                  </p>
                )}

                {/* Controls */}
                <div className="flex items-center gap-3 mb-7">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? 'Pause voice message' : 'Play voice message'}
                    className="cosmic-button flex-1 py-3 px-5 rounded-full font-semibold text-sm text-[#F4F2FF] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isAudioLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                    <span>{isPlaying ? 'PAUSE' : 'PLAY VOICE NOTE'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReplay}
                    disabled={!voiceUrl}
                    aria-label="Replay voice message"
                    className="w-11 h-11 rounded-full bg-[#151839] border border-[#B9A0FF]/25 flex items-center justify-center text-[#B9B5D0] hover:text-[#80CFFF] disabled:opacity-40 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => advanceTo('tea-corner')}
                  className="w-full py-3.5 px-6 rounded-full bg-[#1A1D3D] hover:bg-[#242748] border border-[#B9A0FF]/30 font-semibold text-sm text-[#F4F2FF] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>NEXT SURPRISE</span>
                  <ArrowRight className="w-4 h-4 text-[#80CFFF]" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
