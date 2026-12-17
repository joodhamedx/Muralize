import { SPARKLE_PATH } from '../components/Mix/Mix';

/* Conceptual style illustrations for the questionnaire's "artistic direction"
   step. Each uses a different visual language so they read as genuinely
   different possibilities. They are labelled as concept illustrations. */

export type StyleKey = 'botanical' | 'landscape' | 'characters' | 'abstract' | 'typographic' | 'cultural' | 'minimal' | 'surprise';

const Floor = ({ c = '#E4DDCE' }: { c?: string }) => <><rect y="176" width="320" height="24" fill={c} /><path d="M0 176H320" stroke="#1C2033" strokeOpacity=".22" strokeWidth="1.5" /></>;

const art: Record<StyleKey, JSX.Element> = {
  botanical: (
    <>
      <rect width="320" height="176" fill="#E9ECDD" />
      <path d="M-10 176 C20 110 60 70 120 54 C100 100 80 140 70 176Z" fill="#3F6B4A" />
      <path d="M40 176 C60 120 110 90 170 92 C140 120 120 150 116 176Z" fill="#5E8C5A" />
      <path d="M330 176 C300 100 250 60 190 50 C210 100 240 140 250 176Z" fill="#2F5A42" />
      <path d="M300 176 C280 130 240 110 200 112 C218 134 228 156 230 176Z" fill="#7FA36E" />
      <path d="M120 54 C96 96 84 136 76 176 M190 50 C212 100 236 140 248 176" fill="none" stroke="#E9ECDD" strokeWidth="2" opacity=".55" />
      <circle cx="160" cy="66" r="14" fill="#C9673F" /><circle cx="160" cy="66" r="6" fill="#EAC24A" />
      <path d="M160 80 C158 110 164 140 160 176" stroke="#3F6B4A" strokeWidth="3" fill="none" />
      <Floor />
    </>
  ),
  landscape: (
    <>
      <rect width="320" height="176" fill="#F3DCC3" />
      <circle cx="232" cy="50" r="22" fill="#FBF3E4" />
      <path d="M0 96 C40 60 70 56 96 92 L110 70 C130 40 150 44 164 96 Z" fill="#B65A3C" />
      <path d="M0 120 C60 96 120 92 180 112 C230 128 280 104 320 98 V176 H0Z" fill="#D88A55" />
      <path d="M0 146 C80 128 170 150 240 136 C270 130 300 134 320 140 V176 H0Z" fill="#E7B07A" />
      <path d="M190 96 L204 64 L222 70 L232 98 Z" fill="#9C4A33" />
      <Floor c="#E4D7C6" />
    </>
  ),
  characters: (
    <>
      <rect width="320" height="176" fill="#BFD4F0" />
      <path d="M30 40 a12 12 0 0 1 22 -4 a14 14 0 0 1 26 6 a9 9 0 0 1 -2 18 H34 a9 9 0 0 1 -4 -20Z" fill="#FBF8F1" />
      <path d="M232 26 a10 10 0 0 1 18 -3 a12 12 0 0 1 22 5 a8 8 0 0 1 -2 15 H236 a8 8 0 0 1 -4 -17Z" fill="#FBF8F1" />
      {/* Whale */}
      <path d="M70 110 C70 72 120 58 170 70 C206 78 226 96 236 92 C248 86 256 72 262 66 C262 84 256 98 246 106 C254 112 260 122 262 134 C250 126 236 120 226 120 C200 140 150 146 112 138 C86 132 70 124 70 110Z" fill="#5E7FB5" />
      <path d="M76 118 C110 132 170 134 214 120 C190 138 140 142 106 134 C92 130 82 124 76 118Z" fill="#E6EEF9" />
      <circle cx="104" cy="98" r="4.5" fill="#1C2033" />
      <path d="M118 66 C114 50 104 44 96 46 M118 66 C122 50 132 44 140 46" fill="none" stroke="#5E7FB5" strokeWidth="4" strokeLinecap="round" />
      {/* Small bird riding along */}
      <path d="M150 70 C150 60 162 56 170 62 L180 58 L174 66 C172 72 160 74 150 70Z" fill="#E28A4A" /><circle cx="164" cy="63" r="1.8" fill="#1C2033" />
      <g fill="#F2CB57"><path d={SPARKLE_PATH} transform="translate(286 70) scale(.7)" /><path d={SPARKLE_PATH} transform="translate(40 140) scale(.5)" /></g>
      <Floor />
    </>
  ),
  abstract: (
    <>
      <rect width="320" height="176" fill="#F6F3EC" />
      <path d="M36 176 V96 a56 56 0 0 1 112 0 V176Z" fill="#8FB0E0" />
      <circle cx="214" cy="70" r="40" fill="#E6AC47" />
      <path d="M150 40 C190 30 200 80 240 96 C280 112 300 150 270 176 H170 C160 130 120 120 130 80 C134 60 140 44 150 40Z" fill="#8E2C3A" />
      <path d="M24 40 C60 20 80 60 110 40 S160 30 170 20" fill="none" stroke="#1C2033" strokeWidth="5" strokeLinecap="round" />
      <rect x="262" y="24" width="34" height="34" fill="#1C2033" transform="rotate(12 279 41)" />
      <Floor />
    </>
  ),
  typographic: (
    <>
      <rect width="320" height="176" fill="#F1E7D8" />
      <rect x="0" y="0" width="112" height="176" fill="#8E2C3A" />
      <text x="62" y="108" fontFamily="'Bricolage Grotesque Variable', sans-serif" fontWeight="800" fontStretch="75%" fontSize="96" letterSpacing="-1">
        <tspan fill="#F6F3EC">S</tspan><tspan fill="#1C2033">TORY</tspan>
      </text>
      <text x="296" y="150" textAnchor="end" fontFamily="'Noto Kufi Arabic Variable', sans-serif" fontWeight="800" fontSize="34" fill="#5E7FB5">قصة</text>
      <path d="M24 136 H104" stroke="#F6F3EC" strokeWidth="3" />
      <text x="24" y="156" fontFamily="'Instrument Serif', serif" fontSize="15" fill="#F6F3EC">since day one</text>
      <Floor />
    </>
  ),
  cultural: (
    <>
      <rect width="320" height="176" fill="#F0E4CF" />
      <circle cx="262" cy="40" r="18" fill="#E6AC47" />
      <g fill="#FBF7EE" stroke="#D4C5AB" strokeWidth="1.5">
        <rect x="24" y="80" width="48" height="56" /><rect x="68" y="64" width="56" height="72" /><rect x="120" y="88" width="40" height="48" />
        <rect x="156" y="56" width="60" height="80" /><rect x="212" y="76" width="46" height="60" /><rect x="254" y="92" width="44" height="44" />
      </g>
      <g fill="#5E7FB5">
        <path d="M40 136 v-22 a8 8 0 0 1 16 0 v22Z" /><path d="M86 100 v-14 a6 6 0 0 1 12 0 v14Z" /><path d="M176 136 v-26 a10 10 0 0 1 20 0 v26Z" />
        <path d="M228 104 v-12 a5 5 0 0 1 10 0 v12Z" /><path d="M134 112 v-10 a5 5 0 0 1 10 0 v10Z" />
      </g>
      <rect y="136" width="320" height="40" fill="#8E2C3A" />
      <g fill="none" stroke="#F0E4CF" strokeWidth="1.6">
        {Array.from({ length: 9 }).map((_, i) => {
          const x = 18 + i * 36, y = 156;
          return <g key={i}><rect x={x - 10} y={y - 10} width="20" height="20" /><rect x={x - 10} y={y - 10} width="20" height="20" transform={`rotate(45 ${x} ${y})`} /></g>;
        })}
      </g>
      <Floor />
    </>
  ),
  minimal: (
    <>
      <rect width="320" height="176" fill="#F7F4EE" />
      <circle cx="196" cy="74" r="30" fill="#8FB0E0" />
      <path d="M96 160 C110 120 120 100 150 84 C176 70 196 82 186 100 C176 118 150 108 160 90 C172 70 210 58 236 70" fill="none" stroke="#1C2033" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M150 84 C140 70 124 66 112 70 C126 74 136 80 150 84Z M170 76 C176 62 190 56 202 58 C192 64 182 70 170 76Z" fill="#1C2033" />
      <Floor />
    </>
  ),
  surprise: (
    <>
      <rect width="320" height="176" fill="#E8E2D6" />
      <path d="M40 10 H280 C284 60 270 120 290 176 H30 C46 120 34 60 40 10Z" fill="#F6F3EC" stroke="#1C2033" strokeWidth="2" strokeOpacity=".3" />
      <path d="M90 10 C96 70 84 120 100 176 M160 10 C150 80 166 130 156 176 M226 10 C234 70 220 130 236 176" fill="none" stroke="#1C2033" strokeOpacity=".12" strokeWidth="2" />
      <path d="M40 10 H280" stroke="#1C2033" strokeWidth="4" />
      <g fill="#FFFFFF" stroke="#8FB0E0" strokeWidth="1">
        <path d={SPARKLE_PATH} transform="translate(160 86) scale(2.1)" />
        <path d={SPARKLE_PATH} transform="translate(206 56) scale(1)" />
        <path d={SPARKLE_PATH} transform="translate(118 122) scale(.8)" />
      </g>
      <Floor />
    </>
  ),
};

export function StyleArt({ k }: { k: StyleKey }) {
  return <svg viewBox="0 0 320 200" aria-hidden="true" focusable="false" className="style-art">{art[k]}</svg>;
}

export type MoodKey = 'playful' | 'bold' | 'elegant' | 'warm' | 'calm' | 'meaningful' | 'different' | 'help';

const moods: Record<MoodKey, JSX.Element> = {
  playful: (<><rect width="120" height="80" fill="#BFD4F0" /><circle cx="28" cy="54" r="16" fill="#F2CB57" /><circle cx="64" cy="30" r="11" fill="#EE8D8D" /><circle cx="96" cy="52" r="14" fill="#86B56F" /><path d="M8 20 l10 -8 10 8 10 -8 10 8" fill="none" stroke="#1C2033" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></>),
  bold: (<><rect width="120" height="80" fill="#E6AC47" /><path d="M0 80 L60 0 H120 V20 L75 80Z" fill="#8E2C3A" /><path d="M86 80 L120 34 V80Z" fill="#1C2033" /></>),
  elegant: (<><rect width="120" height="80" fill="#F3EEE4" /><path d="M40 80 V44 a20 20 0 0 1 40 0 V80" fill="none" stroke="#1C2033" strokeWidth="1.4" /><path d="M48 80 V46 a12 12 0 0 1 24 0 V80" fill="none" stroke="#1C2033" strokeWidth="1" /><circle cx="60" cy="18" r="5" fill="#C59B4A" /><path d="M14 80 H106" stroke="#1C2033" strokeWidth="1" /></>),
  warm: (<><rect width="120" height="80" fill="#F4E1C4" /><circle cx="60" cy="80" r="34" fill="#D9774A" /><circle cx="60" cy="80" r="22" fill="#E6AC47" /><path d="M0 64 H120" stroke="#C7663F" strokeWidth="3" opacity=".4" /></>),
  calm: (<><rect width="120" height="80" fill="#E3ECF2" /><path d="M0 42 C30 34 60 50 120 38 V80 H0Z" fill="#BCCDE2" /><path d="M0 58 C40 50 80 66 120 54 V80 H0Z" fill="#A7B89A" /><circle cx="88" cy="22" r="9" fill="#FBF8F1" /></>),
  meaningful: (<><rect width="120" height="80" fill="#F6F3EC" /><g fill="none" stroke="#1C2033" strokeWidth="1.2" opacity=".5"><circle cx="60" cy="40" r="30" /><circle cx="60" cy="40" r="20" /></g><circle cx="60" cy="40" r="8" fill="#8E2C3A" /><path d="M10 40 H30 M90 40 H110" stroke="#1C2033" strokeWidth="1.2" /></>),
  different: (<><rect width="120" height="80" fill="#1C2033" /><rect x="18" y="16" width="34" height="34" fill="#8FB0E0" transform="rotate(-14 35 33)" /><circle cx="78" cy="48" r="18" fill="none" stroke="#F6F3EC" strokeWidth="3" strokeDasharray="6 5" /><path d="M84 14 l12 12 M96 14 l-12 12" stroke="#E6AC47" strokeWidth="3" strokeLinecap="round" /></>),
  help: (<><rect width="120" height="80" fill="#8FB0E0" /><g fill="#FFFFFF"><path d={SPARKLE_PATH} transform="translate(60 40) scale(2)" /><path d={SPARKLE_PATH} transform="translate(92 20) scale(.8)" /><path d={SPARKLE_PATH} transform="translate(28 58) scale(.7)" /></g></>),
};

export function MoodArt({ k }: { k: MoodKey }) {
  return <svg viewBox="0 0 120 80" aria-hidden="true" focusable="false" className="mood-art">{moods[k]}</svg>;
}

/* Project-scale diagrams: line drawings in the current text colour. */
export function ServiceDiagram({ k }: { k: 'signature' | 'space' | 'series' }) {
  const ink = 'currentColor';
  if (k === 'signature') return (
    <svg viewBox="0 0 240 150" aria-hidden="true" className="service-art">
      <path d="M10 130 H230" stroke={ink} strokeWidth="1.5" />
      <rect x="40" y="20" width="160" height="110" fill="none" stroke={ink} strokeWidth="1.5" />
      <rect x="58" y="36" width="124" height="80" fill="var(--blue)" />
      <path d="M58 116 V86 a26 26 0 0 1 52 0 V116Z" fill="var(--velvet)" />
      <circle cx="150" cy="64" r="16" fill="#E6AC47" />
    </svg>
  );
  if (k === 'space') return (
    <svg viewBox="0 0 240 150" aria-hidden="true" className="service-art">
      <path d="M30 40 L120 10 L210 40 L210 120 L120 146 L30 120 Z" fill="none" stroke={ink} strokeWidth="1.5" />
      <path d="M120 10 V100 M30 120 L120 100 L210 120" fill="none" stroke={ink} strokeWidth="1.5" opacity=".5" />
      <path d="M40 46 L112 22 V92 L40 108 Z" fill="var(--blue)" />
      <path d="M128 22 L200 46 V108 L128 92 Z" fill="var(--velvet)" />
      <path d="M58 92 C70 60 90 60 100 74" fill="none" stroke="var(--paper)" strokeWidth="4" />
      <circle cx="164" cy="64" r="11" fill="#E6AC47" />
    </svg>
  );
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true" className="service-art">
      <path d="M6 130 H234" stroke={ink} strokeWidth="1.5" />
      {[20, 92, 164].map((x, i) => (
        <g key={x}>
          <rect x={x} y={40 + (i % 2) * 10} width="56" height={90 - (i % 2) * 10} fill="none" stroke={ink} strokeWidth="1.5" />
          <rect x={x + 8} y={50 + (i % 2) * 10} width="40" height="36" fill="var(--blue)" />
          <circle cx={x + 28} cy={74 + (i % 2) * 10} r="9" fill="var(--velvet)" />
          <rect x={x + 20} y="104" width="16" height="26" fill="none" stroke={ink} strokeWidth="1.5" />
        </g>
      ))}
      <path d="M48 22 C90 4 150 4 192 22" fill="none" stroke={ink} strokeWidth="1.2" strokeDasharray="4 5" />
    </svg>
  );
}
