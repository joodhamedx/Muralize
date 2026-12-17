import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18n';
import { useSeo } from '../hooks/useSeo';
import { useRevealAll } from '../hooks/useReveal';
import { PageHead } from '../components/PageHead';
import { ClosingCta } from '../components/Editorial';
import { Arrow } from '../components/Icons';
import { WallScene } from '../art/WallScene';
import { WallsInProgress } from './Home';
import { visibleProjects } from '../content/portfolio';
import type { Project } from '../content/portfolio/types';
import { site } from '../config/site';
import './portfolio.css';

export default function Portfolio() {
  const { t } = useI18n();
  const p = t.portfolio;
  useSeo('work');
  useRevealAll();
  const list = visibleProjects();

  return (
    <>
      <PageHead label={p.label} folio={t.meta.city} lead={p.lead} display={p.display} />
      {site.portfolioPreview && (
        <div className="wrap"><p className="preview-banner" role="note">{p.previewBanner}</p></div>
      )}
      {list.length > 0 ? (
        <section className="section work-grid-section" aria-label={p.label}>
          <div className="wrap"><ol className="work-grid" role="list">
            {list.map((proj, i) => <ProjectCard key={proj.slug} proj={proj} i={i} />)}
          </ol></div>
        </section>
      ) : (
        <section className="section band-alt coming" aria-labelledby="coming-title">
          <div className="wrap">
            <div className="coming__head">
              <h2 id="coming-title" className="serif serif--l" data-reveal>{p.comingTitle}</h2>
              <p className="lede" data-reveal>{p.comingBody}</p>
            </div>
            <WallsInProgress />
          </div>
        </section>
      )}
      <ClosingCta />
    </>
  );
}

function ProjectCard({ proj, i }: { proj: Project; i: number }) {
  const { t, lang, path } = useI18n();
  const sector = t.sectors.find((s) => s.key === proj.sector);
  return (
    <li className="work-card" data-reveal style={{ ['--delay' as string]: `${(i % 2) * 90}ms` }}>
      <Link to={path('work', proj.slug)} className="work-card__link">
        <div className="work-card__media">
          {proj.cover
            ? <img src={proj.cover.src} alt={proj.cover.alt[lang]} width={proj.cover.width} height={proj.cover.height} loading="lazy" decoding="async" />
            : <WallScene scene={proj.sector} />}
          {proj.placeholder
            ? <span className="work-card__flag label">{t.portfolio.placeholderFlag}</span>
            : proj.status === 'draft' && <span className="work-card__flag label">{t.portfolio.draftFlag}</span>}
        </div>
        <p className="work-card__meta label">
          <span className="num">{String(i + 1).padStart(2, '0')}</span>
          <span>{sector?.name ?? t.portfolio.sectorTbc}</span>
          <span>{proj.location?.[lang] ?? t.portfolio.locationTbc}</span>
        </p>
        <h2 className="display display--s work-card__title">{proj.title[lang]}</h2>
        <p className="work-card__summary">{proj.summary[lang]}</p>
        <span className="link-arrow" aria-hidden="true">{t.portfolio.viewProject} <Arrow /></span>
      </Link>
    </li>
  );
}
