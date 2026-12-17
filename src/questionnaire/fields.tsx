import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n/I18n';
import { useQuestionnaire, type FileGroup } from './state';
import { FILE_ACCEPT, LIMITS, screenFile } from '../../shared/enquiry.js';
import { Sparkle } from '../components/Icons';

/* ---------------------------------------------------------------------------
   Form primitives for the questionnaire. Everything is a native input inside a
   labelled field or fieldset, so it works with keyboards, screen readers and
   browser autofill. Errors are linked with aria-describedby.
   --------------------------------------------------------------------------- */

export const ErrorsCtx = createContext<Record<string, string>>({});

type Validation = ReturnType<typeof useI18n>['t']['start']['validation'];
export function useErrorText(name: string) {
  const errs = useContext(ErrorsCtx);
  const { t } = useI18n();
  const code = errs[name] as keyof Validation | undefined;
  return code && code !== 'heading' ? t.start.validation[code] : '';
}

export const fieldId = (name: string) => `q-${name}`;

function Describe({ name, hint, error }: { name: string; hint?: string; error?: string }) {
  return (
    <>
      {hint && <p className="q-hint" id={`${fieldId(name)}-hint`}>{hint}</p>}
      {error && <p className="q-error" id={`${fieldId(name)}-err`}><Sparkle className="q-error__mark" />{error}</p>}
    </>
  );
}
const describedBy = (name: string, hint?: string, error?: string) =>
  [hint && `${fieldId(name)}-hint`, error && `${fieldId(name)}-err`].filter(Boolean).join(' ') || undefined;

export function TextField({
  name, label, hint, value, onChange, type = 'text', placeholder, autoComplete, inputMode, maxLength = LIMITS.short, ltr, errorKey, required,
}: {
  name: string; label: string; hint?: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; autoComplete?: string; inputMode?: 'text' | 'email' | 'tel' | 'decimal';
  maxLength?: number; ltr?: boolean; errorKey?: string; required?: boolean;
}) {
  const error = useErrorText(errorKey ?? name);
  return (
    <div className={`q-field ${error ? 'has-error' : ''}`}>
      <label className="q-label" htmlFor={fieldId(name)}>{label}{required && <span className="q-req" aria-hidden="true"> *</span>}</label>
      <input
        id={fieldId(name)} name={name} type={type} value={value} placeholder={placeholder}
        autoComplete={autoComplete} inputMode={inputMode} maxLength={maxLength} dir={ltr ? 'ltr' : undefined}
        aria-invalid={error ? true : undefined} aria-describedby={describedBy(name, hint, error)} aria-required={required || undefined}
        onChange={(e) => onChange(e.target.value)} className="q-input"
      />
      <Describe name={name} hint={hint} error={error} />
    </div>
  );
}

export function TextArea({ name, label, hint, value, onChange, placeholder, maxLength = LIMITS.long, rows = 4 }: {
  name: string; label: string; hint?: string; value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; rows?: number;
}) {
  const error = useErrorText(name);
  const near = value.length > maxLength * 0.85;
  return (
    <div className={`q-field ${error ? 'has-error' : ''}`}>
      <label className="q-label" htmlFor={fieldId(name)}>{label}</label>
      <textarea
        id={fieldId(name)} name={name} value={value} placeholder={placeholder} rows={rows} maxLength={maxLength}
        aria-invalid={error ? true : undefined} aria-describedby={describedBy(name, hint, error)}
        onChange={(e) => onChange(e.target.value)} className="q-input q-textarea"
      />
      {near && <p className="q-count" aria-live="polite">{value.length} / {maxLength}</p>}
      <Describe name={name} hint={hint} error={error} />
    </div>
  );
}

export interface ChoiceOption { value: string; label: string; hint?: string; art?: ReactNode }

/** A group of radio buttons or checkboxes styled as tiles, rows or segments. */
export function Choices({
  name, legend, hint, type, options, value, onChange, variant = 'rows', columns, required, legendClass = 'q-label',
}: {
  name: string; legend: string; hint?: string; type: 'radio' | 'checkbox'; options: ChoiceOption[];
  value: string | string[]; onChange: (v: string) => void; variant?: 'tiles' | 'rows' | 'segments' | 'swatches';
  columns?: number; required?: boolean; legendClass?: string;
}) {
  const error = useErrorText(name);
  const selected = (v: string) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <fieldset
      className={`q-field q-choices q-choices--${variant} ${error ? 'has-error' : ''}`}
      aria-describedby={describedBy(name, hint, error)}
      aria-invalid={error ? true : undefined}
    >
      <legend className={legendClass}>{legend}{required && <span className="q-req" aria-hidden="true"> *</span>}</legend>
      <Describe name={name} hint={hint} error={error} />
      <div className="q-choices__grid" style={columns ? { ['--cols' as string]: columns } : undefined}>
        {options.map((o, i) => (
          <label key={o.value} className={`q-choice ${selected(o.value) ? 'is-on' : ''}`}>
            <input
              id={i === 0 ? fieldId(name) : undefined} type={type} name={fieldId(name)} value={o.value}
              checked={selected(o.value)} onChange={() => onChange(o.value)} className="q-choice__input"
              aria-required={type === 'radio' && required ? true : undefined}
            />
            {o.art && <span className="q-choice__art" aria-hidden="true">{o.art}</span>}
            <span className="q-choice__text">
              <span className="q-choice__label">{o.label}</span>
              {o.hint && <span className="q-choice__hint">{o.hint}</span>}
            </span>
            <span className="q-choice__mark" aria-hidden="true"><Sparkle className="q-choice__spark" /></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const MB = 1024 * 1024;

/** File picker with drag and drop. Files stay in memory and are sent with the enquiry. */
export function FileDrop({ group, label, hint }: { group: FileGroup; label: string; hint: string }) {
  const { t, fmt } = useI18n();
  const f = t.start.files;
  const { uploads, addUploads, removeUpload } = useQuestionnaire();
  const [messages, setMessages] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const mine = uploads.filter((u) => u.group === group);
  const id = fieldId(`files-${group}`);

  const accept = (list: FileList | null) => {
    if (!list) return;
    const msgs: string[] = [];
    const ok: File[] = [];
    let count = uploads.length;
    let total = uploads.reduce((s, u) => s + u.file.size, 0);
    for (const file of Array.from(list)) {
      const problem = screenFile(file);
      if (problem === 'badType') { msgs.push(fmt(f.badType, { name: file.name })); continue; }
      if (problem === 'tooBig') { msgs.push(fmt(f.tooBig, { name: file.name, size: LIMITS.maxFileMB })); continue; }
      if (count + 1 > LIMITS.maxFiles) { msgs.push(fmt(f.tooMany, { count: LIMITS.maxFiles })); break; }
      if (total + file.size > LIMITS.maxTotalMB * MB) { msgs.push(fmt(f.totalTooBig, { size: LIMITS.maxTotalMB })); break; }
      ok.push(file); count += 1; total += file.size;
    }
    if (ok.length) addUploads(ok, group);
    setMessages(msgs);
    if (input.current) input.current.value = '';
  };

  return (
    <div className="q-field">
      <p className="q-label" id={`${id}-label`}>{label}</p>
      <p className="q-hint">{hint}</p>
      <div
        className={`q-drop ${over ? 'is-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); accept(e.dataTransfer.files); }}
      >
        <input
          ref={input} id={id} type="file" multiple accept={FILE_ACCEPT} className="q-drop__input"
          aria-labelledby={`${id}-label ${id}-btn`} aria-describedby={`${id}-rules`}
          onChange={(e) => accept(e.target.files)}
        />
        <label htmlFor={id} className="btn btn--ghost btn--small" id={`${id}-btn`}>{f.choose}</label>
        <span className="q-drop__or">{f.drop}</span>
        <p className="q-drop__rules" id={`${id}-rules`}>
          {fmt(f.accepted, { size: LIMITS.maxFileMB, count: LIMITS.maxFiles })} {f.notSaved}
        </p>
      </div>
      <div aria-live="polite">
        {messages.map((m) => <p key={m} className="q-error"><Sparkle className="q-error__mark" />{m}</p>)}
      </div>
      {mine.length > 0 && (
        <ul className="q-files" role="list">
          {mine.map((u) => <FileItem key={u.id} file={u.file} onRemove={() => removeUpload(u.id)} label={fmt(f.remove, { name: u.file.name })} />)}
        </ul>
      )}
    </div>
  );
}

function FileItem({ file, onRemove, label }: { file: File; onRemove: () => void; label: string }) {
  const isImg = /^image\/(jpeg|png|webp)$/.test(file.type);
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!isImg) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file, isImg]);
  return (
    <li className="q-file">
      <span className="q-file__thumb" aria-hidden="true">{url ? <img src={url} alt="" /> : <span>{(file.name.split('.').pop() || '').toUpperCase()}</span>}</span>
      <span className="q-file__name">{file.name}</span>
      <span className="q-file__size">{(file.size / MB).toFixed(1)} MB</span>
      <button type="button" className="q-file__remove" onClick={onRemove} aria-label={label}>×</button>
    </li>
  );
}
