import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18n';
import { useQuestionnaire, STEPS, type Answers, type Upload } from './state';
import { Choices, FileDrop, TextArea, TextField, useErrorText, fieldId } from './fields';
import { LIMITS, OPTIONS } from '../../shared/enquiry.js';
import { MoodArt, StyleArt, type MoodKey, type StyleKey } from '../art/StyleArt';
import { WallScene } from '../art/WallScene';
import type { Dict } from '../i18n/en';

type S = Dict['start'];

/** Swatches shown for each palette option. Illustrative only. */
export const PALETTES: Record<string, string[]> = {
  earth: ['#B5653A', '#D9A66B', '#7A5236', '#E8D5B5'],
  cool: ['#2F4A63', '#5C7FA8', '#8FB0E0', '#A9C7C1'],
  bright: ['#E8B33C', '#D2453A', '#3D7DD8', '#3EA676'],
  soft: ['#F2D6CF', '#D7E3F2', '#E6EBD5', '#F4E7C8'],
  deep: ['#5E1F2B', '#1C2E4A', '#2F4A3A', '#8E2C3A'],
  natural: ['#EFEAE0', '#D8CFC0', '#A69C8A', '#6E6A5E'],
};

function StepHead({ title, hint }: { title: string; hint?: string }) {
  return (
    <header className="q-step__head">
      <h2 className="display display--m q-step__title" tabIndex={-1} data-step-title>{title}</h2>
      {hint && <p className="lede q-step__hint">{hint}</p>}
    </header>
  );
}

export function BusinessStep() {
  const { t } = useI18n();
  const b = t.start.business;
  const { answers: a, set } = useQuestionnaire();
  const sectorArt = (k: string) => (k === 'other' ? <span className="q-other-art" /> : <WallScene scene={k as 'hospitality'} />);
  return (
    <>
      <StepHead title={b.title} />
      <Choices
        name="businessType" legend={b.typeLabel} type="radio" variant="tiles" columns={5} required
        value={a.businessType} onChange={(v) => set('businessType', v)}
        options={OPTIONS.businessType.map((k) => ({ value: k, label: b.types[k as keyof S['business']['types']], art: sectorArt(k) }))}
      />
      {a.businessType === 'other' && (
        <TextField name="businessTypeOther" label={b.otherLabel} value={a.businessTypeOther} onChange={(v) => set('businessTypeOther', v)} required />
      )}
      <div className="q-row">
        <TextField name="businessName" label={b.nameLabel} placeholder={b.namePlaceholder} value={a.businessName} onChange={(v) => set('businessName', v)} autoComplete="organization" />
        <TextField name="location" label={b.locationLabel} hint={b.locationHint} placeholder={b.locationPlaceholder} value={a.location} onChange={(v) => set('location', v)} autoComplete="address-level2" />
      </div>
    </>
  );
}

export function WallStep() {
  const { t } = useI18n();
  const w = t.start.wall;
  const { answers: a, set } = useQuestionnaire();
  const widthErr = useErrorText('width');
  const heightErr = useErrorText('height');
  const err = widthErr || heightErr;
  return (
    <>
      <StepHead title={w.title} />
      <Choices
        name="scope" legend={w.scopeLabel} type="radio" variant="rows" value={a.scope} onChange={(v) => set('scope', v)}
        options={OPTIONS.scope.map((k) => ({ value: k, label: w.scopes[k as keyof S['wall']['scopes']] }))}
      />
      <Choices
        name="setting" legend={w.settingLabel} type="radio" variant="segments" value={a.setting} onChange={(v) => set('setting', v)}
        options={OPTIONS.setting.map((k) => ({ value: k, label: w.settings[k as keyof S['wall']['settings']] }))}
      />
      <fieldset className={`q-field q-size ${err ? 'has-error' : ''}`} aria-describedby={`${fieldId('size')}-hint${err ? ` ${fieldId('size')}-err` : ''}`}>
        <legend className="q-label">{w.sizeLabel}</legend>
        <p className="q-hint" id={`${fieldId('size')}-hint`}>{w.sizeHint}</p>
        <div className="q-size__row">
          {(['width', 'height'] as const).map((k, i) => (
            <label key={k} className="q-size__box">
              <span className="q-size__name">{w[k]}</span>
              <input
                id={fieldId(k)} className="q-input" inputMode="decimal" value={a[k]} maxLength={6} dir="ltr"
                aria-invalid={(i === 0 ? widthErr : heightErr) ? true : undefined}
                onChange={(e) => set(k, e.target.value.replace(/[^\d.,٠-٩]/g, '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))))}
              />
              <span className="q-size__unit">{w.metres}</span>
            </label>
          ))}
        </div>
        {err && <p className="q-error" id={`${fieldId('size')}-err`}>{err}</p>}
      </fieldset>
      <FileDrop group="wall" label={w.photosLabel} hint={w.photosHint} />
    </>
  );
}

export function MoodStep() {
  const { t } = useI18n();
  const m = t.start.mood;
  const { answers: a, set, toggle } = useQuestionnaire();
  return (
    <>
      <StepHead title={m.title} hint={m.hint} />
      <Choices
        name="moods" legend={m.title} legendClass="visually-hidden" type="checkbox" variant="tiles" columns={4}
        value={a.moods} onChange={(v) => toggle('moods', v)}
        options={OPTIONS.moods.map((k) => {
          const o = m.options[k as MoodKey];
          return { value: k, label: o.name, hint: o.hint, art: <MoodArt k={k as MoodKey} /> };
        })}
      />
      {a.moods.includes('different') && (
        <TextArea name="moodOther" label={m.differentLabel} value={a.moodOther} onChange={(v) => set('moodOther', v)} maxLength={LIMITS.medium} rows={3} />
      )}
    </>
  );
}

export function DirectionStep() {
  const { t, fmt } = useI18n();
  const d = t.start.direction;
  const { answers: a, set, toggle } = useQuestionnaire();
  const colours = a.colours;
  const setColour = (i: number, v: string) => set('colours', colours.map((c, j) => (j === i ? v : c)));
  return (
    <>
      <StepHead title={d.title} hint={d.hint} />
      <Choices
        name="directions" legend={d.title} legendClass="visually-hidden" type="checkbox" variant="tiles" columns={4}
        value={a.directions} onChange={(v) => toggle('directions', v)}
        options={OPTIONS.directions.map((k) => {
          const o = d.options[k as StyleKey];
          return { value: k, label: o.name, hint: o.hint, art: <StyleArt k={k as StyleKey} /> };
        })}
      />

      <h3 className="serif serif--m q-sub">{d.coloursTitle}</h3>
      <Choices
        name="brandColours" legend={d.brandColoursLabel} type="radio" variant="segments"
        value={a.brandColours} onChange={(v) => set('brandColours', v)}
        options={OPTIONS.brandColours.map((k) => ({ value: k, label: d.brandColours[k as keyof S['direction']['brandColours']] }))}
      />
      {a.brandColours === 'yes' && (
        <div className="q-field">
          <p className="q-label">{d.pickLabel}</p>
          <p className="q-hint">{d.pickHint}</p>
          <div className="q-colours">
            {colours.map((c, i) => (
              <div key={i} className="q-colour">
                <input type="color" value={c} onChange={(e) => setColour(i, e.target.value)} aria-label={fmt(d.colourName, { n: i + 1 })} />
                <span className="q-colour__hex" dir="ltr">{c.toUpperCase()}</span>
                <button type="button" className="q-file__remove" onClick={() => set('colours', colours.filter((_, j) => j !== i))} aria-label={fmt(d.removeColour, { n: i + 1 })}>×</button>
              </div>
            ))}
            {colours.length < LIMITS.colours && (
              <button type="button" className="btn btn--ghost btn--small" onClick={() => set('colours', [...colours, '#8FB0E0'])}>+ {d.addColour}</button>
            )}
          </div>
          <TextField name="colourNotes" label={d.colourNotes} placeholder={d.colourNotesPlaceholder} value={a.colourNotes} onChange={(v) => set('colourNotes', v)} maxLength={LIMITS.medium} />
        </div>
      )}
      <Choices
        name="palettes" legend={d.paletteLabel} type="checkbox" variant="swatches" columns={3}
        value={a.palettes} onChange={(v) => toggle('palettes', v)}
        options={OPTIONS.palettes.map((k) => ({
          value: k, label: d.palettes[k as keyof S['direction']['palettes']],
          art: <span className="q-swatch">{PALETTES[k].map((c) => <span key={c} style={{ background: c }} />)}</span>,
        }))}
      />
      <FileDrop group="reference" label={d.filesLabel} hint={d.filesHint} />
    </>
  );
}

export function StoryStep() {
  const { t } = useI18n();
  const s = t.start.story;
  const { answers: a, set } = useQuestionnaire();
  const qs = [['storyDifferent', s.different], ['storyFeel', s.feel], ['storySymbol', s.symbol], ['storyElse', s.else]] as const;
  return (
    <>
      <StepHead title={s.title} hint={s.hint} />
      {qs.map(([k, label], i) => (
        <TextArea key={k} name={k} label={`${String(i + 1).padStart(2, '0')}  ${label}`} value={a[k]} onChange={(v) => set(k, v)} rows={3} />
      ))}
    </>
  );
}

export function ContactStep() {
  const { t } = useI18n();
  const c = t.start.contact;
  const { answers: a, set } = useQuestionnaire();
  const contactErr = useErrorText('contact');
  return (
    <>
      <StepHead title={c.title} />
      <Choices
        name="timing" legend={c.timingLabel} type="radio" variant="rows" value={a.timing} onChange={(v) => set('timing', v)}
        options={OPTIONS.timing.map((k) => ({ value: k, label: c.timings[k as keyof S['contact']['timings']] }))}
      />
      <TextField name="event" label={c.eventLabel} placeholder={c.eventPlaceholder} value={a.event} onChange={(v) => set('event', v)} />
      <div className="q-divider" />
      <TextField name="name" label={c.nameLabel} value={a.name} onChange={(v) => set('name', v)} autoComplete="name" required />
      <p className={`q-hint q-contact-hint ${contactErr ? 'is-error' : ''}`} id={`${fieldId('contact')}-err`}>{contactErr || c.contactHint}</p>
      <div className="q-row">
        <TextField name="email" label={c.emailLabel} type="email" inputMode="email" value={a.email} onChange={(v) => set('email', v)} autoComplete="email" ltr maxLength={254} />
        <TextField name="phone" label={c.phoneLabel} type="tel" inputMode="tel" value={a.phone} onChange={(v) => set('phone', v)} autoComplete="tel" ltr maxLength={32} />
      </div>
      <Choices
        name="contactMethod" legend={c.methodLabel} type="radio" variant="segments" value={a.contactMethod} onChange={(v) => set('contactMethod', v)}
        options={OPTIONS.contactMethod.map((k) => ({ value: k, label: c.methods[k as keyof S['contact']['methods']] }))}
      />
      <TextArea name="notes" label={c.notesLabel} value={a.notes} onChange={(v) => set('notes', v)} rows={3} />
    </>
  );
}

/* ---------- Review ---------- */

export interface ReviewSection { step: number; title: string; rows: [string, string][] }

/** Human-readable summary of the answers, used on the review step and for "copy my answers". */
export function describeAnswers(a: Answers, uploads: Upload[], t: Dict, fmt: (s: string, v: Record<string, string | number>) => string): ReviewSection[] {
  const s = t.start;
  const one = <T extends Record<string, unknown>>(dict: T, k: string) => (k ? String((dict as Record<string, unknown>)[k] ?? '') : '');
  const many = (keys: string[], get: (k: string) => string) => keys.map(get).join(', ');
  const count = (g: string) => { const n = uploads.filter((u) => u.group === g).length; return n ? fmt(s.review.files, { n }) : ''; };
  const size = a.width || a.height ? `${a.width || '–'} × ${a.height || '–'} ${s.wall.metres}` : '';
  return [
    { step: 0, title: s.steps.business, rows: [
      [s.business.typeLabel, a.businessType === 'other' ? `${s.business.types.other}: ${a.businessTypeOther}` : one(s.business.types, a.businessType)],
      [s.business.nameLabel, a.businessName], [s.business.locationLabel, a.location],
    ] },
    { step: 1, title: s.steps.wall, rows: [
      [s.wall.scopeLabel, one(s.wall.scopes, a.scope)], [s.wall.settingLabel, one(s.wall.settings, a.setting)],
      [s.wall.sizeLabel, size], [s.wall.photosLabel, count('wall')],
    ] },
    { step: 2, title: s.steps.mood, rows: [
      [s.mood.title, many(a.moods, (k) => s.mood.options[k as MoodKey]?.name ?? '')],
      ...(a.moods.includes('different') ? [[s.mood.differentLabel, a.moodOther] as [string, string]] : []),
    ] },
    { step: 3, title: s.steps.direction, rows: [
      [s.direction.title, many(a.directions, (k) => s.direction.options[k as StyleKey]?.name ?? '')],
      [s.direction.brandColoursLabel, one(s.direction.brandColours, a.brandColours)],
      ...(a.brandColours === 'yes' ? [[s.direction.pickLabel, a.colours.map((c) => c.toUpperCase()).join('  ')], [s.direction.colourNotes, a.colourNotes]] as [string, string][] : []),
      [s.direction.paletteLabel, many(a.palettes, (k) => one(s.direction.palettes, k))],
      [s.direction.filesLabel, count('reference')],
    ] },
    { step: 4, title: s.steps.story, rows: [
      [s.story.different, a.storyDifferent], [s.story.feel, a.storyFeel], [s.story.symbol, a.storySymbol], [s.story.else, a.storyElse],
    ] },
    { step: 5, title: s.steps.contact, rows: [
      [s.contact.timingLabel, one(s.contact.timings, a.timing)], [s.contact.eventLabel, a.event],
      [s.contact.nameLabel, a.name], [s.contact.emailLabel, a.email], [s.contact.phoneLabel, a.phone],
      [s.contact.methodLabel, one(s.contact.methods, a.contactMethod)], [s.contact.notesLabel, a.notes],
    ] },
  ];
}

export function ReviewStep({ onEdit, honeypot }: { onEdit: (step: number) => void; honeypot: RefObject<HTMLInputElement> }) {
  const { t, fmt, path } = useI18n();
  const r = t.start.review;
  const { answers: a, uploads, set } = useQuestionnaire();
  const consentErr = useErrorText('consent');
  const sections = describeAnswers(a, uploads, t, fmt);
  return (
    <>
      <StepHead title={r.title} />
      <div className="q-review">
        {sections.map((sec) => (
          <section key={sec.step} className="q-review__sec" aria-labelledby={`rv-${sec.step}`}>
            <header className="q-review__head">
              <h3 className="label" id={`rv-${sec.step}`}><span className="num">{String(sec.step + 1).padStart(2, '0')}</span> {sec.title}</h3>
              <button type="button" className="q-edit" onClick={() => onEdit(sec.step)}>
                {t.common.edit}<span className="visually-hidden">: {sec.title}</span>
              </button>
            </header>
            <dl>
              {sec.rows.map(([k, v]) => (
                <div key={k} className="q-review__row">
                  <dt>{k}</dt>
                  <dd className={v ? '' : 'is-empty'}>{v || r.empty}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <p className="serif serif--m q-closing">{r.closing}</p>

      {/* Spam trap: invisible to people, tempting to bots. */}
      <div className="q-trap" aria-hidden="true">
        <label>Website<input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>

      <div className={`q-field q-consent ${consentErr ? 'has-error' : ''}`}>
        <label className="q-check">
          <input
            id={fieldId('consent')} type="checkbox" checked={a.consent} onChange={(e) => set('consent', e.target.checked)}
            aria-invalid={consentErr ? true : undefined} aria-describedby={consentErr ? `${fieldId('consent')}-err` : undefined}
          />
          <span className="q-check__box" aria-hidden="true" />
          <span>{r.consent} <Link to={path('privacy')} target="_blank" rel="noopener">{r.privacyLink}</Link></span>
        </label>
        {consentErr && <p className="q-error" id={`${fieldId('consent')}-err`}>{consentErr}</p>}
        <p className="q-hint">{t.start.privacyShort}</p>
      </div>
    </>
  );
}

export const STEP_COMPONENTS = [BusinessStep, WallStep, MoodStep, DirectionStep, StoryStep, ContactStep] as const;
export { STEPS };

/** Which step holds a field, so a server-side error can send the visitor back to it. */
export const FIELD_STEP: Record<string, number> = {
  businessType: 0, businessTypeOther: 0, businessName: 0, location: 0,
  width: 1, height: 1, moodOther: 2, colourNotes: 3,
  storyDifferent: 4, storyFeel: 4, storySymbol: 4, storyElse: 4,
  event: 5, name: 5, email: 5, phone: 5, contact: 5, contactMethod: 5, notes: 5,
  consent: 6,
};
