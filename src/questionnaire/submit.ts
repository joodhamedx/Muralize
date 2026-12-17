import { site } from '../config/site';
import type { Answers, Upload } from './state';

export type Mode = 'checking' | 'live' | 'preview';

/** Asks the server whether enquiries can actually be delivered. Anything other
    than a clear "live" answer means preview mode: the form never pretends. */
export async function checkStatus(): Promise<Mode> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(site.statusEndpoint, { headers: { Accept: 'application/json' }, signal: ctrl.signal, credentials: 'same-origin' });
    if (!res.ok) return 'preview';
    const data = await res.json().catch(() => null);
    return data && data.enquiries === 'live' ? 'live' : 'preview';
  } catch {
    return 'preview';
  } finally {
    window.clearTimeout(timer);
  }
}

export type SubmitResult =
  | { kind: 'success'; ref: string }
  | { kind: 'invalid'; errors: Record<string, string> }
  | { kind: 'not_configured' }
  | { kind: 'rate' }
  | { kind: 'server' }
  | { kind: 'network' };

export async function submitEnquiry(answers: Answers, uploads: Upload[], meta: { lang: string; startedAt: number; trap: string }): Promise<SubmitResult> {
  const fd = new FormData();
  fd.append('answers', JSON.stringify(answers));
  fd.append('lang', meta.lang);
  fd.append('startedAt', String(meta.startedAt));
  fd.append('website', meta.trap);
  for (const u of uploads) fd.append(u.group === 'wall' ? 'wallPhotos' : 'references', u.file, u.file.name);

  let res: Response;
  try {
    res = await fetch(site.enquiryEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' }, credentials: 'same-origin' });
  } catch {
    return { kind: 'network' };
  }
  const data = await res.json().catch(() => ({} as Record<string, unknown>));
  if (res.ok && data.ok && typeof data.ref === 'string') return { kind: 'success', ref: data.ref };
  if (res.status === 400 && data.errors && typeof data.errors === 'object') return { kind: 'invalid', errors: data.errors as Record<string, string> };
  if (res.status === 503 && data.error === 'not_configured') return { kind: 'not_configured' };
  if (res.status === 429) return { kind: 'rate' };
  return { kind: 'server' };
}
