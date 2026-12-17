import { useEffect } from 'react';
import seo from '../../shared/seo.json';
import { useI18n } from '../i18n/I18n';
import { site } from '../config/site';
import { swapLang } from '../i18n/routes';

type SeoKey = 'home' | 'work' | 'sectors' | 'process' | 'about' | 'start' | 'privacy' | 'notFound' | 'project';

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.content = content;
}
function setLink(rel: string, href: string, hreflang?: string) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(sel);
  if (!el) { el = document.createElement('link'); el.rel = rel; if (hreflang) el.hreflang = hreflang; document.head.appendChild(el); }
  el.href = href;
}

/** Keeps title, description, canonical, hreflang and Open Graph tags in step with the page. */
export function useSeo(key: SeoKey, vars: Record<string, string> = {}, opts: { noindex?: boolean } = {}) {
  const { lang } = useI18n();
  const varsKey = JSON.stringify(vars);
  useEffect(() => {
    const entry = seo[lang][key];
    const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
    const title = fill(entry.title);
    const description = fill(entry.description);
    document.title = title;
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:locale"]', 'property', 'og:locale', lang === 'ar' ? 'ar_JO' : 'en_GB');
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', seo[lang].siteName);
    setMeta('meta[name="robots"]', 'name', 'robots', opts.noindex ? 'noindex, nofollow' : 'index, follow');
    const origin = site.url || window.location.origin;
    const raw = window.location.pathname;
    const here = /^\/(en|ar)\/$/.test(raw) ? raw : raw.replace(/\/+$/, ''); // one canonical form per page
    setLink('canonical', origin + here);
    setLink('alternate', origin + swapLang(here, 'en'), 'en');
    setLink('alternate', origin + swapLang(here, 'ar'), 'ar');
    setLink('alternate', origin + swapLang(here, 'en'), 'x-default');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, key, varsKey, opts.noindex]);
}
