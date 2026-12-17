import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18n';
import { useInView } from '../../hooks/useReveal';
import { Mix } from '../Mix/Mix';
import { ContactOptions } from '../ContactOptions';
import { LanguageSwitch, ThemeToggle } from './Header';
import './footer.css';

export function Footer() {
  const { t, path } = useI18n();
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.3 });
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer band-ink">
      <div className="wrap">
        <div className="site-footer__top">
          <p className="serif serif--l site-footer__tagline">{t.footer.tagline}</p>
        </div>

        <div className="site-footer__cols">
          <nav aria-label={t.a11y.footerNav}>
            <h2 className="label">{t.footer.explore}</h2>
            <ul role="list">
              <li><Link to={path('home')}>{t.nav.home}</Link></li>
              <li><Link to={path('work')}>{t.nav.work}</Link></li>
              <li><Link to={path('sectors')}>{t.nav.sectors}</Link></li>
              <li><Link to={path('process')}>{t.nav.process}</Link></li>
              <li><Link to={path('process') + '#faq'}>{t.nav.faq}</Link></li>
              <li><Link to={path('about')}>{t.nav.about}</Link></li>
              <li><Link to={path('start')}>{t.nav.start}</Link></li>
            </ul>
          </nav>
          <div>
            <h2 className="label">{t.footer.contact}</h2>
            <ContactOptions compact />
            <p className="site-footer__based">{t.contact.based}</p>
          </div>
          <div>
            <h2 className="label">{t.footer.settings}</h2>
            <dl className="site-footer__settings">
              <div><dt>{t.footer.language}</dt><dd><LanguageSwitch /></dd></div>
              <div><dt>{t.footer.theme}</dt><dd><ThemeToggle withLabel /></dd></div>
            </dl>
          </div>
        </div>

        <div className="site-footer__lockup" ref={ref} aria-hidden="true">
          <Mix className="site-footer__mix" lid={inView ? 'peek' : 'closed'} eyes={inView} look="pointer" shadow={false} />
          <p className="site-footer__word">{t.meta.brand}</p>
        </div>

        <div className="site-footer__legal">
          <span>© {year} {t.meta.brand}. {t.footer.rights}</span>
          <Link to={path('privacy')}>{t.footer.privacy}</Link>
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); document.getElementById('main')?.focus({ preventScroll: true }); }}>{t.footer.top}</a>
        </div>
      </div>
    </footer>
  );
}
