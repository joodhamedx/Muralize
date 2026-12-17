import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18n';
import { Mix } from './Mix/Mix';
import { Sparkle } from './Icons';
import { ContactOptions } from './ContactOptions';
import './editorial.css';

/** Label + serif lead-in + condensed display: the typographic pairing of the commercial
    ("Make your walls / IMPOSSIBLE TO IGNORE."). */
export function SectionHead({
  label, lead, display, as: H = 'h2', size = 'l', accent = 'display', id, className = '',
}: {
  label?: string; lead?: string; display: string; as?: 'h1' | 'h2'; size?: 'xl' | 'l' | 'm';
  accent?: 'display' | 'none'; id?: string; className?: string;
}) {
  return (
    <header className={`section-head ${className}`}>
      {label && <p className="label section-head__label" data-reveal="fade">{label}</p>}
      <H id={id} className="section-head__title">
        {lead && <span className="serif serif--l section-head__lead line-mask"><span>{lead}</span></span>}
        <span className={`display display--${size} section-head__display line-mask ${accent === 'display' ? 'accent' : ''}`}>
          <span style={{ ['--delay' as string]: '90ms' }}>{display}</span>
        </span>
      </H>
    </header>
  );
}

export function ConceptNote({ children }: { children?: ReactNode }) {
  const { t } = useI18n();
  return <p className="art-note">{children ?? t.common.conceptArt}</p>;
}

/** The closing invitation used at the end of most pages. */
export function ClosingCta() {
  const { t, path } = useI18n();
  const [magic, setMagic] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const c = t.finalCta;
  return (
    <section className="closing band-velvet" aria-labelledby="closing-title">
      <div className="wrap closing__inner">
        <div className="closing__copy">
          <h2 id="closing-title">
            <span className="serif serif--l closing__lead line-mask"><span>{c.lead}</span></span>
            <span className="display display--l line-mask"><span style={{ ['--delay' as string]: '90ms' }}>{c.display}</span></span>
          </h2>
          <p className="lede closing__body" data-reveal>{c.body}</p>
          <div className="cta-row" data-reveal>
            <Link to={path('start')} className="btn btn--paper" onMouseEnter={() => setMagic((m) => m + 1)} onFocus={() => setMagic((m) => m + 1)}>
              <Sparkle />{c.primary}
            </Link>
            <button type="button" className="link-arrow closing__direct" aria-expanded={showContact} aria-controls="closing-contact" onClick={() => setShowContact((s) => !s)}>
              {c.secondary}
            </button>
          </div>
          <div id="closing-contact" className="closing__contact" hidden={!showContact}>
            <ContactOptions />
          </div>
        </div>
        <div className="closing__mix" aria-hidden="true">
          <Mix lid="peek" arm="wave" magic={magic} look={{ x: 0.7, y: -0.2 }} />
        </div>
      </div>
    </section>
  );
}
