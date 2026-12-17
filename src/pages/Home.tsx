import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18n';
import { useSeo } from '../hooks/useSeo';
import { useInView, useRevealAll, prefersReducedMotion } from '../hooks/useReveal';
import { Commercial } from '../components/Commercial/Commercial';
import { Mix } from '../components/Mix/Mix';
import { Arrow, Sparkle } from '../components/Icons';
import { SectionHead, ConceptNote, ClosingCta } from '../components/Editorial';
import { WallScene, type SceneKey } from '../art/WallScene';
import { ServiceDiagram } from '../art/StyleArt';
import { ProcessIcon } from '../art/ProcessArt';
import './home.css';

function Hero() {
  const { t, path } = useI18n();
  const h = t.hero;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__head">
        <div className="running-head label">
          <span>{h.runningLeft}</span><span>{h.runningRight}</span>
        </div>
        <h1 id="hero-title" className="hero__title">
          <span className="serif hero__lead line-mask"><span>{h.lead}</span></span>
          <span className="display hero__display line-mask"><span style={{ ['--delay' as string]: '120ms' }}>{h.display}</span></span>
        </h1>
      </div>
      <div className="hero__film">
        <Commercial />
      </div>
      <div className="hero__body">
        <p className="lede" data-reveal style={{ ['--delay' as string]: '240ms' }}>{h.body}</p>
        <div className="cta-row" data-reveal style={{ ['--delay' as string]: '320ms' }}>
          <Link to={path('start')} className="btn"><Sparkle />{h.primary}</Link>
          <Link to={path('sectors')} className="link-arrow">{h.secondary} <Arrow /></Link>
        </div>
        <ul className="hero__sectors label" role="list" data-reveal style={{ ['--delay' as string]: '400ms' }}>
          {h.sectors.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </div>
    </section>
  );
}

/** "Story first. Wall second." A blank wall paints itself when it comes into view. */
function Philosophy() {
  const { t } = useI18n();
  const p = t.philosophy;
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.45 });
  const [painted, setPainted] = useState(false);
  const [arm, setArm] = useState<'none' | 'raise'>('none');
  const [magic, setMagic] = useState(0);

  const perform = () => {
    if (prefersReducedMotion()) { setPainted(true); return; }
    setPainted(false); setArm('raise');
    window.setTimeout(() => setMagic((m) => m + 1), 650);
    window.setTimeout(() => setPainted(true), 800);
    window.setTimeout(() => setArm('none'), 3600);
  };
  useEffect(() => { if (inView) perform(); }, [inView]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="section philosophy" aria-labelledby="philosophy-title">
      <div className="wrap philosophy__grid">
        <div className="philosophy__copy">
          <p className="label section-head__label" data-reveal="fade">{p.label}</p>
          <h2 id="philosophy-title" className="philosophy__title">
            <span className="display display--l line-mask"><span>{p.line1}</span></span>
            <span className="display display--l accent-text line-mask"><span style={{ ['--delay' as string]: '120ms' }}>{p.line2}</span></span>
          </h2>
          <p className="lede" data-reveal>{p.body}</p>
          <ol className="trail" role="list" data-reveal>
            {p.trail.map((s, i) => (
              <li key={s}><span className="num">{String(i + 1).padStart(2, '0')}</span><span className="serif serif--s">{s}</span></li>
            ))}
          </ol>
        </div>
        <figure className="philosophy__wall" ref={ref}>
          <div className="wall-frame">
            <WallScene scene="hospitality" painted={painted} className="ws--animate" />
            <div className="philosophy__mix">
              <Mix lid="peek" arm={arm} magic={magic} look={{ x: 0.8, y: -0.5 }} />
            </div>
          </div>
          <figcaption className="philosophy__caption">
            <span className="serif serif--s">{p.revealCaption}</span>
            <span className="philosophy__caption-meta">
              <ConceptNote />
              <button type="button" className="link-arrow" onClick={perform}>{p.replay}</button>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function SectorsIndex() {
  const { t, path } = useI18n();
  const s = t.sectorsIntro;
  const [active, setActive] = useState(0);
  return (
    <section className="section band-alt sectors-index" aria-labelledby="sectors-title">
      <div className="wrap">
        <SectionHead id="sectors-title" label={s.label} lead={s.lead} display={s.display} />
        <div className="sectors-index__grid">
          <ol className="sectors-index__list" role="list">
            {t.sectors.map((sec, i) => (
              <li key={sec.key} data-reveal style={{ ['--delay' as string]: `${i * 70}ms` }}>
                <Link
                  to={`${path('sectors')}#${sec.key}`}
                  className={`sector-row ${active === i ? 'is-active' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="num sector-row__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="sector-row__text">
                    <span className="display display--s sector-row__name">{sec.name}</span>
                    <span className="serif serif--s sector-row__headline">{sec.headline}</span>
                  </span>
                  <span className="sector-row__arrow"><Arrow /></span>
                  <span className="sector-row__thumb" aria-hidden="true"><WallScene scene={sec.key as SceneKey} /></span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="sectors-index__plate" aria-hidden="true">
            {t.sectors.map((sec, i) => (
              <div key={sec.key} className={`plate ${active === i ? 'is-active' : ''}`}>
                <WallScene scene={sec.key as SceneKey} />
              </div>
            ))}
            <p className="plate__caption"><span className="label">{t.sectors[active].name}</span><span className="muted">{t.sectors[active].short}</span></p>
          </div>
        </div>
        <div className="sectors-index__foot">
          <p className="serif serif--m sectors-index__note" data-reveal>{s.note}</p>
          <Link to={path('sectors')} className="link-arrow">{s.link} <Arrow /></Link>
        </div>
        <ConceptNote />
      </div>
    </section>
  );
}

function Possibilities() {
  const { t } = useI18n();
  const p = t.possibilities;
  return (
    <section className="section possibilities" aria-labelledby="poss-title">
      <div className="wrap">
        <SectionHead id="poss-title" label={p.label} lead={p.lead} display={p.display} />
        <ol className="possibilities__list" role="list">
          {p.items.map((it, i) => (
            <li key={it.key} data-reveal style={{ ['--delay' as string]: `${i * 90}ms` }}>
              <div className="possibilities__art"><ServiceDiagram k={it.key as 'signature' | 'space' | 'series'} /></div>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="display display--s">{it.name}</h3>
              <p className="muted">{it.body}</p>
            </li>
          ))}
        </ol>
        <p className="possibilities__note" data-reveal><Sparkle className="inline-spark" />{p.note}</p>
      </div>
    </section>
  );
}

function ProcessStrip() {
  const { t, path } = useI18n();
  const p = t.processTeaser;
  return (
    <section className="section band-blue process-strip" aria-labelledby="process-title">
      <div className="wrap">
        <div className="process-strip__head">
          <SectionHead id="process-title" label={p.label} lead={p.lead} display={p.display} />
          <Link to={path('process')} className="link-arrow">{p.link} <Arrow /></Link>
        </div>
        <div className="process-strip__track">
        <ol className="process-strip__steps" role="list">
          {t.process.steps.map((s, i) => (
            <li key={s.key} data-reveal style={{ ['--delay' as string]: `${i * 90}ms` }}>
              <span className="process-strip__dot" aria-hidden="true" />
              <span className="num process-strip__num">{String(i + 1).padStart(2, '0')}</span>
              <ProcessIcon i={i} />
              <h3 className="process-strip__title">{s.title}</h3>
              <p className="process-strip__body">{s.body}</p>
            </li>
          ))}
        </ol>
        {/* Mix stands at the end of the timeline, looking back along the steps */}
        <div className="process-strip__mix" aria-hidden="true"><Mix lid="peek" shadow={false} look={{ x: -0.9, y: 0.3 }} /></div>
        </div>
      </div>
    </section>
  );
}

function Difference() {
  const { t } = useI18n();
  const d = t.difference;
  return (
    <section className="section difference" aria-labelledby="diff-title">
      <div className="wrap difference__grid">
        <div className="difference__head">
          <SectionHead id="diff-title" label={d.label} lead={d.lead} display={d.display} size="l" />
        </div>
        <ol className="difference__list" role="list">
          {d.items.map((it, i) => (
            <li key={it.title} data-reveal>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="serif serif--m">{it.title}</h3>
                <p className="muted">{it.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function WallsInProgress({ count = 4 }: { count?: number }) {
  const { t } = useI18n();
  return (
    <ol className="walls" role="list">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="walls__item" data-reveal style={{ ['--delay' as string]: `${i * 90}ms` }}>
          <div className="walls__wall">
            <span className="tape tape--tl" /><span className="tape tape--tr" /><span className="tape tape--bl" /><span className="tape tape--br" />
            <svg viewBox="0 0 120 150" aria-hidden="true" className="walls__sketch">
              {[
                <path key="a" d="M10 120 C30 80 60 70 110 90 M60 40 a16 16 0 1 0 0.1 0" />,
                <path key="b" d="M20 130 V70 a40 40 0 0 1 80 0 V130 M40 60 C50 40 70 40 80 60" />,
                <path key="c" d="M10 60 H110 M10 90 C40 70 80 110 110 80 M60 20 V130" />,
                <path key="d" d="M20 120 C20 60 100 60 100 120 M30 40 l20 -10 20 10 20 -10" />,
              ][i % 4]}
            </svg>
          </div>
          <p className="walls__meta">
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <span className="label">{t.portfolioTeaser.inProgress}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}

function PortfolioTeaser() {
  const { t, path } = useI18n();
  const p = t.portfolioTeaser;
  return (
    <section className="section band-alt portfolio-teaser" aria-labelledby="pt-title">
      <div className="wrap">
        <div className="portfolio-teaser__head">
          <SectionHead id="pt-title" label={p.label} lead={p.lead} display={p.display} />
          <div className="portfolio-teaser__aside">
            <p className="lede" data-reveal>{p.body}</p>
            <Link to={path('work')} className="link-arrow">{p.link} <Arrow /></Link>
          </div>
        </div>
        <WallsInProgress />
      </div>
    </section>
  );
}

export function Home() {
  useSeo('home');
  useRevealAll();
  return (
    <>
      <Hero />
      <Philosophy />
      <SectorsIndex />
      <Possibilities />
      <ProcessStrip />
      <Difference />
      <PortfolioTeaser />
      <ClosingCta />
    </>
  );
}
