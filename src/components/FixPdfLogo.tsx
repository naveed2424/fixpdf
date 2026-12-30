import React, { useId } from 'react';

interface FixPdfLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  variant?: 'light' | 'dark';
  className?: string;
}

export const FixPdfLogo: React.FC<FixPdfLogoProps> = ({
  size = 'md',
  showWordmark = true,
  variant = 'light',
  className = ''
}) => {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `fixpdf-bg-${uid}`;
  const strokeGradId = `fixpdf-stroke-${uid}`;
  const accentGradId = `fixpdf-accent-${uid}`;

  const iconDimensions =
    size === 'lg' ? 'w-10 h-10' : size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize =
    size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none notranslate ${className}`}
      translate="no"
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDimensions} shrink-0 drop-shadow-xs`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgGradId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#071318" />
            <stop offset="100%" stopColor="#0b1f2a" />
          </linearGradient>
          <linearGradient id={strokeGradId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id={accentGradId} x1="12" y1="16" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>

        {/* Rounded Matrix Slate Badge */}
        <rect
          x="1.5"
          y="1.5"
          width="37"
          height="37"
          rx="10"
          fill={`url(#${bgGradId})`}
          stroke={`url(#${strokeGradId})`}
          strokeWidth="2"
        />

        {/* Folded Document Silhouette */}
        <path
          d="M11 8.5H23.5L29 14V30.5C29 31.33 28.33 32 27.5 32H11C10.17 32 9.5 31.33 9.5 30.5V10C9.5 9.17 10.17 8.5 11 8.5Z"
          fill="#0f172a"
          stroke="#94a3b8"
          strokeOpacity="0.65"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M23.5 8.5V14H29"
          stroke="#38bdf8"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Pixel Repair Grid Blocks */}
        <rect x="13" y="13.5" width="3.2" height="3.2" rx="0.7" fill="#38bdf8" />
        <rect x="17.3" y="13.5" width="3.2" height="3.2" rx="0.7" fill="#10b981" fillOpacity="0.85" />
        <rect x="13" y="17.8" width="3.2" height="3.2" rx="0.7" fill="#10b981" fillOpacity="0.6" />

        {/* Dynamic Fix / Precision Checkmark Bolt */}
        <path
          d="M14.5 24.5L18.2 28L26.2 19.2"
          stroke={`url(#${accentGradId})`}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <span className={`font-extrabold tracking-tight leading-none ${textSize}`}>
          <span className={variant === 'dark' ? 'text-white' : 'text-slate-900 dark:text-white'}>fix</span>
          <span className={variant === 'dark' ? 'text-emerald-400' : 'text-emerald-600 dark:text-emerald-400'}>pdf</span>
        </span>
      )}
    </span>
  );
};
