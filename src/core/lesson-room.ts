/**
 * Teach together (round 4, D-067): an adult's device and a child's device (or several siblings'
 * devices) share one lesson. It lives in the same Durable Object rooms as the live classroom
 * (kind 'lesson'), named by the same 6-character join code.
 *
 * Who sees what:
 *  - The adult (host key, from a signed-in session) publishes a *child view* of the current step:
 *    title, picture, the step text, a question and its options, an optional game. The answer key,
 *    adult notes and safety notes never leave the adult's device, so a child's device cannot show
 *    them even by accident.
 *  - A child's device joins with the code (no account, no email, a random device id), waits until
 *    the adult pairs it with a child, then follows the adult's step and sends taps and answers.
 *  - The adult sees each paired device's answers live, sends hints and praise, and records progress
 *    to the child's record on the adult's own device (normal sync).
 * Pure functions, shared by the Durable Object, the local test server and the unit tests.
 */
import { cleanText, VOTER_RE, type Room, type RoomResult } from './classroom-room';

// Round 47 (D-269): text 600 to 1500 and option 120 to 320: the longest steps and options were cut on the child's device, 7 in English and more in Hindi and Gujarati (tests/round47.test.ts).
export const LESSON_LIMITS = { history: 60, devices: 12, classDevices: 30, title: 120, text: 1500, option: 320, options: 6, hint: 300, praise: 120, label: 40, praises: 10 };
const THEME_RE = /^[a-z-]{3,20}$/;
const GAME_RE = /^[a-z-]{3,30}$/;

/** The languages a lesson text can be in (D-276). */
export const LESSON_TEXT_LANGS = ['en', 'hi', 'gu'] as const;
export type LessonTextLang = (typeof LESSON_TEXT_LANGS)[number];

export interface LessonView {
  title: string;
  emoji: string;
  step: number;
  steps: number;
  text: string;
  question?: { q: number; text: string; options: string[] };
  game?: { id: string; params: Record<string, string | number | boolean> };
  /** Round 48 (D-276): the language of the text, so that the device reads it aloud with the right voice. Missing from an older app. */
  lang?: LessonTextLang;
  paused: boolean;
  done: boolean;
  /** Round 5 (D-077): a step timer the adult chose to show on the devices (end time, ms). */
  timer?: { endsAt: number };
}
export interface LessonDevice {
  id: string;
  joinedAt: number;
  paired: boolean;
  label?: string;
  avatar?: string;
  theme?: string;
  /** An opaque reference the adult's device uses to find the child (never shown to other devices). */
  childRef?: string;
  help?: boolean;
  doneStep?: number;
}
export interface LessonAnswer {
  device: string;
  step: number;
  q: number;
  option: number;
  at: number;
}
export interface LessonState {
  version: number;
  /** Round 5 (D-077): 'class' = a teacher with up to 30 anonymous devices, no pairing to family children. */
  mode?: 'family' | 'class';
  view?: LessonView;
  devices: LessonDevice[];
  answers: LessonAnswer[];
  hint?: { text: string; at: number };
  praise: { device?: string; text: string; at: number }[];
  /** Round 6: answer counts of earlier questions in a class lesson, for the class summary (no device ids). */
  history?: QuestionTally[];
}
/** Round 6: how many devices chose each option of one question (class summary, no names or device ids). */
export interface QuestionTally {
  step: number;
  q: number;
  title: string;
  question: string;
  options: string[];
  counts: number[];
}

const fail = (status: number, error: string) => ({ ok: false as const, status, error });
const ok = (room: Room): RoomResult => ({ ok: true, room });

export function newLesson(): LessonState {
  return { version: 0, devices: [], answers: [], praise: [] };
}

function withLesson(room: Room, fn: (l: LessonState) => LessonState | { status: number; error: string }): RoomResult {
  if (room.kind !== 'lesson' || !room.lesson) return fail(409, 'not_a_lesson');
  const out = fn(room.lesson);
  if ('error' in out) return fail(out.status, out.error);
  return ok({ ...room, lesson: { ...out, version: room.lesson.version + 1 } });
}

/** A child's device asks to join. It waits, unpaired, until the adult pairs it. */
export function joinLesson(room: Room, device: unknown, now: number): RoomResult {
  const id = String(device ?? '');
  if (!VOTER_RE.test(id)) return fail(400, 'invalid_voter');
  return withLesson(room, (l) => {
    if (l.devices.some((d) => d.id === id)) return l;
    const cls = l.mode === 'class';
    if (l.devices.length >= (cls ? LESSON_LIMITS.classDevices : LESSON_LIMITS.devices)) return { status: 429, error: 'room_full' };
    // Class mode: every device is paired at once, anonymously, by its join number.
    const n = (l.devices.reduce((m, d) => Math.max(m, Number(d.label?.slice(1)) || 0), 0) || 0) + 1;
    return { ...l, devices: [...l.devices, cls ? { id, joinedAt: now, paired: true, label: `#${n}` } : { id, joinedAt: now, paired: false }] };
  });
}

/** The adult turns a lesson into a class lesson (D-077): devices already there are paired anonymously. */
export function setLessonMode(room: Room, mode: unknown): RoomResult {
  if (mode !== 'class' && mode !== 'family') return fail(400, 'invalid_mode');
  return withLesson(room, (l) => {
    if (mode === 'family') return l.mode === 'class' ? { status: 409, error: 'class_mode' } : l;
    if (l.devices.some((d) => d.childRef)) return { status: 409, error: 'has_children' };
    return { ...l, mode: 'class', devices: l.devices.slice(0, LESSON_LIMITS.classDevices).map((d, i) => ({ ...d, paired: true, label: `#${i + 1}`, avatar: undefined, theme: undefined })) };
  });
}

/** Live answer chart for the current question: how many devices chose each option. */
export function answerChart(l: LessonState): number[] | undefined {
  const q = l.view?.question;
  if (!q) return undefined;
  const counts = q.options.map(() => 0);
  for (const a of l.answers) if (a.step === l.view!.step && a.q === q.q && a.option < counts.length) counts[a.option]++;
  return counts;
}

/** The tally of the current question (undefined without a question). */
function currentTally(l: LessonState): QuestionTally | undefined {
  const v = l.view;
  const counts = answerChart(l);
  if (!v?.question || !counts) return undefined;
  return { step: v.step, q: v.question.q, title: v.title, question: v.question.text, options: v.question.options, counts };
}

/**
 * Round 6: the class summary at the end of a class lesson: one answer chart per question asked,
 * in the order asked (a question asked again replaces its earlier tally). Counts only, no names.
 */
export function classSummary(l: LessonState): QuestionTally[] {
  const out = [...(l.history ?? [])];
  const cur = currentTally(l);
  if (cur) {
    const i = out.findIndex((x) => x.step === cur.step && x.q === cur.q);
    if (i >= 0) out.splice(i, 1);
    out.push(cur);
  }
  return out;
}

export function pairDevice(room: Room, device: unknown, info: { label?: unknown; avatar?: unknown; theme?: unknown; childRef?: unknown }): RoomResult {
  return withLesson(room, (l) => {
    if (!l.devices.some((d) => d.id === device)) return { status: 404, error: 'no_device' };
    if (l.mode === 'class') return { status: 409, error: 'class_mode' };
    const label = cleanText(info.label, LESSON_LIMITS.label);
    const avatar = cleanText(info.avatar, 8);
    const theme = typeof info.theme === 'string' && THEME_RE.test(info.theme) ? info.theme : undefined;
    const childRef = typeof info.childRef === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(info.childRef) ? info.childRef : undefined;
    return { ...l, devices: l.devices.map((d) => (d.id === device ? { ...d, paired: true, label: label || undefined, avatar: avatar || undefined, theme, childRef } : d)) };
  });
}

export function unpairDevice(room: Room, device: unknown): RoomResult {
  return withLesson(room, (l) => {
    if (!l.devices.some((d) => d.id === device)) return { status: 404, error: 'no_device' };
    return { ...l, devices: l.devices.filter((d) => d.id !== device), answers: l.answers.filter((a) => a.device !== device) };
  });
}

function cleanParams(p: unknown): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!p || typeof p !== 'object') return out;
  for (const [k, v] of Object.entries(p).slice(0, 8)) {
    if (!/^[a-zA-Z]{1,20}$/.test(k)) continue;
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'boolean') out[k] = v;
    else if (typeof v === 'string') out[k] = cleanText(v, 40);
  }
  return out;
}

/** The adult publishes the child view of the current step. Only these fields can ever reach a child's device. */
export function sanitizeView(v: any): LessonView | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const title = cleanText(v.title, LESSON_LIMITS.title);
  const text = cleanText(v.text, LESSON_LIMITS.text);
  const steps = Number.isInteger(v.steps) ? Math.max(1, Math.min(50, v.steps)) : 1;
  const step = Number.isInteger(v.step) ? Math.max(0, Math.min(steps, v.step)) : 0;
  if (!title) return undefined;
  const view: LessonView = { title, emoji: cleanText(v.emoji, 8) || '📘', step, steps, text, paused: v.paused === true, done: v.done === true };
  if (v.question && typeof v.question === 'object') {
    const options = Array.isArray(v.question.options) ? v.question.options.slice(0, LESSON_LIMITS.options).map((o: unknown) => cleanText(o, LESSON_LIMITS.option)).filter(Boolean) : [];
    const qt = cleanText(v.question.text, LESSON_LIMITS.text);
    if (qt && options.length >= 2) view.question = { q: Number.isInteger(v.question.q) ? Math.max(0, Math.min(20, v.question.q)) : 0, text: qt, options };
  }
  if (v.game && typeof v.game === 'object' && typeof v.game.id === 'string' && GAME_RE.test(v.game.id)) view.game = { id: v.game.id, params: cleanParams(v.game.params) };
  if (LESSON_TEXT_LANGS.includes(v.lang)) view.lang = v.lang;
  if (v.timer && typeof v.timer === 'object' && Number.isFinite(v.timer.endsAt) && v.timer.endsAt > 0 && v.timer.endsAt < 1e13) view.timer = { endsAt: Math.round(v.timer.endsAt) };
  return view;
}

export function setView(room: Room, view: unknown): RoomResult {
  const v = sanitizeView(view);
  if (!v) return fail(400, 'invalid_view');
  return withLesson(room, (l) => {
    const stepChanged = !l.view || l.view.step !== v.step || l.view.title !== v.title;
    const questionChanged = stepChanged || l.view?.question?.q !== v.question?.q || l.view?.question?.text !== v.question?.text;
    // Class lessons keep the chart of a question that is left, for the class summary (round 6).
    const old = l.mode === 'class' && questionChanged ? currentTally(l) : undefined;
    const history = old && old.counts.some((n) => n > 0) ? [...(l.history ?? []).filter((x) => !(x.step === old.step && x.q === old.q)), old].slice(-LESSON_LIMITS.history) : l.history;
    return {
      ...l,
      history,
      view: v,
      // A new step starts clean: no old hint, help flags or answers for other steps.
      hint: stepChanged ? undefined : l.hint,
      devices: stepChanged ? l.devices.map((d) => ({ ...d, help: false })) : l.devices,
      answers: stepChanged ? [] : l.answers,
    };
  });
}

export function answer(room: Room, device: unknown, q: unknown, option: unknown, now: number): RoomResult {
  return withLesson(room, (l) => {
    const d = l.devices.find((x) => x.id === device);
    if (!d) return { status: 404, error: 'no_device' };
    if (!d.paired) return { status: 403, error: 'not_paired' };
    if (!l.view?.question || l.view.paused) return { status: 409, error: 'no_question' };
    if (q !== l.view.question.q) return { status: 409, error: 'question_changed' };
    if (!Number.isInteger(option) || (option as number) < 0 || (option as number) >= l.view.question.options.length) return { status: 400, error: 'invalid_option' };
    const step = l.view.step;
    const rest = l.answers.filter((a) => !(a.device === device && a.step === step && a.q === q));
    return { ...l, answers: [...rest, { device: d.id, step, q: q as number, option: option as number, at: now }] };
  });
}

/** A tap from a child: I need help, or I finished this step. */
export function signal(room: Room, device: unknown, kind: unknown): RoomResult {
  return withLesson(room, (l) => {
    const d = l.devices.find((x) => x.id === device);
    if (!d) return { status: 404, error: 'no_device' };
    if (!d.paired) return { status: 403, error: 'not_paired' };
    if (kind === 'help') return { ...l, devices: l.devices.map((x) => (x.id === d.id ? { ...x, help: true } : x)) };
    if (kind === 'done') return { ...l, devices: l.devices.map((x) => (x.id === d.id ? { ...x, help: false, doneStep: l.view?.step ?? 0 } : x)) };
    return { status: 400, error: 'invalid_signal' };
  });
}

export function sendHint(room: Room, text: unknown, now: number): RoomResult {
  const t = cleanText(text, LESSON_LIMITS.hint);
  if (!t) return fail(400, 'invalid_hint');
  return withLesson(room, (l) => ({ ...l, hint: { text: t, at: now } }));
}

export function sendPraise(room: Room, device: unknown, text: unknown, now: number): RoomResult {
  const t = cleanText(text, LESSON_LIMITS.praise);
  if (!t) return fail(400, 'invalid_praise');
  return withLesson(room, (l) => {
    if (device !== undefined && device !== null && !l.devices.some((d) => d.id === device)) return { status: 404, error: 'no_device' };
    const p = { ...(typeof device === 'string' ? { device } : {}), text: t, at: now };
    return { ...l, praise: [...l.praise, p].slice(-LESSON_LIMITS.praises) };
  });
}

/** What a child's device sees: only its own pairing, the child view, the hint and praise for it. */
export function lessonDeviceView(room: Room, device?: string) {
  const l = room.lesson ?? newLesson();
  const d = l.devices.find((x) => x.id === device);
  const base = { kind: 'lesson' as const, code: room.code, expiresAt: room.expiresAt, version: l.version, joined: !!d, paired: !!d?.paired };
  if (!d?.paired) return base;
  const praise = [...l.praise].reverse().find((p) => !p.device || p.device === d.id);
  return {
    ...base,
    label: d.label,
    avatar: d.avatar,
    theme: d.theme,
    view: l.view,
    hint: l.hint?.text,
    praise: praise ? { text: praise.text, at: praise.at } : undefined,
    myAnswer: l.view?.question ? l.answers.find((a) => a.device === d.id && a.step === l.view!.step && a.q === l.view!.question!.q)?.option : undefined,
    help: !!d.help,
    doneStep: d.doneStep,
    ...(l.mode === 'class' ? { mode: 'class' as const } : {}),
  };
}

/** What the adult sees: every device, each paired child's answers for this step, help and done taps. */
export function lessonHostView(room: Room) {
  const l = room.lesson ?? newLesson();
  return {
    kind: 'lesson' as const,
    code: room.code,
    expiresAt: room.expiresAt,
    version: l.version,
    view: l.view,
    hint: l.hint?.text,
    mode: l.mode ?? 'family',
    chart: answerChart(l),
    ...(l.mode === 'class' ? { summary: classSummary(l) } : {}),
    devices: l.devices.map((d) => ({ id: d.id, paired: d.paired, label: d.label, avatar: d.avatar, childRef: d.childRef, help: !!d.help, doneStep: d.doneStep, joinedAt: d.joinedAt })),
    answers: l.answers.map((a) => ({ device: a.device, step: a.step, q: a.q, option: a.option, at: a.at })),
  };
}
