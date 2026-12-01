import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { useJourney } from '../../context/JourneyContext';
import { CosmicHeart } from '../common/CosmicHeart';

export const TopBar: React.FC = () => {
  const { currentStage, stageIndex, totalStages } = useJourney();
  const { isBgPlaying, isBgMuted, hasBgTrack, visitorVolume, setVisitorVolume, toggleBgMusic } =
    useAudio();

  // Display header ONLY on Screen 01 (Welcome / Tap to Open)
  if (currentStage !== 'welcome') {
    return null;
  }

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-[#080E2A]/75 backdrop-blur-xl border-b border-[#B9A0FF]/10">
      <div className="h-16 max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-display text-xl sm:text-2xl tracking-wider text-[#B9A0FF]">
              LUSU
            </span>
            <span className="text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 rounded-full bg-[#151839] text-[#80CFFF] border border-[#80CFFF]/25">
              COSMOS
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-[#B9A0FF]/15 text-sm font-medium">
            <span className="text-[#B9A0FF]">Y</span>
            <CosmicHeart variant="gradient" size={14} />
            <span className="text-[#80CFFF]">M</span>
          </div>
        </div>

        {/* Right Controls: Subtle Starlight Progress & Visitor-Controlled Music */}
        <div className="flex items-center gap-3">
          {/* Subtle progress dots without exposing stage names */}
          <div
            className="hidden xs:flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#101333]/90 border border-[#B9A0FF]/15"
            aria-label={`Moment ${stageIndex + 1} of ${totalStages}`}
          >
            {Array.from({ length: totalStages }).map((_, idx) => (
              <span
                key={idx}
                className={`rounded-full transition-all duration-300 ${
                  idx === stageIndex
                    ? 'w-2 h-2 bg-[#80CFFF] shadow-[0_0_8px_#80CFFF]'
                    : idx < stageIndex
                      ? 'w-1.5 h-1.5 bg-[#8061D9]'
                      : 'w-1 h-1 bg-[#2F3253]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {hasBgTrack && !isBgMuted && (
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={visitorVolume}
                onChange={(e) => setVisitorVolume(Number.parseFloat(e.target.value))}
                aria-label="Background music volume"
                className="hidden sm:block w-16 accent-[#80CFFF] cursor-pointer"
              />
            )}
            <button
              type="button"
              onClick={toggleBgMusic}
              aria-label={isBgMuted || !isBgPlaying ? 'Unmute background music' : 'Mute background music'}
              title={
                hasBgTrack
                  ? isBgMuted
                    ? 'Unmute background music'
                    : 'Mute background music'
                  : 'Cosmic ambience (no track on this screen)'
              }
              className="w-9 h-9 rounded-full bg-[#151839] border border-[#B9A0FF]/20 flex items-center justify-center text-[#B9B5D0] hover:text-[#80CFFF] hover:border-[#80CFFF]/40 transition-colors cursor-pointer"
            >
              {isBgPlaying && !isBgMuted ? (
                <Volume2 className="w-4 h-4 text-[#80CFFF]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
