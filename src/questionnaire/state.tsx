import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { emptyAnswers, PERSONAL_FIELDS } from '../../shared/enquiry.js';

export interface Answers {
  businessType: string; businessTypeOther: string; businessName: string; location: string;
  scope: string; setting: string; width: string; height: string;
  moods: string[]; moodOther: string;
  directions: string[]; brandColours: string; colours: string[]; colourNotes: string; palettes: string[];
  storyDifferent: string; storyFeel: string; storySymbol: string; storyElse: string;
  timing: string; event: string;
  name: string; email: string; phone: string; contactMethod: string; notes: string;
  consent: boolean;
}
export type FileGroup = 'wall' | 'reference';
export interface Upload { id: string; file: File; group: FileGroup }

export const STEPS = ['business', 'wall', 'mood', 'direction', 'story', 'contact', 'review'] as const;
export type StepKey = (typeof STEPS)[number];

const KEY = 'muralize.questionnaire';

interface Saved { answers: Partial<Answers>; step: number; started: boolean; startedAt: number }

/* Non-personal answers persist in sessionStorage so a visitor can move between
   pages or switch language without losing them. Personal fields (name, email,
   phone, notes, consent) and files are kept in memory only. */
function load(): Saved | null {
  try { const raw = sessionStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function save(s: Saved) {
  const answers = { ...s.answers } as Record<string, unknown>;
  for (const f of PERSONAL_FIELDS) delete answers[f];
  try { sessionStorage.setItem(KEY, JSON.stringify({ ...s, answers })); } catch { /* storage unavailable */ }
}

interface QValue {
  answers: Answers;
  set: <K extends keyof Answers>(k: K, v: Answers[K]) => void;
  toggle: (k: 'moods' | 'directions' | 'palettes', v: string) => void;
  uploads: Upload[];
  addUploads: (files: File[], group: FileGroup) => void;
  removeUpload: (id: string) => void;
  step: number;
  setStep: (n: number) => void;
  started: boolean;
  start: () => void;
  startedAt: number;
  reset: () => void;
  /** Leave the questionnaire, keeping non-personal answers for later in this tab. */
  exit: () => void;
  lastPick: { key: string; at: number } | null;
}

const Ctx = createContext<QValue | null>(null);

export function QuestionnaireProvider({ children }: { children: ReactNode }) {
  const saved = useMemo(load, []);
  const [answers, setAnswers] = useState<Answers>(() => ({ ...(emptyAnswers() as Answers), ...(saved?.answers || {}) }));
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [step, setStep] = useState(saved?.step ?? 0);
  const [started, setStarted] = useState(saved?.started ?? false);
  const [startedAt, setStartedAt] = useState(saved?.startedAt ?? Date.now());
  const [lastPick, setLastPick] = useState<QValue['lastPick']>(null);

  useEffect(() => { save({ answers, step, started, startedAt }); }, [answers, step, started, startedAt]);

  const set = useCallback(<K extends keyof Answers>(k: K, v: Answers[K]) => {
    setAnswers((a) => ({ ...a, [k]: v }));
    if (typeof v === 'string' && v && !['name', 'email', 'phone', 'notes'].includes(k)) setLastPick({ key: `${k}:${v}`, at: Date.now() });
  }, []);
  const toggle = useCallback((k: 'moods' | 'directions' | 'palettes', v: string) => {
    setAnswers((a) => {
      const has = a[k].includes(v);
      return { ...a, [k]: has ? a[k].filter((x) => x !== v) : [...a[k], v] };
    });
    setLastPick({ key: `${k}:${v}`, at: Date.now() });
  }, []);
  const addUploads = useCallback((files: File[], group: FileGroup) => {
    setUploads((u) => [...u, ...files.map((file) => ({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, file, group }))]);
  }, []);
  const removeUpload = useCallback((id: string) => setUploads((u) => u.filter((x) => x.id !== id)), []);
  const start = useCallback(() => { setStarted(true); setStartedAt((t) => (started ? t : Date.now())); }, [started]);
  const reset = useCallback(() => {
    setAnswers(emptyAnswers() as Answers); setUploads([]); setStep(0); setStarted(false); setStartedAt(Date.now());
    try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
  }, []);

  const exit = useCallback(() => setStarted(false), []);
  const value = { answers, set, toggle, uploads, addUploads, removeUpload, step, setStep, started, start, startedAt, reset, exit, lastPick };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useQuestionnaire() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useQuestionnaire outside provider');
  return v;
}
