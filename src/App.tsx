import { lazy, Suspense, useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { I18nProvider, useI18n } from './i18n/I18n';
import { type Lang } from './i18n/routes';
import { ThemeProvider } from './theme/Theme';
import { QuestionnaireProvider } from './questionnaire/state';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Home } from './pages/Home';

const Portfolio = lazy(() => import('./pages/Portfolio'));
const Project = lazy(() => import('./pages/Project'));
const Sectors = lazy(() => import('./pages/Sectors'));
const Process = lazy(() => import('./pages/Process'));
const About = lazy(() => import('./pages/About'));
const Start = lazy(() => import('./pages/Start'));
const Privacy = lazy(() => import('./pages/Privacy'));
const NotFound = lazy(() => import('./pages/NotFound'));

function preferredLang(): Lang {
  try { const s = localStorage.getItem('muralize.lang'); if (s === 'en' || s === 'ar') return s; } catch { /* ignore */ }
  return /^ar\b/i.test(navigator.language || '') ? 'ar' : 'en';
}

/** Scroll to top (or to #hash) and move focus to <main> on page change,
    but keep the scroll position when only the language changes. */
function RouteEffects() {
  const loc = useLocation();
  const first = useRef(true);
  const lastPath = useRef(loc.pathname);
  useEffect(() => {
    const prev = lastPath.current.replace(/^\/(en|ar)/, '');
    const now = loc.pathname.replace(/^\/(en|ar)/, '');
    lastPath.current = loc.pathname;
    if (first.current) { first.current = false; if (!loc.hash) return; }
    if (prev === now && !loc.hash) return; // language switch: stay where you are
    if (loc.hash) {
      const id = decodeURIComponent(loc.hash.slice(1));
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
      return;
    }
    window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [loc.pathname, loc.hash]);
  return null;
}

function Shell() {
  const { t } = useI18n();
  const loc = useLocation();
  const pageKey = loc.pathname.replace(/^\/(en|ar)/, '') || '/';
  return (
    <>
      <a className="skip-link" href="#main">{t.a11y.skip}</a>
      <Header />
      <main id="main" tabIndex={-1} key={pageKey} className="page-enter">
        <Suspense fallback={<div style={{ minHeight: '80vh' }} />}>
          <Routes>
            <Route index element={<Home />} />
            <Route path="work" element={<Portfolio />} />
            <Route path="work/:slug" element={<Project />} />
            <Route path="who-we-create-for" element={<Sectors />} />
            <Route path="process" element={<Process />} />
            <Route path="about" element={<About />} />
            <Route path="start-a-project" element={<Start />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <RouteEffects />
    </>
  );
}

function LangRoot() {
  const { lang } = useParams();
  if (lang !== 'en' && lang !== 'ar') return <Navigate to={`/${preferredLang()}/`} replace />;
  return (
    <I18nProvider lang={lang}>
      <Shell />
    </I18nProvider>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <QuestionnaireProvider>
        <Routes>
          <Route path="/:lang/*" element={<LangRoot />} />
          <Route path="*" element={<Navigate to={`/${preferredLang()}/`} replace />} />
        </Routes>
      </QuestionnaireProvider>
    </ThemeProvider>
  );
}
