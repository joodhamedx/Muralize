import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18n';
import { useSeo } from '../hooks/useSeo';
import { useRevealAll } from '../hooks/useReveal';
import { PageHead } from '../components/PageHead';
import { ClosingCta, ConceptNote, SectionHead } from '../components/Editorial';
import { BeforeAfter } from '../components/BeforeAfter';
import { Faq } from '../components/Faq';
import { Mix } from '../components/Mix/Mix';
import { ProcessArt } from '../art/ProcessArt';
import { WallScene } from '../art/WallScene';
import './process.css';

export default function Process() {
  const { t } = useI18n();
  const p = t.processPage;
  useSeo('process');
  useRevealAll();
  const [active, setActive] = useState(0);
  const [magic, setMagic] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  useEffect(() => { if (active === 4) setMagic((m) => m + 1); }, [active]);

  return (
    <>
      <PageHead label={p.label} folio={t.meta.city} lead={p.lead} display={p.display} aside={<p className="lede">{p.intro}</p>} />

      <section className="steps" aria-label={p.label}>
        <div className="wrap steps__grid">
          <div className="steps__stage" aria-hidden="true">
            <div className="steps__art">
              <ProcessArt step={active} />
              <div className="steps__mix">
                <Mix lid="peek" arm={active >= 2 ? 'raise' : 'none'} magic={magic} look={{ x: 0.9, y: -0.6 }} />
              </div>
            </div>
            <div className="steps__meter">
              {t.process.steps.map((s, i) => <span key={s.key} className={i <= active ? 'on' : ''} />)}
            </div>
            <ConceptNote />
          </div>
          <ol className="steps__list" role="list">
            {t.process.steps.map((s, i) => (
              <li key={s.key} ref={(el) => { refs.current[i] = el; }} data-i={i} className={`step ${active === i ? 'is-active' : ''}`}>
                <div className="step__mobile-art" aria-hidden="true"><ProcessArt step={i} /></div>
                <p className="label step__label"><span className="num">{String(i + 1).padStart(2, '0')}</span>{p.stepLabel} {i + 1}</p>
                <h2 className="display display--m">{s.title}</h2>
                <p className="lede">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section band-alt compare" aria-labelledby="compare-title">
        <div className="wrap compare__grid">
          <SectionHead id="compare-title" label={p.compareLabel} display={p.compareTitle} size="m" />
          <div className="compare__figure">
            <BeforeAfter
              before={<WallScene scene="workplace" painted={false} />}
              after={<WallScene scene="workplace" />}
              beforeLabel={p.compareBefore}
              afterLabel={p.compareAfter}
              handleLabel={p.compareHandle}
              ratio="16 / 9"
            />
            <ConceptNote />
          </div>
        </div>
      </section>

      <Faq />
      <ClosingCta />
    </>
  );
}
