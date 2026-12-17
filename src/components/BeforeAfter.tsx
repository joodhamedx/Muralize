import { useState, type ReactNode } from 'react';
import './beforeafter.css';

/** Before/after comparison. A native range input drives it, so it works with
    touch, mouse and keyboard and is announced by screen readers. */
export function BeforeAfter({ before, after, beforeLabel, afterLabel, handleLabel, ratio = '16 / 10' }: {
  before: ReactNode; after: ReactNode; beforeLabel: string; afterLabel: string; handleLabel: string; ratio?: string;
}) {
  const [pos, setPos] = useState(50);
  return (
    <div className="ba" style={{ ['--pos' as string]: `${pos}%`, aspectRatio: ratio }}>
      <div className="ba__layer ba__after">{after}</div>
      <div className="ba__layer ba__before" aria-hidden="true">{before}</div>
      <span className="ba__tag ba__tag--before label">{beforeLabel}</span>
      <span className="ba__tag ba__tag--after label">{afterLabel}</span>
      <span className="ba__handle" aria-hidden="true"><span className="ba__knob">‹ ›</span></span>
      <input
        className="ba__range" type="range" min={0} max={100} step={1} value={pos}
        aria-label={handleLabel} aria-valuetext={`${pos}%`}
        onChange={(e) => setPos(Number(e.target.value))}
      />
    </div>
  );
}
