import type { CSSProperties, ReactNode } from 'react';
import './wallscene.css';

/* Concept wall scenes in the visual language of the commercial:
   a paper wall, a floor band, ink furniture, and a mural painted behind it.
   Each sector has its own artistic personality. Mural layers are revealed
   one by one (.is-painted) so a blank wall can "paint itself". These are
   conceptual illustrations and are always captioned as such. */

export type SceneKey = 'hospitality' | 'education' | 'healthcare' | 'workplace';

const L = ({ i, dir = 'x', children }: { i: number; dir?: 'x' | 'y' | 'r'; children: ReactNode }) => (
  <g className={`ws-layer ws-layer--${dir}`} style={{ '--i': i } as CSSProperties}>{children}</g>
);

function Cafe() {
  return (
    <>
      <g className="ws-mural">
        <L i={0} dir="y">
          <rect width="1600" height="760" fill="#F4E4C6" />
          <rect y="250" width="1600" height="240" fill="#F1D5A6" />
          <rect y="380" width="1600" height="110" fill="#EEC88E" />
        </L>
        <L i={1} dir="r"><circle cx="1010" cy="470" r="78" fill="#E6AC47" /></L>
        <L i={2}>
          <rect y="470" width="1600" height="110" fill="#A3BDBF" />
          <path d="M180 505h120M420 530h160M760 500h90M980 540h140M1300 515h120" stroke="#C9D8D6" strokeWidth="5" strokeLinecap="round" />
        </L>
        <L i={3}>
          <path d="M0 540 C150 430 380 410 640 580 L640 760 L0 760 Z" fill="#C7663F" />
          <path d="M520 610 C780 540 1150 548 1600 572 L1600 760 L520 760 Z" fill="#8C9F5E" />
          <path d="M0 690 C380 640 860 700 1600 650 L1600 760 L0 760 Z" fill="#70894D" />
        </L>
        <L i={4} dir="y">
          <g fill="#FBF7EE" stroke="#D9CDB8" strokeWidth="2">
            <rect x="248" y="452" width="60" height="44" /><rect x="312" y="440" width="52" height="56" /><rect x="368" y="458" width="64" height="40" />
            <rect x="280" y="410" width="48" height="42" /><rect x="334" y="402" width="44" height="40" /><rect x="436" y="470" width="44" height="34" />
          </g>
          <g fill="#7A9CC8"><rect x="262" y="468" width="12" height="16" /><rect x="326" y="456" width="10" height="12" /><rect x="388" y="472" width="12" height="16" /><rect x="296" y="424" width="10" height="12" /><rect x="350" y="414" width="10" height="12" /></g>
          <path d="M340 402 a16 16 0 0 1 32 0" fill="#7A9CC8" />
          <g fill="#4F6B3B">
            <ellipse cx="1180" cy="520" rx="16" ry="78" /><ellipse cx="1222" cy="540" rx="13" ry="60" /><ellipse cx="1258" cy="530" rx="15" ry="70" />
          </g>
          <circle cx="1350" cy="560" r="34" fill="#7E9A54" /><rect x="1346" y="580" width="8" height="30" fill="#6B5B3E" />
        </L>
        <L i={5} dir="r">
          <g fill="none" stroke="#6B5B3E" strokeWidth="9" strokeLinecap="round">
            <path d="M0 70 C140 90 260 140 360 230" /><path d="M1600 40 C1460 70 1340 130 1250 220" />
          </g>
          <g fill="#879B58">
            {[[60, 70, -20], [120, 110, 30], [170, 92, -40], [230, 150, 20], [280, 150, -30], [320, 205, 30], [1540, 40, 20], [1480, 85, -30], [1420, 72, 30], [1360, 130, -20], [1310, 128, 35], [1270, 190, -25]].map(([x, y, r], i) => (
              <ellipse key={i} cx={x} cy={y} rx="34" ry="11" transform={`rotate(${r} ${x} ${y})`} />
            ))}
          </g>
          <g fill="#EAC24A"><circle cx="200" cy="128" r="17" /><circle cx="300" cy="190" r="15" /><circle cx="1440" cy="104" r="17" /><circle cx="1330" cy="160" r="15" /></g>
        </L>
      </g>
      <g className="ws-sketch" fill="none" stroke="#1C2033" strokeWidth="2" strokeDasharray="10 12" opacity=".28">
        <path d="M0 540 C150 430 380 410 640 580" /><path d="M520 610 C780 540 1150 548 1600 572" /><circle cx="1010" cy="470" r="78" /><path d="M0 70 C140 90 260 140 360 230" /><path d="M1600 40 C1460 70 1340 130 1250 220" />
      </g>
      <g className="ws-furniture" fill="#1C2033" stroke="#1C2033">
        <path d="M120 760 V470 a90 90 0 0 1 180 0 V760 Z" stroke="none" />
        {[460, 760, 1060].map((x) => (
          <g key={x}><path d={`M${x} 0 V128`} strokeWidth="3" /><path d={`M${x - 34} 156 a34 30 0 0 1 68 0 Z`} stroke="none" /><rect x={x - 38} y="154" width="76" height="6" stroke="none" /></g>
        ))}
        <g fill="none" strokeWidth="7" strokeLinecap="round">
          <path d="M690 640 H880 M785 640 V752 M740 752 H830" />
          <path d="M640 560 V752 M640 650 H690 M690 650 V752" /><path d="M930 560 V752 M930 650 H880 M880 650 V752" />
        </g>
        <rect x="1210" y="590" width="300" height="170" stroke="none" />
        <rect x="1250" y="540" width="64" height="50" rx="6" stroke="none" />
        <rect x="1262" y="550" width="40" height="8" fill="#F6F3EC" stroke="none" />
        <g fill="#F6F3EC" stroke="none"><rect x="1400" y="572" width="22" height="18" /><rect x="1432" y="572" width="22" height="18" /></g>
      </g>
    </>
  );
}

function Nursery() {
  return (
    <>
      <g className="ws-mural">
        <L i={0} dir="y"><rect width="1600" height="760" fill="#A9C5EC" /></L>
        <L i={1} dir="r">
          <g fill="#FBF8F1">
            <path d="M200 170 a40 40 0 0 1 70 -20 a46 46 0 0 1 84 18 a30 30 0 0 1 8 58 H210 a30 30 0 0 1 -10 -56Z" />
            <path d="M1050 120 a34 34 0 0 1 60 -16 a40 40 0 0 1 72 16 a26 26 0 0 1 6 50 H1058 a26 26 0 0 1 -8 -50Z" />
          </g>
          <g fill="none" stroke="#1C2033" strokeWidth="4" strokeLinecap="round"><path d="M820 150 q12 -12 24 0 q12 -12 24 0" /><path d="M880 120 q9 -9 18 0 q9 -9 18 0" /></g>
        </L>
        <L i={2} dir="r">
          <circle cx="1320" cy="230" r="92" fill="#F2CB57" />
          <g stroke="#F2CB57" strokeWidth="9" strokeLinecap="round">
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2; const r1 = 116, r2 = 148;
              return <path key={i} d={`M${1320 + Math.cos(a) * r1} ${230 + Math.sin(a) * r1} L${1320 + Math.cos(a) * r2} ${230 + Math.sin(a) * r2}`} />;
            })}
          </g>
        </L>
        <L i={3}>
          <g fill="none" strokeWidth="26"><path d="M300 560 a230 190 0 0 1 460 0" stroke="#F1A9A0" /><path d="M326 560 a204 166 0 0 1 408 0" stroke="#F6D58A" /><path d="M352 560 a178 142 0 0 1 356 0" stroke="#A9D3B4" /></g>
          <path d="M0 560 C260 480 520 500 820 560 C1080 610 1300 520 1600 540 L1600 760 L0 760 Z" fill="#9CC283" />
          <path d="M0 640 C400 600 800 680 1600 620 L1600 760 L0 760 Z" fill="#79AC69" />
        </L>
        <L i={4} dir="y">
          <rect x="1010" y="360" width="34" height="230" fill="#8C6A4E" />
          <circle cx="1028" cy="330" r="120" fill="#86B56F" /><circle cx="960" cy="380" r="70" fill="#86B56F" /><circle cx="1100" cy="380" r="76" fill="#7DAB66" />
          <path d="M1420 300 L1490 430 H1455 L1510 520 H1470 L1520 600 H1320 L1370 520 H1330 L1385 430 H1350 Z" fill="#4F8A61" />
          <rect x="1410" y="600" width="20" height="30" fill="#8C6A4E" />
        </L>
        <L i={5} dir="r">
          {[[640, 610], [700, 590], [860, 640]].map(([x, y], i) => (
            <g key={i}><path d={`M${x} ${y} V${y + 90}`} stroke="#4F8A61" strokeWidth="6" />
              <g fill="#FBF8F1">{Array.from({ length: 8 }).map((_, k) => <ellipse key={k} cx={x} cy={y - 22} rx="8" ry="20" transform={`rotate(${k * 45} ${x} ${y})`} />)}</g>
              <circle cx={x} cy={y} r="12" fill="#F2CB57" /></g>
          ))}
          <g><path d="M560 640 V700" stroke="#4F8A61" strokeWidth="6" /><path d="M540 600 l10 22 10 -14 10 14 10 -22 v30 a20 18 0 0 1 -40 0 Z" fill="#EE8D8D" /></g>
          {/* Fox */}
          <g transform="translate(1180 560)">
            <path d="M0 80 C-10 40 10 10 40 10 C70 10 90 40 80 80 Z" fill="#E28A4A" />
            <path d="M18 18 L12 -14 L34 10 Z M62 18 L68 -14 L46 10 Z" fill="#E28A4A" />
            <path d="M24 50 C30 62 50 62 56 50 C52 72 28 72 24 50Z" fill="#FBF8F1" />
            <circle cx="30" cy="36" r="4.5" fill="#1C2033" /><circle cx="50" cy="36" r="4.5" fill="#1C2033" />
            <path d="M80 70 C120 60 130 20 112 0 C126 40 108 60 84 58Z" fill="#E28A4A" />
          </g>
          {/* Rabbit */}
          <g transform="translate(380 600)">
            <ellipse cx="30" cy="60" rx="34" ry="30" fill="#FBF8F1" /><circle cx="30" cy="22" r="20" fill="#FBF8F1" />
            <ellipse cx="20" cy="-14" rx="7" ry="24" fill="#FBF8F1" /><ellipse cx="38" cy="-14" rx="7" ry="24" fill="#FBF8F1" />
            <circle cx="24" cy="20" r="3.5" fill="#1C2033" /><circle cx="36" cy="20" r="3.5" fill="#1C2033" />
          </g>
          <g transform="translate(1530 300)"><path d="M0 0 c-20 -26 -44 -6 -24 12 c-18 14 4 36 24 14 c20 22 42 0 24 -14 c20 -18 -4 -38 -24 -12Z" fill="#F0A6A0" /><path d="M0 -6 V30" stroke="#1C2033" strokeWidth="3" /></g>
        </L>
      </g>
      <g className="ws-sketch" fill="none" stroke="#1C2033" strokeWidth="2" strokeDasharray="10 12" opacity=".28">
        <circle cx="1320" cy="230" r="92" /><circle cx="1028" cy="330" r="120" /><path d="M0 560 C260 480 520 500 820 560 C1080 610 1300 520 1600 540" /><path d="M300 560 a230 190 0 0 1 460 0" />
      </g>
      <g className="ws-furniture" fill="#1C2033">
        <rect x="90" y="560" width="290" height="200" />
        <g>{[110, 138, 166, 194, 222, 250, 278, 306, 334].map((x, i) => (
          <g key={x}><rect x={x} y="580" width="22" height="70" fill={['#F2CB57', '#F1A9A0', '#A9C5EC', '#9CC283', '#FBF8F1'][i % 5]} /><rect x={x + 2} y="672" width="22" height="70" fill={['#A9C5EC', '#9CC283', '#F2CB57', '#FBF8F1', '#F1A9A0'][i % 5]} /></g>
        ))}</g>
        <rect x="1180" y="684" width="300" height="16" /><rect x="1200" y="700" width="14" height="60" /><rect x="1446" y="700" width="14" height="60" />
      </g>
    </>
  );
}

function Clinic() {
  return (
    <>
      <g className="ws-mural">
        <L i={0} dir="y"><rect width="1600" height="760" fill="#EFE8DA" /></L>
        <L i={1} dir="r">
          <circle cx="820" cy="300" r="190" fill="#BCCDE2" />
          <g fill="none" stroke="#9FB2CA" strokeWidth="2.5"><circle cx="820" cy="300" r="222" /><circle cx="820" cy="300" r="256" opacity=".6" /></g>
        </L>
        <L i={2} dir="y">
          <path d="M820 760 C800 620 850 520 812 380 C790 300 830 230 820 160" fill="none" stroke="#6E8A6A" strokeWidth="6" />
          <g fill="#8FA889">{[[800, 620, -30], [842, 560, 30], [796, 490, -35], [836, 420, 35], [800, 350, -30], [834, 280, 30], [812, 210, -25]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx="30" ry="12" transform={`rotate(${r} ${x} ${y})`} />))}</g>
        </L>
        <L i={3}>
          <path d="M0 760 C40 560 140 430 300 380 C260 520 200 640 150 760 Z" fill="#A7B89A" />
          <path d="M60 760 C120 600 260 500 430 470 C360 600 280 690 250 760 Z" fill="#8FA889" />
          <path d="M140 760 C150 640 210 560 300 520" fill="none" stroke="#EFE8DA" strokeWidth="5" opacity=".7" />
          <path d="M1600 760 C1560 560 1460 420 1290 380 C1340 520 1400 640 1450 760 Z" fill="#9FB4C9" />
          <path d="M1540 760 C1480 600 1340 500 1170 470 C1240 600 1320 690 1350 760 Z" fill="#A7B89A" />
          <path d="M1460 760 C1450 640 1390 560 1300 520" fill="none" stroke="#EFE8DA" strokeWidth="5" opacity=".7" />
          <path d="M380 760 C420 650 500 600 560 590 C530 660 500 720 490 760 Z" fill="#C4CFB6" />
          <path d="M1220 760 C1180 650 1100 600 1040 590 C1070 660 1100 720 1110 760 Z" fill="#C4CFB6" />
        </L>
      </g>
      <g className="ws-sketch" fill="none" stroke="#1C2033" strokeWidth="2" strokeDasharray="10 12" opacity=".28">
        <circle cx="820" cy="300" r="190" /><path d="M0 760 C40 560 140 430 300 380" /><path d="M1600 760 C1560 560 1460 420 1290 380" />
      </g>
      <g className="ws-furniture" fill="#1C2033" stroke="#1C2033">
        <path d="M600 0 V150 M1040 0 V150" strokeWidth="3" /><rect x="560" y="150" width="520" height="10" stroke="none" />
        <rect x="610" y="560" width="420" height="200" stroke="none" /><rect x="600" y="550" width="440" height="14" fill="#C9CDD6" stroke="none" />
        <path d="M330 760 L322 680 H398 L390 760 Z" stroke="none" />
        <g fill="none" strokeWidth="6" strokeLinecap="round"><path d="M360 680 C350 620 330 590 300 570" /><path d="M360 680 C364 610 380 580 400 556" /><path d="M360 680 C372 630 410 610 440 600" /></g>
        <rect x="1160" y="664" width="110" height="60" rx="18" stroke="none" /><rect x="1290" y="664" width="110" height="60" rx="18" stroke="none" />
        <path d="M1180 724 V760 M1250 724 V760 M1310 724 V760 M1380 724 V760" strokeWidth="6" />
      </g>
    </>
  );
}

function Workplace() {
  return (
    <>
      <g className="ws-mural">
        <L i={0} dir="y"><rect width="1600" height="760" fill="#F3EEE4" /></L>
        <L i={1}>
          <rect x="120" y="90" width="620" height="520" fill="#8FB0E0" />
          <path d="M740 610 A300 300 0 0 1 1340 610 Z" fill="#8E2C3A" />
        </L>
        <L i={2} dir="r">
          <circle cx="1220" cy="230" r="120" fill="#E6AC47" />
          <g fill="#1C2033">{Array.from({ length: 7 }).map((_, i) => <rect key={i} x={1380 + i * 24} y="120" width="10" height="320" />)}</g>
        </L>
        <L i={3}>
          <text x="160" y="330" fontFamily="'Bricolage Grotesque Variable', sans-serif" fontWeight="800" fontStretch="75%" fontSize="200" fill="#1C2033" letterSpacing="-2">BOLD</text>
          <text x="160" y="520" fontFamily="'Bricolage Grotesque Variable', sans-serif" fontWeight="800" fontStretch="75%" fontSize="200" fill="#F6F3EC" letterSpacing="-2">IDEAS</text>
          <text x="1040" y="560" textAnchor="middle" fontFamily="'Noto Kufi Arabic Variable', sans-serif" fontWeight="800" fontSize="72" fill="#F6F3EC" direction="rtl">أفكار جريئة</text>
        </L>
        <L i={4} dir="y">
          <path d="M60 690 L1540 690" stroke="#1C2033" strokeWidth="6" />
          <g fill="none" stroke="#8E2C3A" strokeWidth="10" strokeLinecap="round"><path d="M820 120 q40 -40 80 0 t80 0 t80 0" /></g>
        </L>
      </g>
      <g className="ws-sketch" fill="none" stroke="#1C2033" strokeWidth="2" strokeDasharray="10 12" opacity=".28">
        <rect x="120" y="90" width="620" height="520" /><path d="M740 610 A300 300 0 0 1 1340 610" /><circle cx="1220" cy="230" r="120" />
      </g>
      <g className="ws-furniture" fill="#1C2033" stroke="#1C2033">
        {[420, 800, 1180].map((x) => <g key={x}><path d={`M${x} 0 V90`} strokeWidth="3" /><path d={`M${x - 46} 118 L${x - 22} 90 H${x + 22} L${x + 46} 118 Z`} stroke="none" /></g>)}
        <rect x="380" y="610" width="840" height="16" stroke="none" />
        <path d="M420 626 V760 M1180 626 V760" strokeWidth="12" />
        <g stroke="none"><rect x="500" y="572" width="96" height="38" rx="3" /><rect x="740" y="572" width="96" height="38" rx="3" /><rect x="980" y="572" width="96" height="38" rx="3" /></g>
        <g fill="none" strokeWidth="7" strokeLinecap="round"><path d="M300 690 V760 M260 690 H340" /><path d="M1300 690 V760 M1260 690 H1340" /></g>
      </g>
    </>
  );
}

const SCENES: Record<SceneKey, () => JSX.Element> = { hospitality: Cafe, education: Nursery, healthcare: Clinic, workplace: Workplace };

export function WallScene({ scene, painted = true, className = '', title }: { scene: SceneKey; painted?: boolean; className?: string; title?: string }) {
  const S = SCENES[scene];
  return (
    <svg
      className={`ws ${painted ? 'is-painted' : ''} ${className}`}
      viewBox="0 0 1600 900"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect className="ws-wall" width="1600" height="760" />
      <S />
      <rect className="ws-floor" y="760" width="1600" height="140" />
      <path d="M0 760 H1600" stroke="#1C2033" strokeWidth="3" opacity=".25" />
    </svg>
  );
}
