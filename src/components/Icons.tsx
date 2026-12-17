import { SPARKLE_PATH } from './Mix/Mix';

export const Sparkle = ({ className = 'btn__spark' }: { className?: string }) => (
  <svg className={className} viewBox="-11 -11 22 22" aria-hidden="true" focusable="false"><path d={SPARKLE_PATH} fill="currentColor" /></svg>
);

export const Arrow = ({ className = 'arrow' }: { className?: string }) => (
  <svg className={className} width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" focusable="false">
    <path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const ThemeGlyph = ({ dark }: { dark: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d={dark ? 'M10 2.75a7.25 7.25 0 0 1 0 14.5Z' : 'M10 2.75a7.25 7.25 0 0 0 0 14.5Z'} fill="currentColor" />
  </svg>
);

export const PlayGlyph = ({ playing }: { playing: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
    {playing ? <path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor" /> : <path d="M3 1.5v11l9-5.5z" fill="currentColor" />}
  </svg>
);

export const SoundGlyph = ({ on }: { on: boolean }) => (
  <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true" focusable="false">
    <path d="M1 5h3l4-3.5v11L4 9H1z" fill="currentColor" />
    {on ? <path d="M10.5 4.2c1.6 1.4 1.6 4.2 0 5.6M12.6 2.2c2.8 2.6 2.8 7 0 9.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      : <path d="M10.5 4.5l4 5M14.5 4.5l-4 5" fill="none" stroke="currentColor" strokeWidth="1.4" />}
  </svg>
);

export const ReplayGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
    <path d="M2.2 7a4.8 4.8 0 1 0 1.4-3.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M1.5 1v3.6h3.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const CaptionGlyph = () => (
  <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true" focusable="false">
    <rect x=".75" y=".75" width="16.5" height="12.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 8.5h4M10 8.5h4M4 5.5h7" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
