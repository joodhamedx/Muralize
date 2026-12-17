import seo from '../../shared/seo.json';

export type Lang = 'en' | 'ar';
export const LANGS: Lang[] = ['en', 'ar'];
export type RouteKey = keyof typeof seo.routes;

/** Build a localised path: path('ar', 'process') -> /ar/process */
export function routePath(lang: Lang, key: RouteKey, sub?: string): string {
  const base = seo.routes[key].path;
  const parts = [lang, base, sub].filter(Boolean);
  return '/' + parts.join('/') + (base || sub ? '' : '/');
}

/** Swap the language prefix of the current location, keeping the rest. */
export function swapLang(pathname: string, to: Lang): string {
  const m = pathname.match(/^\/(en|ar)(\/.*)?$/);
  return '/' + to + (m ? m[2] || '/' : '/');
}
