import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18n';
import { useSeo } from '../hooks/useSeo';
import { useRevealAll } from '../hooks/useReveal';
import { ClosingCta, ConceptNote } from '../components/Editorial';
import { BeforeAfter } from '../components/BeforeAfter';
import { Arrow } from '../components/Icons';
import { WallScene } from '../art/WallScene';
import { findProject, visibleProjects } from '../content/portfolio';
import type { Lang, Localized, Media, Project as P } from '../content/portfolio/types';
import NotFound from './NotFound';
import './project.css';

export default function Project() {
  const { slug } = useParams();
  const proj = findProject(slug);
  if (!proj) return <NotFound />;
  return <ProjectView proj={proj} />;
}

function ProjectView({ proj }: { proj: P }) {
  const { t, lang, path } = useI18n();
  const l = t.project;
  useSeo('project', { title: proj.title[lang], summary: proj.summary[lang] }, { noindex: proj.status !== 'published' });
  useRevealAll([proj.slug]);
  const sector = t.sectors.find((s) => s.key === proj.sector);
  const all = visibleProjects();
  const next = all[(all.findIndex((p) => p.slug === proj.slug) + 1) % all.length];
  const showGaps = Boolean(proj.placeholder);

  const meta: [string, string | undefined][] = [
    [l.business, proj.business?.[lang]],
    [l.sector, sector?.name],
    [l.location, proj.location?.[lang]],
    [l.year, proj.year ? String(proj.year) : undefined],
  ];

  return (
    <article className="project">
      <header className="wrap project__head">
        <p className="running-head">
          <Link to={path('work')} className="project__back"><Arrow className="arrow arrow--back" /> {l.back}</Link>
          <span>{sector?.name}</span>
        </p>
        {proj.status !== 'published' && <p className="preview-banner" role="note">{l.draftNotice}</p>}
        <h1 className="display display--l project__title">{proj.title[lang]}</h1>
        <p className="lede project__summary">{proj.summary[lang]}</p>
        <dl className="project__meta">
          {meta.filter(([, v]) => v || showGaps).map(([k, v]) => (
            <div key={k}><dt className="label">{k}</dt><dd className={v ? '' : 'is-missing'}>{v ?? l.missing}</dd></div>
          ))}
        </dl>
      </header>

      <figure className="wrap project__cover">
        {proj.cover ? <Img m={proj.cover} lang={lang} eager /> : <><WallScene scene={proj.sector} /><ConceptNote /></>}
      </figure>

      <Text title={l.story} body={proj.story} lang={lang} gaps={showGaps} missing={l.missing} />
      <Text title={l.vision} body={proj.vision} lang={lang} gaps={showGaps} missing={l.missing} />
      <Gallery title={l.preview} items={proj.preview} lang={lang} gaps={showGaps} missing={l.missing} />
      <Text title={l.meaning} body={proj.meaning} lang={lang} gaps={showGaps} missing={l.missing} />
      <Gallery title={l.before} items={proj.before} lang={lang} gaps={showGaps} missing={l.missing} />
      <Gallery title={l.process} items={proj.process} lang={lang} gaps={showGaps} missing={l.missing} />
      <Gallery title={l.reveal} items={proj.after} lang={lang} gaps={showGaps} missing={l.missing} />

      {proj.compare && (
        <section className="wrap project__block">
          <h2 className="label project__h">{l.compare}</h2>
          <BeforeAfter
            before={<Img m={proj.compare.before} lang={lang} />} after={<Img m={proj.compare.after} lang={lang} />}
            beforeLabel={l.before} afterLabel={l.reveal} handleLabel={t.processPage.compareHandle}
            ratio={`${proj.compare.after.width} / ${proj.compare.after.height}`}
          />
        </section>
      )}

      {proj.video && (
        <section className="wrap project__block">
          <h2 className="label project__h">{l.video}</h2>
          <video className="project__video" controls preload="none" playsInline poster={proj.video.poster}
            width={proj.video.width} height={proj.video.height} title={proj.video.title[lang]}>
            {proj.video.webm && <source src={proj.video.webm} type="video/webm" />}
            <source src={proj.video.mp4} type="video/mp4" />
          </video>
        </section>
      )}

      {proj.testimonial && (
        <section className="wrap project__block">
          <h2 className="label project__h">{l.testimonial}</h2>
          <blockquote className="project__quote">
            <p className="serif serif--l">“{proj.testimonial.quote[lang]}”</p>
            {(proj.testimonial.name || proj.testimonial.role) && (
              <footer className="label">{[proj.testimonial.name?.[lang], proj.testimonial.role?.[lang]].filter(Boolean).join(' · ')}</footer>
            )}
          </blockquote>
        </section>
      )}

      {next && next.slug !== proj.slug && (
        <nav className="wrap project__next" aria-label={l.next}>
          <Link to={path('work', next.slug)}>
            <span className="label">{l.next}</span>
            <span className="display display--s">{next.title[lang]} <Arrow /></span>
          </Link>
        </nav>
      )}
      <ClosingCta />
    </article>
  );
}

function Img({ m, lang, eager }: { m: Media; lang: Lang; eager?: boolean }) {
  return <img src={m.src} alt={m.alt[lang]} width={m.width} height={m.height} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

function Missing({ text }: { text: string }) {
  return <p className="project__missing">{text}</p>;
}

function Text({ title, body, lang, gaps, missing }: { title: string; body?: Localized<string[]>; lang: Lang; gaps: boolean; missing: string }) {
  if (!body && !gaps) return null;
  return (
    <section className="wrap project__block project__text">
      <h2 className="label project__h">{title}</h2>
      <div className="prose">
        {body ? body[lang].map((p) => <p key={p} className="lede" data-reveal>{p}</p>) : <Missing text={missing} />}
      </div>
    </section>
  );
}

function Gallery({ title, items, lang, gaps, missing }: { title: string; items?: Media[]; lang: Lang; gaps: boolean; missing: string }) {
  if (!items?.length && !gaps) return null;
  return (
    <section className="wrap project__block">
      <h2 className="label project__h">{title}</h2>
      {items?.length ? (
        <div className={`project__gallery project__gallery--${Math.min(items.length, 3)}`}>
          {items.map((m) => (
            <figure key={m.src} data-reveal>
              <Img m={m} lang={lang} />
              {m.caption && <figcaption>{m.caption[lang]}</figcaption>}
            </figure>
          ))}
        </div>
      ) : <Missing text={missing} />}
    </section>
  );
}
