import { useId } from 'react';
import type { SpiritId } from '../types';

const PALETTES: Record<
  SpiritId,
  {
    bodyTop: string;
    bodyBottom: string;
    stroke: string;
    cap: string;
    capLight: string;
    label: string;
    labelStroke: string;
    text: string;
    subtext: string;
    symbol: string;
    caption: string;
  }
> = {
  tequila: {
    bodyTop: '#ffd987',
    bodyBottom: '#a65a12',
    stroke: 'rgba(255, 232, 178, 0.75)',
    cap: '#4f2f16',
    capLight: '#b78342',
    label: '#f9e8c5',
    labelStroke: '#c88b3e',
    text: '#5b3514',
    subtext: '#8a5a2b',
    symbol: 'T',
    caption: 'AGAVE',
  },
  gin: {
    bodyTop: '#6fc1a4',
    bodyBottom: '#113e36',
    stroke: 'rgba(196, 245, 226, 0.72)',
    cap: '#1d2e2a',
    capLight: '#8a7a58',
    label: '#edf2db',
    labelStroke: '#88b59d',
    text: '#173e35',
    subtext: '#507263',
    symbol: 'G',
    caption: 'BOTANICAL',
  },
  jager: {
    bodyTop: '#4d603b',
    bodyBottom: '#101a12',
    stroke: 'rgba(231, 193, 111, 0.52)',
    cap: '#1b1d18',
    capLight: '#8b774f',
    label: '#123e2f',
    labelStroke: '#d5ad63',
    text: '#f1d48d',
    subtext: '#d2b777',
    symbol: 'J',
    caption: 'HERBAL',
  },
  vodka: {
    bodyTop: '#e8f4ff',
    bodyBottom: '#7099c7',
    stroke: 'rgba(255, 255, 255, 0.9)',
    cap: '#2a4464',
    capLight: '#a8c5e8',
    label: '#f4f9ff',
    labelStroke: '#7da6d6',
    text: '#1d3d61',
    subtext: '#53759c',
    symbol: 'V',
    caption: 'CRYSTAL',
  },
};

interface BottleArtProps {
  paletteKey: SpiritId;
  symbol?: string;
  caption?: string;
}

export function BottleArt({ paletteKey, symbol, caption }: BottleArtProps) {
  const palette = PALETTES[paletteKey];
  const uniqueId = useId().replace(/:/g, '');
  const bodyId = `bottle-body-${uniqueId}`;
  const shineId = `bottle-shine-${uniqueId}`;

  return (
    <svg
      className="bottle-art"
      viewBox="0 0 110 220"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={bodyId} x1="0" x2="1" y1="0" y2="0.25">
          <stop offset="0" stopColor={palette.bodyBottom} />
          <stop offset="0.35" stopColor={palette.bodyTop} />
          <stop offset="0.66" stopColor={palette.bodyTop} />
          <stop offset="1" stopColor={palette.bodyBottom} />
        </linearGradient>
        <linearGradient id={shineId} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="55" cy="209" rx="34" ry="7" fill="#020706" opacity="0.45" />
      <rect x="45" y="6" width="20" height="9" rx="2.5" fill={palette.capLight} />
      <rect x="40" y="12" width="30" height="14" rx="3" fill={palette.cap} />
      <path
        d="M43 26h24v11c0 8 7 13 11 20 4 7 6 15 6 27v89c0 12-9 21-21 21H47c-12 0-21-9-21-21v-89c0-12 2-20 6-27 4-7 11-12 11-20V26Z"
        fill={`url(#${bodyId})`}
        stroke={palette.stroke}
        strokeWidth="1.6"
      />
      <path
        d="M38 68c-3 8-5 18-5 31v70c0 9 5 16 13 18"
        fill="none"
        stroke={`url(#${shineId})`}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M43 36c0 9-7 15-10 23-3 7-4 15-4 24"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.3"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect
        x="31"
        y="104"
        width="48"
        height="66"
        rx="5"
        fill={palette.label}
        stroke={palette.labelStroke}
        strokeWidth="1"
      />
      <rect
        x="35"
        y="108"
        width="40"
        height="58"
        rx="3"
        fill="none"
        stroke={palette.labelStroke}
        strokeOpacity="0.55"
        strokeWidth="0.8"
      />
      <text
        x="55"
        y="140"
        textAnchor="middle"
        fill={palette.text}
        fontFamily="'Playfair Display Variable', Georgia, serif"
        fontSize="29"
        fontStyle="italic"
        fontWeight="700"
      >
        {symbol ?? palette.symbol}
      </text>
      <line
        x1="42"
        y1="148"
        x2="68"
        y2="148"
        stroke={palette.labelStroke}
        strokeWidth="0.8"
      />
      <text
        x="55"
        y="159"
        textAnchor="middle"
        fill={palette.subtext}
        fontFamily="'Manrope Variable', sans-serif"
        fontSize="5.4"
        fontWeight="700"
        letterSpacing="1.1"
      >
        {caption ?? palette.caption}
      </text>
      <path
        d="M80 122c3 4 5 7 5 11a5 5 0 0 1-10 0c0-4 2-7 5-11Z"
        fill="#ffffff"
        opacity="0.16"
      />
    </svg>
  );
}
