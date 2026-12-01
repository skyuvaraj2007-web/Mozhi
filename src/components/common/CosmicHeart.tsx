import React from 'react';

interface CosmicHeartProps {
  className?: string;
  variant?: 'blue' | 'purple' | 'gradient';
  size?: number;
}

export const CosmicHeart: React.FC<CosmicHeartProps> = ({
  className = '',
  variant = 'gradient',
  size = 20,
}) => {
  const fill =
    variant === 'blue'
      ? '#80CFFF'
      : variant === 'purple'
        ? '#B9A0FF'
        : 'url(#cosmic-heart-grad)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {variant === 'gradient' && (
        <defs>
          <linearGradient id="cosmic-heart-grad" x1="2" y1="3" x2="22" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#80CFFF" />
            <stop offset="55%" stopColor="#8061D9" />
            <stop offset="100%" stopColor="#5425A8" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={fill}
      />
    </svg>
  );
};
