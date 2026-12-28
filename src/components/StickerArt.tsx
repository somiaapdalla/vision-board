import React from 'react';
import { getReadableForeground } from '../utils/color';

interface StickerArtProps {
  stickerId: string;
  color?: string;
  text?: string;
  className?: string;
}

export const StickerArt: React.FC<StickerArtProps> = ({
  stickerId,
  color = '#2D5BFF',
  text,
  className = 'w-full h-full',
}) => {
  const fg = getReadableForeground(color);

  switch (stickerId) {
    case 'starburst':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <path
            d="M60 6L70 42L106 32L78 58L112 78L72 78L78 114L56 84L26 106L42 70L8 56L46 46L34 14L60 40L60 6Z"
            fill={color}
          />
          <circle cx="60" cy="60" r="10" fill={fg} fillOpacity="0.9" />
        </svg>
      );

    case 'heart-outline':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <path
            d="M60 100C60 100 18 72 18 42C18 27 30 16 44 16C52 16 57 21 60 27C63 21 68 16 76 16C90 16 102 27 102 42C102 72 60 100 60 100Z"
            fill={color}
            fillOpacity="0.92"
          />
          <path
            d="M36 39C36 33 41 29 46 29"
            stroke={fg}
            strokeWidth="4"
            strokeLinecap="round"
            strokeOpacity="0.6"
          />
        </svg>
      );

    case 'sun':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="60" r="24" fill={color} />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="14"
              x2="60"
              y2="28"
              stroke={color}
              strokeWidth="5"
              strokeLinecap="round"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
        </svg>
      );

    case 'crescent':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <path
            d="M78 20C54 20 34 40 34 64C34 86 52 104 75 104C83 104 90 102 96 98C88 100 79 98 72 93C57 83 52 63 62 47C68 38 77 32 87 30C84 24 81 20 78 20Z"
            fill={color}
          />
          <path d="M84 36L87 43L94 46L87 49L84 56L81 49L74 46L81 43L84 36Z" fill={color} />
        </svg>
      );

    case 'flower':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="60"
              cy="32"
              rx="16"
              ry="24"
              fill={color}
              fillOpacity="0.88"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="14" fill={fg} />
        </svg>
      );

    case 'check-seal':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="60" r="44" fill={color} />
          <circle cx="60" cy="60" r="36" stroke={fg} strokeWidth="2" strokeDasharray="4 4" strokeOpacity="0.7" />
          <path
            d="M42 61L54 73L80 47"
            stroke={fg}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'tape':
      return (
        <svg viewBox="0 0 180 60" className={className} fill="none">
          <path
            d="M8 10L170 6L174 22L168 38L174 52L12 54L6 38L12 24L8 10Z"
            fill={color}
            fillOpacity="0.58"
          />
          <line x1="20" y1="22" x2="156" y2="19" stroke={fg} strokeOpacity="0.22" strokeWidth="2" strokeDasharray="6 6" />
          <line x1="24" y1="39" x2="152" y2="37" stroke={fg} strokeOpacity="0.22" strokeWidth="2" strokeDasharray="6 6" />
        </svg>
      );

    case 'stamp-frame':
      return (
        <svg viewBox="0 0 140 120" className={className} fill="none">
          <rect
            x="10"
            y="10"
            width="120"
            height="100"
            rx="10"
            fill={color}
            fillOpacity="0.14"
            stroke={color}
            strokeWidth="4"
            strokeDasharray="8 6"
          />
          <text
            x="70"
            y="68"
            textAnchor="middle"
            fontFamily="var(--display-font)"
            fontSize="26"
            fontWeight="700"
            fill={color}
          >
            {text || '2027'}
          </text>
        </svg>
      );

    case 'pill-label':
      return (
        <svg viewBox="0 0 180 64" className={className} fill="none">
          <rect x="6" y="8" width="168" height="48" rx="24" fill={color} />
          <text
            x="90"
            y="38"
            textAnchor="middle"
            fontFamily="var(--display-font)"
            fontSize="20"
            fontWeight="600"
            fill={fg}
          >
            {(text || 'Dream Big').slice(0, 14)}
          </text>
        </svg>
      );

    case 'ribbon':
      return (
        <svg viewBox="0 0 190 68" className={className} fill="none">
          <path d="M8 16H182L168 34L182 52H8L22 34L8 16Z" fill={color} />
          <text
            x="95"
            y="40"
            textAnchor="middle"
            fontFamily="var(--display-font)"
            fontSize="18"
            fontWeight="600"
            fill={fg}
          >
            {(text || 'Next Chapter').slice(0, 15)}
          </text>
        </svg>
      );

    case 'burst-badge':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <path
            d="M60 8L71 22L89 16L92 34L110 38L104 55L114 70L98 80L100 98L82 98L72 114L57 104L41 112L35 94L17 92L22 74L10 60L24 46L19 28L37 26L46 10L60 20L60 8Z"
            fill={color}
          />
          <text
            x="60"
            y="67"
            textAnchor="middle"
            fontFamily="var(--display-font)"
            fontSize="20"
            fontWeight="700"
            fill={fg}
          >
            {(text || 'Yes!').slice(0, 8)}
          </text>
        </svg>
      );

    case 'spark-cluster':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <path d="M56 14C59 40 67 48 93 51C67 54 59 62 56 88C53 62 45 54 19 51C45 48 53 40 56 14Z" fill={color} />
          <path d="M92 68C93.5 80 97.5 84 109.5 85.5C97.5 87 93.5 91 92 103C90.5 91 86.5 87 74.5 85.5C86.5 84 90.5 80 92 68Z" fill={color} fillOpacity="0.82" />
          <path d="M28 74C29 82 32 85 40 86C32 87 29 90 28 98C27 90 24 87 16 86C24 85 27 82 28 74Z" fill={color} fillOpacity="0.68" />
        </svg>
      );
  }
};
