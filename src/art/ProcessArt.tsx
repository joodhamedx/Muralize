import { SPARKLE_PATH } from '../components/Mix/Mix';
import './processart.css';

/* One wall, five moments. The process page crossfades between these states
   as the visitor reads each step. */

function Mural() {
  return (
    <g>
      <rect x="120" y="60" width="560" height="380" fill="#EFE8DA" />
      <circle cx="400" cy="210" r="110" fill="#BCCDE2" />
      <circle cx="400" cy="210" r="132" fill="none" stroke="#9FB2CA" strokeWidth="2" />
      <path d="M400 440 C390 360 414 300 396 230 C386 190 404 150 400 110" fill="none" stroke="#6E8A6A" strokeWidth="4" />
      <g fill="#8FA889">{[[390, 380, -30], [414, 340, 30], [388, 296, -35], [412, 256, 35], [392, 214, -30], [410, 174, 30], [398, 136, -25]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx="18" ry="7" transform={`rotate(${r} ${x} ${y})`} />)}</g>
      <path d="M120 440 C140 330 200 260 290 236 C268 320 236 390 212 440 Z" fill="#A7B89A" />
      <path d="M150 440 C186 350 260 296 340 286 C300 360 262 410 250 440 Z" fill="#8FA889" />
      <path d="M680 440 C660 330 600 260 510 236 C532 320 564 390 588 440 Z" fill="#9FB4C9" />
      <path d="M650 440 C614 350 540 296 460 286 C500 360 538 410 550 440 Z" fill="#A7B89A" />
    </g>
  );
}

export function ProcessArt({ step }: { step: number }) {
  const on = (i: number) => (step === i ? 'pa-on' : '');
  return (
    <svg className="process-art" viewBox="0 0 800 560" role="img" aria-hidden="true" focusable="false">
      <rect width="800" height="470" className="pa-wall" />
      <rect y="470" width="800" height="90" className="pa-floor" />
      <path d="M0 470 H800" stroke="#1C2033" strokeOpacity=".25" strokeWidth="2" />

      {/* 1. The story: an open brief */}
      <g className={`pa-layer ${on(0)}`}>
        <ellipse cx="400" cy="436" rx="230" ry="16" fill="#1C2033" opacity=".1" />
        <path d="M180 120 C260 110 340 118 400 136 V430 C340 412 260 404 180 414 Z" fill="#FBF9F4" stroke="#1C2033" strokeOpacity=".2" />
        <path d="M620 120 C540 110 460 118 400 136 V430 C460 412 540 404 620 414 Z" fill="#F6F3EC" stroke="#1C2033" strokeOpacity=".2" />
        <path d="M400 136 V430" stroke="#1C2033" strokeOpacity=".18" strokeWidth="6" />
        <text x="214" y="190" fontFamily="'Instrument Serif', serif" fontSize="44" fill="#8E2C3A">01</text>
        <g stroke="#1C2033" strokeWidth="5" strokeLinecap="round" opacity=".75"><path d="M214 230 H350" /><path d="M214 256 H330" /><path d="M214 282 H356" /></g>
        <g stroke="#1C2033" strokeWidth="3" strokeLinecap="round" opacity=".35"><path d="M214 330 H350" /><path d="M214 350 H340" /><path d="M214 370 H320" /></g>
        <path d="M442 210 C470 180 520 190 540 220 C560 250 520 290 490 280 C460 270 470 230 500 236" fill="none" stroke="#8FB0E0" strokeWidth="5" strokeLinecap="round" />
        <g stroke="#1C2033" strokeWidth="3" strokeLinecap="round" opacity=".35"><path d="M442 330 H586" /><path d="M442 350 H566" /><path d="M442 370 H580" /></g>
      </g>

      {/* 2. The space: measuring the blank wall */}
      <g className={`pa-layer ${on(1)}`}>
        <rect x="120" y="60" width="560" height="380" fill="none" stroke="#1C2033" strokeOpacity=".5" strokeWidth="2.5" strokeDasharray="12 10" />
        <g stroke="#8E2C3A" strokeWidth="2.5" fill="#8E2C3A">
          <path d="M120 36 H680" /><path d="M120 28 V44 M680 28 V44" />
          <path d="M704 60 V440" /><path d="M696 60 H712 M696 440 H712" />
        </g>
        <g fill="none" stroke="#1C2033" strokeWidth="2" opacity=".45"><path d="M300 520 h200 v-30 h-200z" /><path d="M300 505 h200" strokeDasharray="4 6" /></g>
        <circle cx="400" cy="250" r="40" fill="none" stroke="#1C2033" strokeOpacity=".35" strokeWidth="2" />
        <path d="M388 250 h24 M400 238 v24" stroke="#1C2033" strokeOpacity=".45" strokeWidth="2" />
      </g>

      {/* 3. The preview: the concept on a tablet */}
      <g className={`pa-layer ${on(2)}`}>
        <rect x="150" y="70" width="500" height="350" rx="26" fill="#1C2033" />
        <rect x="168" y="88" width="464" height="314" rx="12" fill="#EFE8DA" />
        <svg x="168" y="88" width="464" height="314" viewBox="120 60 560 380" preserveAspectRatio="xMidYMid slice"><Mural /></svg>
        <circle cx="632" cy="88" r="26" fill="#8E2C3A" stroke="#F6F3EC" strokeWidth="4" />
        <path d="M620 88 l9 9 16 -18" fill="none" stroke="#F6F3EC" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* 4. Painting: the wall transforms */}
      <g className={`pa-layer ${on(3)}`}>
        <rect x="120" y="60" width="560" height="380" fill="none" stroke="#1C2033" strokeOpacity=".35" strokeWidth="2" strokeDasharray="10 10" />
        <g clipPath="url(#pa-half)"><Mural /></g>
        <clipPath id="pa-half"><rect className="pa-wipe" x="120" y="60" width="330" height="380" /></clipPath>
        <g fill="#E6D9A8" opacity=".9"><rect x="112" y="52" width="60" height="14" transform="rotate(-8 142 59)" /><rect x="628" y="52" width="60" height="14" transform="rotate(8 658 59)" /><rect x="112" y="434" width="60" height="14" transform="rotate(6 142 441)" /></g>
        <path d="M450 60 V440" stroke="#8FB0E0" strokeWidth="5" />
      </g>

      {/* 5. The reveal */}
      <g className={`pa-layer ${on(4)}`}>
        <Mural />
        <g fill="#FFFFFF" stroke="#8FB0E0" strokeWidth="1.2" className="pa-sparks">
          <path d={SPARKLE_PATH} transform="translate(250 120) scale(2)" />
          <path d={SPARKLE_PATH} transform="translate(560 150) scale(1.4)" />
          <path d={SPARKLE_PATH} transform="translate(610 330) scale(1)" />
          <path d={SPARKLE_PATH} transform="translate(180 300) scale(.9)" />
        </g>
      </g>
    </svg>
  );
}

/* Compact pictograms for the homepage process strip. */
export function ProcessIcon({ i }: { i: number }) {
  const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const icons = [
    <g {...s}><path d="M8 14 C18 12 26 13 32 16 V52 C26 49 18 48 8 50Z" /><path d="M56 14 C46 12 38 13 32 16 V52 C38 49 46 48 56 50Z" /><path d="M14 24 H26 M14 30 H24 M38 26 C42 22 48 24 48 28" /></g>,
    <g {...s}><rect x="10" y="12" width="44" height="34" strokeDasharray="4 4" /><path d="M10 6 H54 M10 3 V9 M54 3 V9 M60 12 V46 M57 12 H63 M57 46 H63" /></g>,
    <g {...s}><rect x="8" y="12" width="48" height="36" rx="5" /><circle cx="32" cy="30" r="9" fill="var(--blue)" stroke="none" /><circle cx="52" cy="14" r="7" fill="var(--velvet)" stroke="none" /><path d="M49 14 l2 2 4 -4" stroke="var(--paper)" /></g>,
    <g {...s}><rect x="8" y="10" width="48" height="38" /><path d="M8 10 H34 V48 H8Z" fill="var(--blue)" stroke="none" /><rect x="8" y="10" width="48" height="38" /><path d="M34 10 V48" stroke="var(--velvet)" strokeWidth="3" /></g>,
    <g {...s}><rect x="8" y="10" width="48" height="38" /><rect x="12" y="14" width="40" height="30" fill="var(--blue)" stroke="none" /><circle cx="26" cy="29" r="7" fill="var(--velvet)" stroke="none" /><path d={SPARKLE_PATH} transform="translate(50 12) scale(.7)" fill="currentColor" stroke="none" /></g>,
  ];
  return <svg viewBox="0 0 64 56" width="64" height="56" aria-hidden="true" className="process-icon">{icons[i]}</svg>;
}
