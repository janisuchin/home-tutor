/** Teach together, class mode and step timer (round 5, D-077). */
import { beforeEach, describe, expect, it } from 'vitest';
import { handleApi, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';
import { createClassroomNamespace } from '../api/test/do-memory';
import { createRoom } from '../src/core/classroom-room';
import { answer, answerChart, joinLesson, LESSON_LIMITS, lessonDeviceView, lessonHostView, pairDevice, sanitizeView, setLessonMode, setView } from '../src/core/lesson-room';

const dev = (i: number) => (0x1000000000 + i).toString(16).padStart(20, 'a');
const lesson = () => createRoom('ABCDEF', 'h', 0, 'lesson');
const q = { q: 0, text: 'Half of 8?', options: ['2', '4', '6'] };
const step = (n: number, extra: Record<string, unknown> = {}) => ({ title: 'Halves', emoji: '🍕', step: n, steps: 3, text: `Step ${n + 1}`, ...extra });
const must = (r: any) => {
  expect(r.ok).toBe(true);
  return r.room;
};

describe('class mode', () => {
  it('takes up to 30 anonymous devices, paired at once by number, with no pairing to children', () => {
    let room = must(setLessonMode(lesson(), 'class'));
    for (let i = 0; i < LESSON_LIMITS.classDevices; i++) room = must(joinLesson(room, dev(i), i));
    expect((joinLesson(room, dev(99), 99) as any).status).toBe(429);
    room = must(setView(room, step(0)));
    const v = lessonDeviceView(room, dev(4)) as any;
    expect(v).toMatchObject({ paired: true, label: '#5', mode: 'class', view: { step: 0 } });
    expect((pairDevice(room, dev(0), { label: 'Asha', childRef: 'child-1' }) as any).status).toBe(409);
    expect(JSON.stringify(lessonHostView(room))).not.toContain('childRef');
  });
  it('a family lesson stays at 12 devices and cannot turn into a class once a child is paired', () => {
    let room = lesson();
    for (let i = 0; i < 12; i++) room = must(joinLesson(room, dev(i), i));
    expect((joinLesson(room, dev(50), 50) as any).status).toBe(429);
    room = must(pairDevice(room, dev(0), { label: 'Asha', childRef: 'child-1' }));
    expect((setLessonMode(room, 'class') as any).status).toBe(409);
    expect((setLessonMode(lesson(), 'nonsense') as any).status).toBe(400);
  });
  it('switching to class pairs the devices already waiting', () => {
    let room = must(joinLesson(lesson(), dev(1), 1));
    room = must(joinLesson(room, dev(2), 2));
    room = must(setLessonMode(room, 'class'));
    expect(lessonHostView(room)).toMatchObject({ mode: 'class', devices: [{ paired: true, label: '#1' }, { paired: true, label: '#2' }] });
    expect((setLessonMode(room, 'family') as any).status).toBe(409);
  });
  it('the live answer chart counts each device once per option for the current question', () => {
    let room = must(setLessonMode(lesson(), 'class'));
    for (let i = 0; i < 5; i++) room = must(joinLesson(room, dev(i), i));
    room = must(setView(room, step(0, { question: q })));
    expect(answerChart(room.lesson)).toEqual([0, 0, 0]);
    room = must(answer(room, dev(0), 0, 1, 10));
    room = must(answer(room, dev(1), 0, 1, 11));
    room = must(answer(room, dev(2), 0, 2, 12));
    room = must(answer(room, dev(2), 0, 0, 13)); // a changed answer counts once
    expect((lessonHostView(room) as any).chart).toEqual([1, 2, 0]);
    room = must(setView(room, step(1)));
    expect((lessonHostView(room) as any).chart).toBeUndefined();
  });
});

describe('step timer', () => {
  it('reaches the devices only when the adult shows it', () => {
    let room = must(joinLesson(must(setLessonMode(lesson(), 'class')), dev(0), 0));
    room = must(setView(room, step(0)));
    expect((lessonDeviceView(room, dev(0)) as any).view.timer).toBeUndefined();
    room = must(setView(room, step(0, { timer: { endsAt: 120000 } })));
    expect((lessonDeviceView(room, dev(0)) as any).view.timer).toEqual({ endsAt: 120000 });
  });
  it('drops a broken timer', () => {
    expect(sanitizeView(step(0, { timer: { endsAt: 'soon' } }))!.timer).toBeUndefined();
    expect(sanitizeView(step(0, { timer: { endsAt: -5 } }))!.timer).toBeUndefined();
    expect(sanitizeView(step(0, { timer: 'x' }))!.timer).toBeUndefined();
  });
});

let env: Env;
beforeEach(() => {
  env = { DB: createTestDb(), CLASSROOM: createClassroomNamespace(), PASSWORD_ITERATIONS: '2000' } as any;
});
async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const res = await handleApi(
    new Request(`http://localhost/api${path}`, { method, headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.5.0.1', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) }),
    env,
  );
  return { status: res.status, body: (await res.json().catch(() => ({}))) as any };
}

describe('class mode API', () => {
  it('only the adult can turn a lesson into a class; devices then join already paired', async () => {
    const s = await call('POST', '/auth/signup', { email: 'class@example.org', password: 'correct horse battery', consent: true });
    const c = await call('POST', '/class/rooms', { kind: 'lesson' }, { authorization: `Bearer ${s.body.token}` });
    const { code, hostKey } = c.body;
    expect((await call('POST', `/class/rooms/${code}/lesson/mode`, { mode: 'class' })).status).toBe(403);
    expect((await call('POST', `/class/rooms/${code}/lesson/mode`, { mode: 'class' }, { 'x-host-key': hostKey })).status).toBe(200);
    expect((await call('POST', `/class/rooms/${code}/lesson/join`, { voter: dev(1) })).status).toBe(200);
    expect((await call('GET', `/class/rooms/${code}?voter=${dev(1)}`)).body).toMatchObject({ paired: true, label: '#1', mode: 'class' });
    expect((await call('GET', `/class/rooms/${code}/host`, undefined, { 'x-host-key': hostKey })).body).toMatchObject({ mode: 'class' });
  });
});
