import { Snowflake } from 'lucide-react';
import type { CSSProperties } from 'react';

const BULB_TONES = {
  gold: { color: '#ffd27a', glow: 'rgba(255, 196, 97, 0.9)' },
  red: { color: '#ff8576', glow: 'rgba(255, 92, 84, 0.86)' },
  warm: { color: '#fff0c9', glow: 'rgba(255, 224, 164, 0.82)' },
  green: { color: '#90e2bb', glow: 'rgba(90, 210, 160, 0.78)' },
} as const;

const TONE_ORDER: Array<keyof typeof BULB_TONES> = ['gold', 'red', 'warm', 'green'];
const SWAG_X = [5, 9.5, 15.5, 20];
const SWAG_Y = [43.4, 60, 63, 51.2];

const GARLAND_BULBS = [0, 1, 2, 3].flatMap((swag) =>
  SWAG_X.map((x, index) => {
    const order = swag * SWAG_X.length + index;
    const tone = TONE_ORDER[order % TONE_ORDER.length];
    return {
      x: `${x + swag * 25}%`,
      y: `${SWAG_Y[index]}%`,
      tone,
      delay: `${((order * 0.41) % 4.2).toFixed(2)}s`,
    };
  }),
);

/** Гирлянда с тёплыми лампочками, растянутая по верху hero. */
export function FestiveGarland() {
  return (
    <div className="festive-garland" aria-hidden="true">
      <svg
        className="festive-garland__wire"
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <linearGradient id="garlandCord" x1="0" x2="1">
            <stop offset="0" stopColor="#8b6c43" stopOpacity="0.25" />
            <stop offset="0.18" stopColor="#d8ad70" stopOpacity="0.85" />
            <stop offset="0.5" stopColor="#7e633f" stopOpacity="0.8" />
            <stop offset="0.82" stopColor="#e0b477" stopOpacity="0.85" />
            <stop offset="1" stopColor="#8b6c43" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          d="M0 12 Q180 122 360 26 Q540 122 720 26 Q900 122 1080 26 Q1260 122 1440 12"
          fill="none"
          stroke="url(#garlandCord)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M0 12 Q180 122 360 26 Q540 122 720 26 Q900 122 1080 26 Q1260 122 1440 12"
          fill="none"
          stroke="#fff3d0"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="2 16"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {GARLAND_BULBS.map((bulb) => {
        const tone = BULB_TONES[bulb.tone];
        return (
          <span
            key={`${bulb.x}-${bulb.y}`}
            className="garland-bulb"
            style={
              {
                '--x': bulb.x,
                '--y': bulb.y,
                '--bulb-color': tone.color,
                '--bulb-glow': tone.glow,
                '--delay': bulb.delay,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

const ORNAMENTS = [
  { x: '58%', string: '64px', size: '38px', tone: 'red', delay: '0s', duration: '6.8s' },
  { x: '69%', string: '106px', size: '46px', tone: 'gold', delay: '-2.2s', duration: '7.4s' },
  { x: '80%', string: '52px', size: '30px', tone: 'green', delay: '-1.1s', duration: '6.2s' },
  { x: '91%', string: '92px', size: '34px', tone: 'red', delay: '-3.1s', duration: '7.8s' },
] as const;

/** Ёлочные шары на нитях, спускающиеся с верхнего края hero. */
export function HangingOrnaments() {
  return (
    <div className="hanging-ornaments" aria-hidden="true">
      {ORNAMENTS.map((ornament, index) => (
        <span
          key={index}
          className={`hanging-ornament hanging-ornament--${ornament.tone}`}
          style={
            {
              '--x': ornament.x,
              '--string': ornament.string,
              '--size': ornament.size,
              '--tone-delay': ornament.delay,
              '--duration': ornament.duration,
            } as CSSProperties
          }
        >
          <i className="ornament-string" />
          <i className="ornament-cap" />
          <i className="ornament-ball" />
        </span>
      ))}
    </div>
  );
}

const SNOWFLAKES = [
  { x: '4%', size: 16, delay: '-1s', duration: '17s', drift: '28px', opacity: 0.4 },
  { x: '11%', size: 10, delay: '-9s', duration: '21s', drift: '-22px', opacity: 0.3 },
  { x: '19%', size: 20, delay: '-4s', duration: '24s', drift: '34px', opacity: 0.28 },
  { x: '27%', size: 12, delay: '-13s', duration: '19s', drift: '-18px', opacity: 0.36 },
  { x: '36%', size: 15, delay: '-6s', duration: '22s', drift: '26px', opacity: 0.3 },
  { x: '45%', size: 11, delay: '-16s', duration: '18s', drift: '-24px', opacity: 0.34 },
  { x: '54%', size: 21, delay: '-3s', duration: '25s', drift: '30px', opacity: 0.26 },
  { x: '63%', size: 12, delay: '-11s', duration: '20s', drift: '-20px', opacity: 0.36 },
  { x: '71%', size: 17, delay: '-7s', duration: '23s', drift: '24px', opacity: 0.3 },
  { x: '79%', size: 10, delay: '-15s', duration: '19s', drift: '-26px', opacity: 0.38 },
  { x: '87%', size: 19, delay: '-5s', duration: '26s', drift: '22px', opacity: 0.26 },
  { x: '94%', size: 13, delay: '-12s', duration: '21s', drift: '-16px', opacity: 0.36 },
] as const;

/** Медленный снегопад внутри hero. */
export function HeroSnow() {
  return (
    <div className="hero-snow" aria-hidden="true">
      {SNOWFLAKES.map((flake, index) => (
        <span
          key={index}
          className="hero-snow__flake"
          style={
            {
              '--x': flake.x,
              '--duration': flake.duration,
              '--delay': flake.delay,
              '--drift': flake.drift,
              '--flake-opacity': flake.opacity,
            } as CSSProperties
          }
        >
          <Snowflake size={flake.size} strokeWidth={1.25} />
        </span>
      ))}
    </div>
  );
}

/** Декоративная ёлка-контур для hero и подвала. */
export function HolidayTree({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`holiday-tree ${className}`.trim()}
      viewBox="0 0 220 300"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M110 42 136 96 119 93 153 155 131 151 176 220H44L89 151 67 155 101 93 84 96Z"
          strokeWidth="2.5"
          fill="currentColor"
          fillOpacity="0.08"
        />
        <path d="M110 220v39M87 270h46" strokeWidth="3.2" />
        <path
          d="M110 12l5 13 13 5-13 5-5 13-5-13-13-5 13-5 5-13Z"
          fill="currentColor"
          fillOpacity="0.9"
          strokeWidth="1.2"
        />
        <path
          d="M72 111c25 8 51 8 77 0M59 170c34 11 68 11 102 0M56 214c37 9 71 9 108 0"
          stroke="#f5d391"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeDasharray="2 8"
        />
      </g>
      <g>
        <circle cx="111" cy="70" r="3" fill="#ffd27a" />
        <circle cx="93" cy="124" r="3.4" fill="#ff8576" />
        <circle cx="129" cy="137" r="2.8" fill="#ffd27a" />
        <circle cx="101" cy="182" r="3.4" fill="#ffd27a" />
        <circle cx="132" cy="195" r="3.6" fill="#ff8576" />
        <circle cx="79" cy="207" r="2.6" fill="#ffd27a" />
        <circle cx="156" cy="210" r="2.6" fill="#ff8576" />
        <circle cx="112" cy="202" r="2.4" fill="#fff0c9" />
        <circle cx="88" cy="160" r="2.2" fill="#fff0c9" />
      </g>
    </svg>
  );
}
