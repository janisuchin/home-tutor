/** Teach together (round 4, D-067): the lesson room logic, its API and the WebSocket push. */
import { beforeEach, describe, expect, it } from 'vitest';
import { handleApi, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';
import { createClassroomNamespace } from '../api/test/do-memory';
import { hostKeyFromProtocols, viewForTag } from '../api/src/classroom';
import { createRoom } from '../src/core/classroom-room';
import { answer, joinLesson, lessonDeviceView, lessonHostView, pairDevice, sanitizeView, sendHint, sendPraise, setView, signal, unpairDevice } from '../src/core/lesson-room';

const D1 = 'a1b2c3d4e5f6a7b8c9d0';
const D2 = 'f1e2d3c4b5a6f7e8d9c0';
const lesson = () => createRoom('ABCDEF', 'h', 0, 'lesson');
const step = (n: number, extra: Record<string, unknown> = {}) => ({ title: 'Halves', emoji: '🍕', step: n, steps: 3, text: `Step ${n + 1}`, ...extra });
const q = { q: 0, text: 'Half of 8?', options: ['2', '4', '6'] };
const must = (r: any) => {
  expect(r.ok).toBe(true);
  return r.room;
};

describe('lesson room logic', () => {
  it('a device waits until the adult pairs it, then follows the step', () => {
    let room = must(joinLesson(lesson(), D1, 1));
    room = must(setView(room, step(0)));
    expect(lessonDeviceView(room, D1)).toMatchObject({ joined: true, paired: false });
    expect((lessonDeviceView(room, D1) as any).view).toBeUndefined();
    room = must(pairDevice(room, D1, { label: 'Asha', avatar: '🦊', theme: 'chalkboard', childRef: 'child-1' }));
    const v = lessonDeviceView(room, D1) as any;
    expect(v).toMatchObject({ paired: true, label: 'Asha', theme: 'chalkboard', view: { step: 0, text: 'Step 1' } });
    expect(v.childRef).toBeUndefined(); // the child's device never sees the adult's reference
    expect(lessonDeviceView(room, D2)).toMatchObject({ joined: false, paired: false });
  });
  it('never sends answers, adult notes or safety notes to a child device', () => {
    const view = sanitizeView({ ...step(1), question: { ...q, answer: 1, explain: 'Four' }, adultNote: 'secret', safety: { notes: 'knife' }, answerKey: [1] });
    expect(view).toBeDefined();
    const s = JSON.stringify(view);
    for (const leak of ['answer', 'explain', 'adultNote', 'secret', 'knife', 'safety', 'answerKey']) expect(s).not.toContain(leak);
    expect(view!.question).toEqual(q);
    expect(sanitizeView({ text: 'no title' })).toBeUndefined();
    expect(sanitizeView({ ...step(0), question: { q: 0, text: 'one option', options: ['a'] } })!.question).toBeUndefined();
  });
  it('records one answer per device per question, and a new step clears answers, help and the hint', () => {
    let room = must(joinLesson(lesson(), D1, 1));
    room = must(joinLesson(room, D2, 1));
    room = must(pairDevice(room, D1, { label: 'Asha' }));
    room = must(setView(room, step(0, { question: q })));
    expect(answer(room, D2, 0, 1, 2)).toMatchObject({ ok: false, error: 'not_paired' });
    expect(answer(room, D1, 3, 1, 2)).toMatchObject({ ok: false, error: 'question_changed' });
    expect(answer(room, D1, 0, 9, 2)).toMatchObject({ ok: false, error: 'invalid_option' });
    room = must(answer(room, D1, 0, 0, 2));
    room = must(answer(room, D1, 0, 1, 3)); // changed mind
    room = must(signal(room, D1, 'help'));
    room = must(sendHint(room, 'Share 8 sweets into 2 plates', 4));
    expect(lessonHostView(room).answers).toEqual([{ device: D1, step: 0, q: 0, option: 1, at: 3 }]);
    expect(lessonHostView(room).devices.find((d) => d.id === D1)).toMatchObject({ help: true, childRef: undefined });
    expect(lessonDeviceView(room, D1)).toMatchObject({ myAnswer: 1, hint: 'Share 8 sweets into 2 plates', help: true });
    room = must(setView(room, step(1)));
    expect(lessonHostView(room).answers).toEqual([]);
    expect(lessonDeviceView(room, D1)).toMatchObject({ help: false, hint: undefined });
    room = must(signal(room, D1, 'done'));
    expect(lessonHostView(room).devices[0].doneStep).toBe(1);
    expect(signal(room, D1, 'shout')).toMatchObject({ ok: false });
  });
  it('praise goes to one device or to everyone; pausing stops answers; unpair removes the device', () => {
    let room = must(joinLesson(lesson(), D1, 1));
    room = must(joinLesson(room, D2, 1));
    room = must(pairDevice(room, D1, {}));
    room = must(pairDevice(room, D2, {}));
    room = must(sendPraise(room, D2, 'Great counting!', 5));
    expect((lessonDeviceView(room, D1) as any).praise).toBeUndefined();
    expect((lessonDeviceView(room, D2) as any).praise.text).toBe('Great counting!');
    room = must(sendPraise(room, undefined, 'Well done, both of you', 6));
    expect((lessonDeviceView(room, D1) as any).praise.text).toBe('Well done, both of you');
    room = must(setView(room, step(0, { question: q, paused: true })));
    expect(answer(room, D1, 0, 1, 7)).toMatchObject({ ok: false, error: 'no_question' });
    room = must(unpairDevice(room, D2));
    expect(lessonHostView(room).devices.map((d) => d.id)).toEqual([D1]);
    expect(joinLesson(createRoom('ABCDEF', 'h', 0), D1, 0)).toMatchObject({ ok: false, error: 'not_a_lesson' });
    expect(joinLesson(lesson(), 'not a device!', 0)).toMatchObject({ ok: false, error: 'invalid_voter' });
  });
  it('limits the number of devices, and versions every change', () => {
    let room = lesson();
    for (let i = 0; i < 12; i++) room = must(joinLesson(room, `${i}`.padStart(2, '0') + 'a'.repeat(18), i));
    expect(joinLesson(room, 'b'.repeat(20), 99)).toMatchObject({ ok: false, error: 'room_full' });
    expect(room.lesson!.version).toBe(12);
  });
  it('reads the host key only from the ht subprotocol', () => {
    expect(hostKeyFromProtocols('ht, hk.ABCDEFGH12345678')).toBe('ABCDEFGH12345678');
    expect(hostKeyFromProtocols('hk.ABCDEFGH12345678')).toBeUndefined();
    expect(hostKeyFromProtocols('ht, hk.short')).toBeUndefined();
    expect(hostKeyFromProtocols(null)).toBeUndefined();
    const room = must(pairDevice(must(joinLesson(lesson(), D1, 0)), D1, { childRef: 'c1' }));
    expect((viewForTag(room, 'host') as any).devices[0].childRef).toBe('c1');
    expect(JSON.stringify(viewForTag(room, `v:${D1}`))).not.toContain('c1');
  });
});

let env: Env & { CLASSROOM: ReturnType<typeof createClassroomNamespace> };
let ip = 0;
beforeEach(() => {
  env = { DB: createTestDb(), CLASSROOM: createClassroomNamespace(), PASSWORD_ITERATIONS: '2000' } as any;
  ip++;
});
async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const res = await handleApi(
    new Request(`http://localhost/api${path}`, { method, headers: { 'content-type': 'application/json', 'cf-connecting-ip': `10.3.0.${ip}`, ...headers }, body: body === undefined ? undefined : JSON.stringify(body) }),
    env,
  );
  return { status: res.status, body: (await res.json().catch(() => ({}))) as any };
}

class FakeSocket {
  sent: any[] = [];
  send(d: string) {
    this.sent.push(d === 'pong' ? d : JSON.parse(d));
  }
  close() {}
  last() {
    return this.sent[this.sent.length - 1];
  }
}

describe('Teach together API', () => {
  it('needs a signed-in adult to start a lesson; a plain class room still needs none', async () => {
    expect((await call('POST', '/class/rooms', { kind: 'lesson' })).status).toBe(401);
    expect((await call('POST', '/class/rooms', {})).status).toBe(201);
  });
  it('adult starts, child device joins and is paired, answers live, and pushes reach both sockets', async () => {
    const s = await call('POST', '/auth/signup', { email: 'teach@example.org', password: 'correct horse battery', consent: true });
    expect(s.status).toBe(201);
    const auth = { authorization: `Bearer ${s.body.token}` };
    const c = await call('POST', '/class/rooms', { kind: 'lesson' }, auth);
    expect(c.status).toBe(201);
    const { code, hostKey } = c.body;
    const host = { 'x-host-key': hostKey };

    // Sockets: the host and the child's device, attached the way the local server does it.
    const r = env.CLASSROOM.room(code);
    const hostWho: any = await r.obj.socketTag(new URL('http://x/ws'), `ht, hk.${hostKey}`);
    expect(hostWho.tag).toBe('host');
    expect(await r.obj.socketTag(new URL('http://x/ws'), 'ht, hk.WRONGWRONGWRONG12')).toMatchObject({ status: 403 });
    const hs = new FakeSocket();
    r.obj.attachSocket(hs, hostWho.tag, hostWho.room);
    const kidWho: any = await r.obj.socketTag(new URL(`http://x/ws?voter=${D1}`), null);
    const ks = new FakeSocket();
    r.obj.attachSocket(ks, kidWho.tag, kidWho.room);
    expect(ks.last()).toMatchObject({ type: 'state', data: { joined: false } });

    expect((await call('POST', `/class/rooms/${code}/lesson/join`, { voter: D1 })).status).toBe(200);
    expect(hs.last().data.devices).toHaveLength(1);
    expect((await call('POST', `/class/rooms/${code}/lesson/pair`, { device: D1, label: 'Asha' })).status).toBe(403);
    expect((await call('POST', `/class/rooms/${code}/lesson/pair`, { device: D1, label: 'Asha', theme: 'notebook', childRef: 'kid-1' }, host)).status).toBe(200);
    expect((await call('POST', `/class/rooms/${code}/lesson/view`, { view: step(0, { question: { ...q, answer: 1 } }) }, host)).status).toBe(200);
    expect(ks.last().data).toMatchObject({ paired: true, theme: 'notebook', view: { question: q } });
    expect(JSON.stringify(ks.sent)).not.toContain('kid-1');
    expect(JSON.stringify(ks.sent)).not.toContain('"answer"');

    expect((await call('POST', `/class/rooms/${code}/lesson/answer`, { voter: D1, q: 0, option: 1 })).status).toBe(200);
    expect(hs.last().data.answers).toEqual([expect.objectContaining({ device: D1, option: 1 })]);
    expect((await call('GET', `/class/rooms/${code}?voter=${D1}`)).body).toMatchObject({ paired: true, myAnswer: 1 });
    expect((await call('GET', `/class/rooms/${code}/host`, undefined, host)).body.devices[0].childRef).toBe('kid-1');

    await r.obj.webSocketMessage(ks, 'ping');
    expect(ks.last()).toBe('pong');
    expect((await call('DELETE', `/class/rooms/${code}`, undefined, host)).status).toBe(200);
    expect((await call('GET', `/class/rooms/${code}?voter=${D1}`)).status).toBe(404);
  });
  it('the old classroom also pushes over sockets', async () => {
    const { code, hostKey } = (await call('POST', '/class/rooms')).body;
    const r = env.CLASSROOM.room(code);
    const ws = new FakeSocket();
    const who: any = await r.obj.socketTag(new URL(`http://x/ws?voter=${D2}`), null);
    r.obj.attachSocket(ws, who.tag, who.room);
    await call('POST', `/class/rooms/${code}/poll`, { question: 'Tea or milk?', options: ['Tea', 'Milk'] }, { 'x-host-key': hostKey });
    expect(ws.last().data.poll.question).toBe('Tea or milk?');
  });
});

describe('lesson plan from an item', () => {
  it('walks hook, steps, game, then questions; the child view carries no answer', async () => {
    const { lessonSteps, childView, checkScore } = await import('../src/core/lesson-plan');
    const item: any = {
      id: 'x', title: 'Halves', emoji: '🍕', kind: 'activity', steps: ['Cut', 'Share'], hook: { kind: 'object', text: 'Bring a chapati' },
      game: { id: 'fraction-pizza', params: { max: 4 } }, adultNote: 'secret note', safety: { rating: 'amber', notes: 'knife', hazards: [] },
      check: [{ question: 'Half of 8?', options: ['2', '4'], answer: 1, explain: 'Four and four' }],
    };
    const steps = lessonSteps(item);
    expect(steps.map((s) => s.kind)).toEqual(['hook', 'step', 'step', 'game', 'question']);
    const v = childView(item, steps, 4);
    expect(v.question).toEqual({ q: 0, text: 'Half of 8?', options: ['2', '4'] });
    expect(JSON.stringify(v)).not.toMatch(/Four and four|secret|knife|"answer"/);
    expect(childView(item, steps, 3).game).toEqual({ id: 'fraction-pizza', params: { max: 4 } });
    expect(checkScore(steps, new Map([[0, 1]]))).toBe(1);
    expect(checkScore(steps, new Map())).toBe(0);
  });
});
