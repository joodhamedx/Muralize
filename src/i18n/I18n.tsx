import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { en, type Dict } from './en';
import { ar } from './ar';
import { routePath, type Lang, type RouteKey } from './routes';

const dicts: Record<Lang, Dict> = { en, ar };

interface I18nValue {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  t: Dict;
  /** Localised path for a route key */
  path: (key: RouteKey, sub?: string) => string;
  /** Replace {placeholders} in a string */
  fmt: (s: string, vars: Record<string, string | number>) => string;
  /** Pick the right language from a bilingual field */
  pick: <T>(v: { en: T; ar: T } | undefined) => T | undefined;
}

const Ctx = createContext<I18nValue | null>(null);

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo<I18nValue>(() => ({
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    t: dicts[lang],
    path: (key, sub) => routePath(lang, key, sub),
    fmt: (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? '')),
    pick: (v) => (v ? v[lang] : undefined),
  }), [lang]);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('muralize.lang', lang); } catch { /* private mode */ }
  }, [lang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useI18n outside I18nProvider');
  return v;
}
