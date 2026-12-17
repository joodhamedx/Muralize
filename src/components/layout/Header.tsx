import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useI18n } from '../../i18n/I18n';
import { swapLang } from '../../i18n/routes';
import { useTheme } from '../../theme/Theme';
import { Mix } from '../Mix/Mix';
import { Sparkle, ThemeGlyph } from '../Icons';
import './header.css';

export function Logo({ onClick }: { onClick?: () => void }) {
  const { t, path } = useI18n();
  return (
    <Link to={path('home')} className="logo" aria-label={t.a11y.home} onClick={onClick}>
      <Mix className="logo__mix" look="pointer" shadow={false} />
      <span className="logo__word" aria-hidden="true">{t.meta.brand}</span>
    </Link>
  );
}

export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { t, lang } = useI18n();
  const loc = useLocation();
  const other = lang === 'en' ? 'ar' : 'en';
  return (
    <Link
      className={`lang-switch ${className}`}
      to={swapLang(loc.pathname, other) + loc.search + loc.hash}
      lang={other}
      hrefLang={other}
      aria-label={t.a11y.switchLang}
      title={t.a11y.switchLang}
      state={{ keepScroll: true }}
    >
      {t.nav.otherLang}
    </Link>
  );
}

export function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const { theme, toggle } = useTheme();
  const { t } = useI18n();
  const dark = theme === 'dark';
  const label = dark ? t.a11y.themeToLight : t.a11y.themeToDark;
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label} aria-pressed={dark}>
      <ThemeGlyph dark={dark} />
      {withLabel && <span>{dark ? t.footer.dark : t.footer.light}</span>}
    </button>
  );
}

export function Header() {
  const { t, path } = useI18n();
  const loc = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => { setOpen(false); }, [loc.pathname]);

  // Mobile menu: lock scroll, trap focus, close on Escape.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const first = menuRef.current?.querySelector<HTMLElement>('a, button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus(); }
      if (e.key === 'Tab' && menuRef.current) {
        const f = Array.from(menuRef.current.querySelectorAll<HTMLElement>('a, button')).filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [open]);

  const links = [
    { to: path('work'), label: t.nav.work },
    { to: path('sectors'), label: t.nav.sectors },
    { to: path('process'), label: t.nav.process },
    { to: path('about'), label: t.nav.about },
  ];

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'menu-open' : ''}`}>
      <div className="site-header__inner wrap">
        <Logo />
        <nav className="site-nav" aria-label={t.a11y.mainNav}>
          <ul role="list">
            {links.map((l) => (
              <li key={l.to}><NavLink to={l.to}>{l.label}</NavLink></li>
            ))}
          </ul>
        </nav>
        <div className="site-header__actions">
          <LanguageSwitch className="hide-mobile" />
          <span className="hide-mobile"><ThemeToggle /></span>
          <Link className="btn btn--small header-cta" to={path('start')}>
            <Sparkle />{t.nav.cta}
          </Link>
          <button
            ref={btnRef}
            type="button"
            className="menu-button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.a11y.closeMenu : t.a11y.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="menu-button__lines" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="mobile-menu" ref={menuRef} hidden={!open}>
        <nav aria-label={t.a11y.mainNav}>
          <ul role="list" className="mobile-menu__links">
            <li><NavLink to={path('home')} end>{t.nav.home}</NavLink></li>
            {links.map((l) => <li key={l.to}><NavLink to={l.to}>{l.label}</NavLink></li>)}
          </ul>
        </nav>
        <div className="mobile-menu__foot">
          <Link className="btn btn--paper" to={path('start')}><Sparkle />{t.nav.cta}</Link>
          <div className="mobile-menu__settings">
            <LanguageSwitch />
            <ThemeToggle withLabel />
          </div>
        </div>
        <Mix className="mobile-menu__mix" lid="peek" arm={open ? 'raise' : 'none'} look={{ x: -0.6, y: -0.6 }} />
      </div>
    </header>
  );
}
