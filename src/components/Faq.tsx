import { useI18n } from '../i18n/I18n';
import { SectionHead } from './Editorial';
import './faq.css';

export function Faq() {
  const { t } = useI18n();
  return (
    <section className="section faq" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <SectionHead id="faq-title" label={t.faq.label} display={t.faq.title} size="m" />
        <div className="faq__list">
          {t.faq.items.map((it, i) => (
            <details key={it.q} className="faq__item" data-reveal style={{ ['--delay' as string]: `${Math.min(i, 5) * 40}ms` }}>
              <summary>
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <span className="faq__q">{it.q}</span>
                <span className="faq__icon" aria-hidden="true" />
              </summary>
              <p className="faq__a">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
