import { useI18n } from '../i18n/I18n';
import { useSeo } from '../hooks/useSeo';
import { useRevealAll } from '../hooks/useReveal';
import { PageHead } from '../components/PageHead';
import { ContactOptions } from '../components/ContactOptions';
import { hasDirectContact } from '../config/site';
import './privacy.css';

export default function Privacy() {
  const { t } = useI18n();
  const p = t.privacy;
  useSeo('privacy');
  useRevealAll();
  return (
    <>
      <PageHead label={p.label} display={p.title} />
      <section className="section privacy">
        <div className="wrap privacy__grid">
          {!hasDirectContact && <p className="preview-banner privacy__pending" role="note">{p.pending}</p>}
          {p.sections.map((s, i) => (
            <section key={s.h} className="privacy__item" data-reveal>
              <h2 className="serif serif--m"><span className="num">{String(i + 1).padStart(2, '0')}</span>{s.h}</h2>
              <p>{s.p}</p>
            </section>
          ))}
          {hasDirectContact && <div className="privacy__item"><ContactOptions /></div>}
        </div>
      </section>
    </>
  );
}
