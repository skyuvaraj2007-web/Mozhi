import React, { useState } from 'react';
import { ImageIcon, Sparkles } from 'lucide-react';
import { CosmicHeart } from '../common/CosmicHeart';

interface AssetImageProps {
  src?: string | null;
  alt: string;
  aspectRatioClass?: string;
  placeholderTitle: string;
  placeholderSubtitle?: string;
  badgeText?: string;
  className?: string;
}

export const AssetImage: React.FC<AssetImageProps> = ({
  src,
  alt,
  aspectRatioClass = 'aspect-[4/5]',
  placeholderTitle,
  placeholderSubtitle = 'Waiting for your special photograph',
  badgeText = 'LUSU ARCHIVE',
  className = '',
}) => {
  const [loaded, setLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const showRealImage = Boolean(src) && !hasError;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl bg-[#101333] border border-[#B9A0FF]/20 ${aspectRatioClass} ${className}`}
    >
      {showRealImage ? (
        <>
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#101333] animate-pulse">
              <Sparkles className="w-6 h-6 text-[#80CFFF] animate-spin" />
            </div>
          )}
          <img
            src={src!}
            alt={alt}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setHasError(true)}
            className={`w-full h-full object-cover transition-opacity duration-500 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      ) : (
        /* Beautiful Designed Cosmic Placeholder (No broken icons, no stock photos) */
        <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center bg-[radial-gradient(circle_at_50%_25%,rgba(128,97,217,0.28)_0%,rgba(16,19,51,0.95)_70%)]">
          {/* Decorative Corner Stars */}
          <div className="absolute top-3 left-3 w-1.5 h-1.5 rounded-full bg-[#80CFFF] shadow-[0_0_8px_#80CFFF]" />
          <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-[#B9A0FF] shadow-[0_0_8px_#B9A0FF]" />
          <div className="absolute bottom-3 left-3 w-1.5 h-1.5 rounded-full bg-[#B9A0FF] shadow-[0_0_8px_#B9A0FF]" />
          <div className="absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full bg-[#80CFFF] shadow-[0_0_8px_#80CFFF]" />

          <span className="text-[10px] font-semibold tracking-widest uppercase px-2.5 py-1 rounded-full bg-[#151839]/90 text-[#80CFFF] border border-[#80CFFF]/25 mb-4">
            {badgeText}
          </span>

          <div className="relative w-16 h-16 rounded-2xl bg-[#1A1D3D]/90 border border-[#B9A0FF]/30 flex items-center justify-center mb-4 shadow-[0_0_24px_rgba(128,97,217,0.3)]">
            <ImageIcon className="w-7 h-7 text-[#B9A0FF]" />
            <div className="absolute -top-2 -right-2">
              <CosmicHeart variant="blue" size={16} />
            </div>
          </div>

          <p className="font-display text-base sm:text-lg text-[#F4F2FF] leading-snug mb-1.5">
            {placeholderTitle}
          </p>
          <p className="text-xs text-[#B9B5D0]/85 max-w-[220px] leading-relaxed">
            {placeholderSubtitle}
          </p>
        </div>
      )}
    </div>
  );
};
