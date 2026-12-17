import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18n';
import { useSeo } from '../hooks/useSeo';
import { useInView, useRevealAll, prefersReducedMotion } from '../hooks/useReveal';
import { PageHead } from '../components/PageHead';
import { ClosingCta, ConceptNote } from '../components/Editorial';
import { Arrow } from '../components/Icons';
import { WallScene, type SceneKey } from '../art/WallScene';
import { StyleArt } from '../art/StyleArt';
import './sectors.css';

function PaintedScene({ scene }: { scene: SceneKey }) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35 });
  const [painted, setPainted] = useState(prefersReducedMotion());
  useEffect(() => { if (inView) { const id = window.setTimeout(() => setPainted(true), 250); return () => clearTimeout(id); } }, [inView]);
  return <div ref={ref} className="sector__scene"><WallScene scene={scene} painted={painted} className="ws--animate" /></div>;
}

export default function Sectors() {
  const { t, path } = useI18n();
  const p = t.sectorsPage;
  useSeo('sectors');
  useRevealAll();
  return (
    <>
      <PageHead
        label={p.label}
        folio={t.meta.city}
        lead={p.lead}
        display={p.display}
        aside={<>
          <p className="lede">{p.intro}</p>
          <ol className="sector-jump" role="list">
            {t.sectors.map((s, i) => (
              <li key={s.key}><a href={`#${s.key}`}><span className="num">{String(i + 1).padStart(2, '0')}</span> {s.name}</a></li>
            ))}
          </ol>
        </>}
      />

      {t.sectors.map((s, i) => (
        <section key={s.key} id={s.key} className={`sector ${i % 2 ? 'sector--flip' : ''}`} aria-labelledby={`${s.key}-title`}>
          <div className="wrap sector__grid">
            <figure className="sector__figure">
              <PaintedScene scene={s.key as SceneKey} />
              <figcaption><ConceptNote /></figcaption>
            </figure>
            <div className="sector__copy">
              <p className="label sector__label" data-reveal="fade"><span className="num">{String(i + 1).padStart(2, '0')}</span>{s.name}</p>
              <h2 id={`${s.key}-title`} className="display display--m line-mask"><span>{s.headline}</span></h2>
              <div className="prose" data-reveal>{s.body.map((b) => <p key={b}>{b}</p>)}</div>
              <div className="sector__ideas" data-reveal>
                <h3 className="label">{s.ideasTitle}</h3>
                <ul role="list">{s.ideas.map((idea) => <li key={idea} className="serif serif--s">{idea}</li>)}</ul>
              </div>
              <Link to={`${path('start')}?type=${s.key}`} className="link-arrow" data-reveal>{s.cta} <Arrow /></Link>
            </div>
          </div>
        </section>
      ))}

      <section className="section band-ink flexible" aria-labelledby="flex-title">
        <div className="wrap flexible__grid">
          <div className="flexible__copy">
            <p className="label section-head__label" data-reveal="fade">{p.flexibleLabel}</p>
            <h2 id="flex-title" className="serif serif--l" data-reveal>{p.flexibleTitle}</h2>
            <p className="lede" data-reveal style={{ color: 'var(--fg-muted)' }}>{p.flexibleBody}</p>
          </div>
          <div className="flexible__art" aria-hidden="true">
            {(['characters', 'minimal', 'abstract'] as const).map((k, i) => (
              <div key={k} className={`flexible__tile flexible__tile--${i}`} data-reveal style={{ ['--delay' as string]: `${i * 120}ms` }}><StyleArt k={k} /></div>
            ))}
          </div>
        </div>
      </section>
      <ClosingCta />
    </>
  );
}
