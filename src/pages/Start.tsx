import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18n';
import { useSeo } from '../hooks/useSeo';
import { useQuestionnaire, STEPS } from '../questionnaire/state';
import { ErrorsCtx, fieldId } from '../questionnaire/fields';
import { ReviewStep, STEP_COMPONENTS, FIELD_STEP, describeAnswers } from '../questionnaire/steps';
import { checkStatus, submitEnquiry, type Mode } from '../questionnaire/submit';
import { validateEnquiry, OPTIONS } from '../../shared/enquiry.js';
import { Mix, type MixArm } from '../components/Mix/Mix';
import { Arrow, Sparkle } from '../components/Icons';
import { ContactOptions } from '../components/ContactOptions';
import { hasDirectContact } from '../config/site';
import '../questionnaire/questionnaire.css';

/* Option groups whose choices Mix reacts to (never free-text typing). */
const REACT_TO = ['businessType', 'scope', 'setting', 'moods', 'directions', 'brandColours', 'palettes', 'timing', 'contactMethod'];
const STAGE: Record<number, 'business' | 'wall' | 'contact' | undefined> = { 0: 'business', 1: 'wall', 5: 'contact' };

type Outcome = null | { kind: 'success'; ref: string } | { kind: 'error'; message: string };

export default function Start() {
  const { t } = useI18n();
  useSeo('start');
  const q = useQuestionnaire();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>('checking');
  const [outcome, setOutcome] = useState<Outcome>(null);

  useEffect(() => { let live = true; checkStatus().then((m) => live && setMode(m)); return () => { live = false; }; }, []);

  // ?type=hospitality etc. preselects the business type, without overriding a choice already made.
  const preset = params.get('type');
  useEffect(() => {
    if (preset && OPTIONS.businessType.includes(preset) && !q.answers.businessType) q.set('businessType', preset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  if (outcome?.kind === 'success') return <Success reference={outcome.ref} onAgain={() => setOutcome(null)} />;
  return (
    <div className="q-page">
      {!q.started
        ? <Intro />
        : <Questionnaire mode={mode} outcome={outcome} setOutcome={setOutcome} setMode={setMode} />}
      <p className="visually-hidden" aria-live="polite">{mode === 'checking' ? t.start.status.checking : ''}</p>
    </div>
  );
}

/* ---------------- Intro ---------------- */

function Intro() {
  const { t } = useI18n();
  const s = t.start;
  const q = useQuestionnaire();
  const hasProgress = q.step > 0 || Boolean(q.answers.businessName || q.answers.scope || q.answers.moods.length || q.answers.directions.length);
  const [magic, setMagic] = useState(0);
  const [confirming, setConfirming] = useState(false);
  return (
    <section className="q-intro">
      <div className="wrap q-intro__grid">
        <div className="q-intro__copy">
          <p className="running-head"><span className="label">{s.label}</span></p>
          <p className="serif serif--l q-intro__lead">{s.lead}</p>
          <h1 className="display display--xl q-intro__title">{t.nav.cta}.</h1>
          <p className="lede">{s.intro}</p>
          <ul className="q-intro__notes" role="list">
            {s.notes.map((n) => <li key={n}><Sparkle className="q-intro__spark" />{n}</li>)}
          </ul>
          <div className="cta-row">
            <button type="button" className="btn" onClick={q.start} onMouseEnter={() => setMagic((m) => m + 1)} onFocus={() => setMagic((m) => m + 1)}>
              <Sparkle /><span>{hasProgress ? s.resume : s.begin}</span>
            </button>
            {hasProgress && !confirming && (
              <button type="button" className="link-arrow q-linkbtn" onClick={() => setConfirming(true)}>{s.restart}</button>
            )}
            {confirming && (
              <span className="q-confirm" role="group" aria-label={s.restartConfirm}>
                <span>{s.restartConfirm}</span>
                <button type="button" className="btn btn--small" onClick={() => { q.reset(); setConfirming(false); }}>{s.restart}</button>
                <button type="button" className="btn btn--ghost btn--small" onClick={() => setConfirming(false)}>{t.common.back}</button>
              </span>
            )}
          </div>
          <p className="q-intro__disclaimer">{s.disclaimer}</p>
        </div>
        <div className="q-intro__art" aria-hidden="true">
          <ol className="q-intro__steps" role="list">
            {STEPS.map((k, i) => <li key={k}><span className="num">{String(i + 1).padStart(2, '0')}</span>{s.steps[k]}</li>)}
          </ol>
          <div className="q-intro__mix"><Mix lid="open" arm="raise" magic={magic} look={{ x: -0.7, y: 0.2 }} /></div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Questionnaire ---------------- */

function Questionnaire({ mode, outcome, setOutcome, setMode }: {
  mode: Mode; outcome: Outcome; setOutcome: (o: Outcome) => void; setMode: (m: Mode) => void;
}) {
  const { t, fmt, lang } = useI18n();
  const s = t.start;
  const q = useQuestionnaire();
  const { step } = q;
  const key = STEPS[step];
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const firstRender = useRef(true);

  // Mix reacts to choices.
  const [magic, setMagic] = useState(0);
  const [arm, setArm] = useState<MixArm>('none');
  useEffect(() => {
    if (!q.lastPick || !REACT_TO.includes(q.lastPick.key.split(':')[0])) return;
    setMagic((m) => m + 1); setArm('wave');
    const id = window.setTimeout(() => setArm('none'), 1400);
    return () => window.clearTimeout(id);
  }, [q.lastPick]);

  // Move focus to the new step's heading so keyboard and screen-reader users land in the right place.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const top = (formRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 100;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
    formRef.current?.querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true });
  }, [step]);

  const showErrors = useCallback((errs: Record<string, string>) => {
    setErrors(errs);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }, []);

  const go = (n: number) => { setErrors({}); setOutcome(null); q.setStep(Math.max(0, Math.min(STEPS.length - 1, n))); };

  const next = () => {
    const stage = STAGE[step];
    if (stage) {
      const res = validateEnquiry({ ...q.answers }, { stage });
      if (!res.ok) return showErrors(res.errors);
    }
    go(step + 1);
  };

  const submit = async () => {
    if (mode !== 'live' || sending) return;
    const res = validateEnquiry({ ...q.answers }, { stage: 'all' });
    if (!res.ok) {
      const first = Math.min(...Object.keys(res.errors).map((k) => FIELD_STEP[k] ?? 6));
      if (first !== step) q.setStep(first);
      return showErrors(res.errors);
    }
    setSending(true); setOutcome(null);
    const r = await submitEnquiry(q.answers, q.uploads, { lang, startedAt: q.startedAt, trap: trap.current?.value ?? '' });
    setSending(false);
    if (r.kind === 'success') { q.reset(); setOutcome({ kind: 'success', ref: r.ref }); window.scrollTo({ top: 0 }); return; }
    if (r.kind === 'invalid') {
      const first = Math.min(...Object.keys(r.errors).map((k) => FIELD_STEP[k] ?? 6));
      if (first !== step) q.setStep(first);
      showErrors(r.errors);
      setOutcome({ kind: 'error', message: s.status.errorInvalid });
      return;
    }
    if (r.kind === 'not_configured') { setMode('preview'); return; }
    setOutcome({ kind: 'error', message: r.kind === 'rate' ? s.status.errorRate : r.kind === 'network' ? s.status.errorNetwork : s.status.errorServer });
  };

  const copy = async () => {
    const text = describeAnswers(q.answers, q.uploads, t, fmt)
      .map((sec) => [`${sec.title}`, ...sec.rows.filter(([, v]) => v).map(([k, v]) => `- ${k}: ${v}`)].join('\n'))
      .join('\n\n');
    try { await navigator.clipboard.writeText(`MURALIZE\n\n${text}`); setCopied(true); window.setTimeout(() => setCopied(false), 2500); } catch { /* clipboard unavailable */ }
  };

  const errorList = Object.entries(errors).filter(([, code]) => code in s.validation);
  const StepBody = step < 6 ? STEP_COMPONENTS[step] : null;
  const isLast = step === STEPS.length - 1;

  return (
    <div className="q-wrap wrap">
      {mode === 'preview' && (
        <p className="q-preview-flag" role="note"><strong>{s.status.previewTitle}.</strong> {s.status.previewBody}</p>
      )}
      <div className="q-layout">
        <aside className="q-aside" aria-label={s.progress}>
          <p className="q-aside__count label" aria-live="polite">{fmt(s.stepOf, { n: step + 1, total: STEPS.length })}</p>
          <div className="q-bar" aria-hidden="true"><span style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }} /></div>
          <ol className="q-steps" role="list">
            {STEPS.map((k, i) => (
              <li key={k} className={i === step ? 'is-current' : i < step ? 'is-done' : ''}>
                <button type="button" onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}>
                  <span className="num">{String(i + 1).padStart(2, '0')}</span>
                  <span>{s.steps[k]}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="q-guide">
            <div className="q-guide__mix" aria-hidden="true">
              <Mix lid={isLast ? 'open' : 'peek'} arm={isLast ? 'raise' : arm} magic={magic} look={{ x: 0.6, y: -0.3 }} />
            </div>
            <p className="q-guide__says" aria-live="polite">{s.mixSays[key]}</p>
          </div>
          <p className="q-aside__note">{s.savedNote}</p>
          <button type="button" className="q-linkbtn q-exit" onClick={q.exit}>{s.exit}</button>
        </aside>

        <div className="q-main" ref={formRef}>
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (isLast) submit(); else next(); }} aria-labelledby={`q-step-${key}`}>
            <span id={`q-step-${key}`} className="visually-hidden">{s.steps[key]}</span>
            {errorList.length > 0 && (
              <div className="q-summary" role="alert" tabIndex={-1} ref={summaryRef}>
                <p className="q-summary__title">{s.validation.heading}</p>
                <ul>
                  {errorList.map(([field, code]) => (
                    <li key={field}>
                      <a href={`#${fieldId(field === 'contact' ? 'email' : field)}`} onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(fieldId(field === 'contact' ? 'email' : field))?.focus();
                      }}>{s.validation[code as keyof typeof s.validation]}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <ErrorsCtx.Provider value={errors}>
              <div className="q-step" key={step}>
                {StepBody ? <StepBody /> : <ReviewStep onEdit={go} honeypot={trap} />}
              </div>
            </ErrorsCtx.Provider>

            {isLast && mode === 'preview' && (
              <div className="q-status q-status--preview" role="status">
                <p className="q-status__title">{s.status.previewTitle}</p>
                <p>{s.status.previewBody}</p>
                <div className="cta-row">
                  <button type="button" className="btn btn--ghost" onClick={copy}>{copied ? s.review.copied : s.review.copy}</button>
                </div>
                {hasDirectContact && <ContactOptions compact />}
              </div>
            )}
            {isLast && outcome?.kind === 'error' && (
              <div className="q-status q-status--error" role="alert">
                <p className="q-status__title">{s.status.errorTitle}</p>
                <p>{outcome.message}</p>
              </div>
            )}

            <div className="q-nav">
              {step > 0
                ? <button type="button" className="btn btn--ghost" onClick={() => go(step - 1)}><Arrow className="arrow arrow--back" /><span>{t.common.back}</span></button>
                : <span />}
              {!isLast && (
                <span className="q-nav__right">
                  {[2, 3, 4].includes(step) && <button type="button" className="q-linkbtn" onClick={() => go(step + 1)}>{t.common.skip}</button>}
                  <button type="submit" className="btn"><span>{t.common.continue}</span><Arrow /></button>
                </span>
              )}
              {isLast && (
                <button type="submit" className="btn" disabled={mode !== 'live' || sending} aria-disabled={mode !== 'live' || sending}>
                  <Sparkle /><span>{sending ? s.review.sending : outcome?.kind === 'error' ? s.status.retry : s.review.submit}</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Success ---------------- */

function Success({ reference, onAgain }: { reference: string; onAgain: () => void }) {
  const { t, path } = useI18n();
  const st = t.start.status;
  const [magic, setMagic] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); const id = window.setTimeout(() => setMagic(1), 300); return () => window.clearTimeout(id); }, []);
  return (
    <section className="q-done">
      <div className="wrap q-done__grid">
        <div className="q-done__mix" aria-hidden="true"><Mix lid="open" arm="raise" magic={magic} look={{ x: 0.5, y: -0.4 }} /></div>
        <div className="q-done__copy">
          <h1 className="display display--l" tabIndex={-1} ref={heading}>{st.successTitle}</h1>
          <p className="lede">{st.successBody}</p>
          <p className="q-done__ref"><span className="label">{st.successRef}</span> <strong dir="ltr">{reference}</strong></p>
          <div className="cta-row">
            <Link to={path('home')} className="btn"><span>{st.backHome}</span><Arrow /></Link>
            <button type="button" className="link-arrow q-linkbtn" onClick={onAgain}>{st.newEnquiry}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
