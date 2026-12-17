import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { prefersReducedMotion } from '../../hooks/useReveal';
import './mix.css';

/* Mix: the MURALIZE paint-tin magician.
   Built from independent parts (body, rim, eyes, pupils, lid, arm, wand) so
   each can move on its own. Proportions, colours and line weight follow the
   approved commercial. No mouth, no costume, no permanent limbs: the arm and
   wand only appear when he performs. */

export type MixLid = 'closed' | 'peek' | 'open';
export type MixArm = 'none' | 'raise' | 'wave' | 'point';

export interface MixProps {
  lid?: MixLid;
  /** Eyes visible above the rim */
  eyes?: boolean;
  /** Pupil direction, -1..1 on each axis, or 'pointer' to follow the cursor */
  look?: { x: number; y: number } | 'pointer';
  arm?: MixArm;
  /** Increment to trigger a sparkle burst from the wand tip */
  magic?: number;
  /** Gentle idle float and blinking */
  alive?: boolean;
  /** Show the soft floor shadow */
  shadow?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Accessible name. Omit for decorative use. */
  title?: string;
  onClick?: () => void;
}

const SPARKS = [
  { x: 0, y: -34, s: 1, d: 0 },
  { x: 28, y: -18, s: .7, d: 60 },
  { x: -26, y: -14, s: .6, d: 90 },
  { x: 20, y: 22, s: .55, d: 140 },
  { x: -18, y: 20, s: .45, d: 170 },
  { x: 40, y: 6, s: .4, d: 110 },
];

export const SPARKLE_PATH = 'M0 -10 C1.2 -2.4 2.4 -1.2 10 0 C2.4 1.2 1.2 2.4 0 10 C-1.2 2.4 -2.4 1.2 -10 0 C-2.4 -1.2 -1.2 -2.4 0 -10 Z';

export function Mix({
  lid = 'peek', eyes = true, look = { x: 0.25, y: 0.2 }, arm = 'none', magic = 0,
  alive = true, shadow = true, className = '', style, title, onClick,
}: MixProps) {
  const uid = useId().replace(/:/g, '');
  const ref = useRef<SVGSVGElement>(null);
  const [pointer, setPointer] = useState({ x: 0.25, y: 0.2 });
  const [burst, setBurst] = useState(0);

  // Follow the pointer, throttled to animation frames.
  useEffect(() => {
    if (look !== 'pointer') return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width * 0.45, cy = r.top + r.height * 0.4;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        const k = 1 / Math.max(160, Math.hypot(dx, dy));
        setPointer({ x: Math.max(-1, Math.min(1, dx * k * 1.4)), y: Math.max(-1, Math.min(1, dy * k * 1.4)) });
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, [look]);

  useEffect(() => { if (magic > 0) setBurst((b) => b + 1); }, [magic]);

  const dir = look === 'pointer' ? pointer : look;
  const px = dir.x * 6.5, py = dir.y * 5;
  const still = prefersReducedMotion();

  const classes = [
    'mix', `mix--lid-${lid}`, `mix--arm-${arm}`, eyes ? 'mix--eyes' : 'mix--hidden-eyes',
    alive && !still ? 'mix--alive' : '', onClick ? 'mix--interactive' : '', className,
  ].join(' ');

  return (
    <svg
      ref={ref}
      className={classes}
      style={style}
      viewBox="-24 -40 316 328"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      onClick={onClick}
      focusable="false"
    >
      <defs>
        <clipPath id={`body-${uid}`}><path d="M38 120 L44 252 A76 15 0 0 0 196 252 L202 120 Z" /></clipPath>
        {/* Eyes are visible above the front lip of the rim only */}
        <clipPath id={`eyes-${uid}`}><path d="M-30 -60 H300 V121 H188 A68 12.5 0 0 1 52 121 H-30 Z" /></clipPath>
        <radialGradient id={`glow-${uid}`}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset=".35" stopColor="#DCE7FA" stopOpacity=".9" />
          <stop offset="1" stopColor="#8FB0E0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="mix__float">
        {shadow && <ellipse className="mix__shadow" cx="120" cy="271" rx="84" ry="9" />}

        {/* Base rim */}
        <ellipse cx="120" cy="254" rx="78" ry="15" fill="var(--tin-1)" stroke="var(--ink)" strokeWidth="5" />
        <path d="M50 256 A72 11 0 0 0 190 256" fill="none" stroke="var(--tin-3)" strokeWidth="2.5" />

        {/* Body */}
        <g className="mix__body">
          <path d="M38 120 L44 252 A76 15 0 0 0 196 252 L202 120 Z" fill="var(--tin-2)" />
          <g clipPath={`url(#body-${uid})`}>
            <path d="M172 110 L210 110 L210 260 L168 260 Z" fill="var(--tin-3)" />
            <path d="M58 110 L71 110 L73 260 L60 260 Z" fill="var(--tin-1)" />
          </g>
          <path d="M38 120 L44 252 A76 15 0 0 0 196 252 L202 120" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" />
          <g stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round">
            <path d="M54 150 V164" /><path d="M57 210 V224" /><path d="M184 216 V228" />
          </g>
        </g>

        {/* Rim, back half and opening */}
        <ellipse cx="120" cy="120" rx="84" ry="20" fill="var(--tin-1)" stroke="var(--ink)" strokeWidth="5" />
        <ellipse cx="120" cy="120.5" rx="76" ry="16" fill="none" stroke="var(--tin-3)" strokeWidth="2.5" />
        <ellipse cx="120" cy="121" rx="68" ry="12.5" fill="var(--ink)" />

        {/* Eyes */}
        <g clipPath={`url(#eyes-${uid})`}>
          <g className="mix__eyes">
            <g className="mix__eye">
              <circle cx="97" cy="100" r="22" fill="var(--paper)" stroke="var(--ink)" strokeWidth="5" />
              <g className="mix__pupil" style={{ transform: `translate(${px}px, ${py}px)` }}>
                <circle cx="99" cy="102" r="11.5" fill="var(--ink)" />
                <circle cx="95" cy="97.5" r="3.6" fill="#fff" />
              </g>
            </g>
            <g className="mix__eye">
              <circle cx="143" cy="98" r="22.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="5" />
              <g className="mix__pupil" style={{ transform: `translate(${px}px, ${py}px)` }}>
                <circle cx="145" cy="100" r="11.5" fill="var(--ink)" />
                <circle cx="141" cy="95.5" r="3.6" fill="#fff" />
              </g>
            </g>
          </g>
        </g>

        {/* Front lip of the rim, drawn over the eyes */}
        <path d="M36 120 A84 20 0 0 0 204 120 L188 121 A68 12.5 0 0 1 52 121 Z" fill="var(--tin-1)" />
        <path d="M44 121 A76 16 0 0 0 196 121" fill="none" stroke="var(--tin-3)" strokeWidth="2.5" />
        {/* Paint spilling over the lip */}
        <path d="M112 133.4 C140 133.5 170 131 192 124.5 C198 127 201 131 199 135 C185 139.5 150 141 112 140 Z" fill="var(--blue)" />
        <path d="M36 120 A84 20 0 0 0 204 120" fill="none" stroke="var(--ink)" strokeWidth="5" />
        <path d="M52 121 A68 12.5 0 0 0 188 121" fill="none" stroke="var(--ink)" strokeWidth="4" />

        {/* Drips */}
        <path
          className="mix__drips"
          d="M112 140.5 C138 141.5 168 139.5 197 133 L196 150 C196 159 184 159 184 150 L184 147 C183 143 177 143 176 147 L176 186 C176 199 158 199 158 186 L158 150 C157 146 151 146 150 150 L150 165 C150 175 138 175 138 165 L138 150 C137 146 131 146 130 150 L130 155 C130 163 119 163 119 155 L119 146 C117 143 114 142 112 140.5 Z"
          fill="var(--blue)" stroke="var(--ink)" strokeWidth="4.5" strokeLinejoin="round"
        />

        {/* Handle */}
        <path d="M43 154 C58 238 182 238 197 154" fill="none" stroke="var(--ink)" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="42" cy="152" r="7.5" fill="var(--tin-1)" stroke="var(--ink)" strokeWidth="4" />
        <circle cx="198" cy="152" r="7.5" fill="var(--tin-1)" stroke="var(--ink)" strokeWidth="4" />

        {/* Label band */}
        <rect x="81" y="200" width="78" height="19" rx="9.5" fill="var(--blue)" stroke="var(--ink)" strokeWidth="4.5" />

        {/* Arm and wand: temporary, only while performing */}
        <g className="mix__arm">
          <path d="M199 178 L240 174 L230 118" fill="none" stroke="var(--ink)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <g className="mix__wand">
            <path d="M226 108 L252 30" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" />
            <path d="M249.6 37 L253 27" stroke="var(--paper)" strokeWidth="4.5" strokeLinecap="round" />
            <g className="mix__tip" transform="translate(254 24)">
              <circle className="mix__glow" r="26" fill={`url(#glow-${uid})`} />
              <path className="mix__tip-star" d={SPARKLE_PATH} fill="#fff" transform="scale(1.05)" />
            </g>
          </g>
          {/* Glove */}
          <rect x="216" y="116" width="26" height="12" rx="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="4" transform="rotate(-8 229 122)" />
          <circle cx="228" cy="104" r="15" fill="var(--paper)" stroke="var(--ink)" strokeWidth="4.5" />
          <path d="M220 99 C224 95 230 95 233 99 M222 107 C226 104 231 105 234 108" fill="none" stroke="var(--ink)" strokeWidth="2.8" strokeLinecap="round" />
        </g>

        {/* Sparkle burst from the wand tip */}
        <g key={burst} className={burst ? 'mix__burst is-on' : 'mix__burst'} transform="translate(254 24)">
          {SPARKS.map((s, i) => (
            <path key={i} d={SPARKLE_PATH} fill="#fff" stroke="var(--blue)" strokeWidth=".8"
              style={{ '--sx': `${s.x}px`, '--sy': `${s.y}px`, '--ss': s.s, '--sd': `${s.d}ms` } as CSSProperties} />
          ))}
        </g>

        {/* Lid */}
        <g className="mix__lid">
          <ellipse cx="120" cy="124" rx="90" ry="20" fill="var(--tin-3)" stroke="var(--ink)" strokeWidth="5" />
          <ellipse cx="120" cy="117" rx="90" ry="20" fill="var(--tin-1)" stroke="var(--ink)" strokeWidth="5" />
          <ellipse cx="114" cy="117" rx="66" ry="12" fill="#C3C8D1" stroke="var(--tin-3)" strokeWidth="2.5" />
          <path d="M178 101 C190 99 202 102 209 110 C211 114 211 120 208 124 L208 132 C208 139 199 139 199 132 L199 127 C190 125 178 121 172 115 C168 109 171 103 178 101 Z"
            fill="var(--blue)" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}
