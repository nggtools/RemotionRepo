import React from 'react';

/**
 * Simplified rendition of the Microsoft Copilot mark (two interlocking
 * gradient ribbons). Drawn as vectors so it stays sharp under camera zoom.
 */
export const CopilotLogo: React.FC<{readonly size?: number; readonly id?: string}> = ({
  size = 24,
  id = 'cp',
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{display: 'block'}}>
    <defs>
      <linearGradient id={`${id}-a`} x1="0.2" y1="0" x2="0.5" y2="1">
        <stop offset="0" stopColor="#1B9DF0" />
        <stop offset="0.55" stopColor="#36C2A1" />
        <stop offset="1" stopColor="#D5DC3A" />
      </linearGradient>
      <linearGradient id={`${id}-b`} x1="0.7" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#7D5CF2" />
        <stop offset="0.5" stopColor="#E45BB8" />
        <stop offset="1" stopColor="#FF9C55" />
      </linearGradient>
    </defs>
    <path
      d="M9.5 6.5 H17.5 L12.6 24.5 H5 Z"
      fill={`url(#${id}-a)`}
      stroke={`url(#${id}-a)`}
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <path
      d="M19.6 8 H27 L22.4 25.5 H14.6 Z"
      fill={`url(#${id}-b)`}
      stroke={`url(#${id}-b)`}
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <path
      d="M17.2 9.5 L13.3 23.2"
      stroke="#fff"
      strokeWidth="2.2"
      strokeLinecap="round"
      opacity="0.95"
    />
  </svg>
);

/** Simplified Excel app tile (green tile with a white X). */
export const ExcelLogo: React.FC<{readonly size?: number}> = ({size = 24}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{display: 'block'}}>
    <rect x="9" y="3" width="20" height="26" rx="3" fill="#21A366" />
    <rect x="9" y="3" width="20" height="9" rx="3" fill="#33C481" />
    <rect x="9" y="16" width="20" height="13" rx="3" fill="#107C41" />
    <rect x="19" y="3" width="10" height="26" fill="#185C37" opacity="0.35" />
    <rect x="2" y="8" width="16" height="16" rx="2.5" fill="#107C41" />
    <path
      d="M6.2 12 L13.8 20 M13.8 12 L6.2 20"
      stroke="#fff"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);
