import { useState } from 'react';
import { useI18n } from '../i18n/I18n';
import { useSeo } from '../hooks/useSeo';
import { useRevealAll } from '../hooks/useReveal';
import { PageHead } from '../components/PageHead';
import { ClosingCta, SectionHead } from '../components/Editorial';
import { Mix } from '../components/Mix/Mix';
import { Sparkle } from '../components/Icons';
import './about.css';

export default function About() {
  const { t } = useI18n();
  const a = t.about;
  useSeo('about');
  useRevealAll();
  const [magic, setMagic] = useState(0);
  const [lidOpen, setLidOpen] = useState(false);

  return (
    <>
      <PageHead label={a.label} folio={t.meta.city} lead={a.lead} display={a.display} />

      <section className="section about-story">
        <div className="wrap about-story__grid">
          <p className="serif serif--l about-story__first" data-reveal>{a.paragraphs[0]}</p>
          <div className="prose about-story__rest">
            {a.paragraphs.slice(1).map((p) => <p key={p} className="lede" data-reveal>{p}</p>)}
          </div>
        </div>
      </section>

      <section className="section band-blue about-purpose" aria-labelledby="purpose-label">
        <div className="wrap">
          <p className="label" id="purpose-label">{a.purposeLabel}</p>
          <blockquote className="about-purpose__quote" data-reveal>
            <Sparkle className="about-purpose__spark" />
            <p className="display display--l">{a.purpose}</p>
          </blockquote>
        </div>
      </section>

      <section className="section about-values" aria-labelledby="values-title">
        <div className="wrap">
          <SectionHead id="values-title" label={a.valuesLabel} display={a.valuesTitle} size="m" />
          <ol className="values" role="list">
            {a.values.map((v, i) => (
              <li key={v.name} className="value" data-reveal style={{ ['--delay' as string]: `${i * 60}ms` }}>
                <span className="num value__num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="display display--l value__name">{v.name}</h3>
                <p className="value__body">{v.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section band-ink about-mix" aria-labelledby="mix-title">
        <div className="wrap about-mix__grid">
          <div className="about-mix__stage">
            <button
              type="button" className="about-mix__btn"
              onClick={() => { setMagic((m) => m + 1); setLidOpen(true); window.setTimeout(() => setLidOpen(false), 1600); }}
              aria-label={a.mixHint}
            >
              <Mix lid={lidOpen ? 'open' : 'peek'} look="pointer" arm="raise" magic={magic} />
            </button>
            <p className="about-mix__hint label">{a.mixHint}</p>
          </div>
          <div>
            <SectionHead id="mix-title" label={a.mixLabel} display={a.mixTitle} size="m" />
            <div className="prose">{a.mixBody.map((p) => <p key={p} className="lede" data-reveal>{p}</p>)}</div>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
