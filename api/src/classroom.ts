/**
 * Live classroom (D-059). A Durable Object per room (named by its 6-character join code) keeps the
 * poll, the ballots and the class questions; every write goes through one object, so counts are
 * exact. Students poll it every 2 seconds. Rooms delete themselves 12 hours after creation.
 *
 * Routes (all under /api/class):
 *   POST /rooms                          create a room (rate limited per IP) -> { code, hostKey }
 *   GET  /rooms/:code?voter=             student view
 *   POST /rooms/:code/vote               { voter, pollId, option }
 *   POST /rooms/:code/questions          { voter, text }
 *   GET  /rooms/:code/host               teacher view            (x-host-key)
 *   POST /rooms/:code/poll               { question, options }   (x-host-key)
 *   POST /rooms/:code/poll/close                                 (x-host-key)
 *   POST /rooms/:code/questions/:id      { answered } | { remove: true } (x-host-key)
 *   DELETE /rooms/:code                  end the room now        (x-host-key)
 *
 * Round 4, Teach together (D-067): rooms of kind 'lesson' (created only from a signed-in session):
 *   POST /rooms { kind: 'lesson' }       (Authorization: Bearer)  -> { code, hostKey }
 *   GET  /rooms/:code?voter=             the child's device view (only once paired)
 *   POST /rooms/:code/lesson/join|answer|signal                   child's device
 *   POST /rooms/:code/lesson/view|pair|unpair|hint|praise|mode    adult (x-host-key); mode class: 30 anonymous devices (D-077)
 * WebSocket push (both kinds): GET /rooms/:code/ws?voter=  or, for the host, the subprotocols
 * "ht, hk.<hostKey>" (the server answers "ht"). It uses the hibernation API, so an idle room costs
 * nothing; every saved change pushes each socket its own view. Actions stay plain POSTs, and the
 * clients fall back to polling every 2 seconds when a socket cannot open.
 */
import { randomBytes, randomCode, randomId, sha256Hex } from '../../src/core/crypto';
import {
  ask,
  closePoll,
  CODE_RE,
  createRoom,
  hostView,
  isExpired,
  markAnswered,
  newRoomCode,
  removeQuestion,
  startPoll,
  studentView,
  vote,
  type Room,
  type RoomResult,
} from '../../src/core/classroom-room';
import { answer, joinLesson, lessonDeviceView, lessonHostView, pairDevice, sendHint, sendPraise, setLessonMode, setView, signal, unpairDevice } from '../../src/core/lesson-room';
import { clientIp, err, HttpError, json, rateLimit, readJson, type Env } from './http';
import { safeEqual } from './auth';

/** The bits of the Durable Object API we use (so a small in-memory version can run in tests). */
export interface DOStorage {
  get<T>(key: string): Promise<T | undefined>;
  put(key: string, value: unknown): Promise<void>;
  deleteAll(): Promise<void>;
  setAlarm?(at: number): Promise<void>;
}
/** The part of a WebSocket we use (Cloudflare's, or the ws package in the local test server). */
export interface PushSocket {
  send(data: string): void;
  close(code?: number, reason?: string): void;
}
export interface DOState {
  storage: DOStorage;
  blockConcurrencyWhile?<T>(fn: () => Promise<T>): Promise<T>;
  /** Hibernation API. */
  acceptWebSocket?(ws: PushSocket, tags?: string[]): void;
  getWebSockets?(tag?: string): PushSocket[];
  getTags?(ws: PushSocket): string[];
}
export interface DONamespace {
  idFromName(name: string): unknown;
  get(id: unknown): { fetch(req: Request): Promise<Response> };
}

const hostHash = (key: string) => sha256Hex(`home-tutor:class-host:${key}`);
const HOST_KEY_RE = /^[A-Za-z0-9]{16,64}$/;

/** Reads the host key from the WebSocket subprotocols ("ht, hk.<key>"); browsers cannot set other headers. */
export function hostKeyFromProtocols(header: string | null): string | undefined {
  const parts = (header ?? '').split(',').map((s) => s.trim());
  if (!parts.includes('ht')) return undefined;
  const k = parts.find((p) => p.startsWith('hk.'))?.slice(3);
  return k && HOST_KEY_RE.test(k) ? k : undefined;
}

/** Each socket's own view of the room: the host's, or one device's. */
export function viewForTag(room: Room, tag: string) {
  const lesson = room.kind === 'lesson';
  if (tag === 'host') return lesson ? lessonHostView(room) : hostView(room);
  const voter = tag.startsWith('v:') ? tag.slice(2) : undefined;
  return lesson ? lessonDeviceView(room, voter) : studentView(room, voter);
}

export class ClassroomRoom {
  constructor(
    private state: DOState,
    _env?: unknown,
  ) {}

  private async load(now: number): Promise<Room | undefined> {
    const room = await this.state.storage.get<Room>('room');
    if (room && isExpired(room, now)) {
      await this.state.storage.deleteAll();
      return undefined;
    }
    return room;
  }

  async alarm() {
    await this.state.storage.deleteAll(); // the room's 12 hours are up
    for (const ws of this.state.getWebSockets?.() ?? []) this.closeQuietly(ws, 4404, 'room_ended');
  }

  private closeQuietly(ws: PushSocket, code: number, reason: string) {
    try {
      ws.close(code, reason);
    } catch {
      /* already closed */
    }
  }

  /** Push every connected socket its own view of the room. */
  private broadcast(room: Room) {
    const sockets = this.state.getWebSockets?.() ?? [];
    for (const ws of sockets) {
      const tag = this.state.getTags?.(ws)?.[0] ?? '';
      try {
        ws.send(JSON.stringify({ type: 'state', data: viewForTag(room, tag) }));
      } catch {
        /* a closed socket goes away on its own */
      }
    }
  }

  /** Who may open a socket: the host (key in the subprotocols) or a device id. Returns the socket's tag. */
  async socketTag(url: URL, protocols: string | null): Promise<{ tag: string; room: Room } | { status: number; error: string }> {
    const room = await this.load(Date.now());
    if (!room) return { status: 404, error: 'no_room' };
    const key = hostKeyFromProtocols(protocols);
    if (key) return safeEqual(hostHash(key), room.hostHash) ? { tag: 'host', room } : { status: 403, error: 'not_host' };
    const voter = url.searchParams.get('voter') ?? '';
    if (!/^[0-9a-f]{16,64}$/.test(voter)) return { status: 400, error: 'invalid_voter' };
    const max = room.kind === 'lesson' ? 40 : 200;
    if ((this.state.getWebSockets?.() ?? []).length >= max) return { status: 429, error: 'room_full' };
    return { tag: `v:${voter}`, room };
  }

  /** Accept a socket (hibernation) and send it the current view straight away. */
  attachSocket(ws: PushSocket, tag: string, room: Room) {
    this.state.acceptWebSocket?.(ws, [tag]);
    try {
      ws.send(JSON.stringify({ type: 'state', data: viewForTag(room, tag) }));
    } catch {
      /* ignore */
    }
  }

  /** Sockets are push only; a "ping" gets a "pong" so clients can tell a live socket from a dead one. */
  async webSocketMessage(ws: PushSocket, message: string | ArrayBuffer) {
    if (message === 'ping') {
      try {
        ws.send('pong');
      } catch {
        /* ignore */
      }
    }
  }
  async webSocketClose(ws: PushSocket, code: number) {
    this.closeQuietly(ws, code === 1005 || code === 1006 ? 1000 : code, 'bye');
  }
  async webSocketError() {}

  async fetch(req: Request): Promise<Response> {
    try {
      return await this.handle(req);
    } catch (e) {
      if (e instanceof HttpError) return err(e.status, e.code);
      return err(500, 'server_error');
    }
  }

  private async handle(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname; // /init, /, /vote, /questions, /host, /poll, /poll/close, /questions/:id
    const m = req.method;
    const now = Date.now();
    if (path === '/init' && m === 'POST') {
      const body = await readJson(req);
      if (await this.state.storage.get('room')) {
        const existing = await this.load(now);
        if (existing) return err(409, 'code_taken');
      }
      const room = createRoom(body.code, body.hostHash, now, body.kind === 'lesson' ? 'lesson' : 'class');
      await this.state.storage.put('room', room);
      await this.state.storage.setAlarm?.(room.expiresAt);
      return json({ ok: true }, 201);
    }
    if (path === '/ws') return this.upgrade(req, url);
    const room = await this.load(now);
    if (!room) return err(404, 'no_room');
    const isHost = () => {
      const k = req.headers.get('x-host-key') ?? '';
      return k.length >= 16 && safeEqual(hostHash(k), room.hostHash);
    };
    const save = async (r: RoomResult) => {
      if (!r.ok) return err(r.status, r.error);
      await this.state.storage.put('room', r.room);
      this.broadcast(r.room);
      return null;
    };
    if (path === '/' && m === 'GET') return json(viewForTag(room, `v:${url.searchParams.get('voter') ?? ''}`));
    if (room.kind === 'lesson' && path.startsWith('/lesson/') && m === 'POST') {
      const b = await readJson(req);
      if (path === '/lesson/join') return (await save(joinLesson(room, b.voter, now))) ?? json({ ok: true });
      if (path === '/lesson/answer') return (await save(answer(room, b.voter, b.q, b.option, now))) ?? json({ ok: true });
      if (path === '/lesson/signal') return (await save(signal(room, b.voter, b.kind))) ?? json({ ok: true });
      if (!isHost()) return err(403, 'not_host');
      if (path === '/lesson/view') return (await save(setView(room, b.view))) ?? json({ ok: true });
      if (path === '/lesson/pair') return (await save(pairDevice(room, b.device, b))) ?? json({ ok: true });
      if (path === '/lesson/unpair') return (await save(unpairDevice(room, b.device))) ?? json({ ok: true });
      if (path === '/lesson/hint') return (await save(sendHint(room, b.text, now))) ?? json({ ok: true });
      if (path === '/lesson/praise') return (await save(sendPraise(room, b.device, b.text, now))) ?? json({ ok: true });
      if (path === '/lesson/mode') return (await save(setLessonMode(room, b.mode))) ?? json({ ok: true });
      return err(404, 'not_found');
    }
    if (path === '/vote' && m === 'POST') {
      const b = await readJson(req);
      return (await save(vote(room, b.voter, b.pollId, b.option))) ?? json({ ok: true });
    }
    if (path === '/questions' && m === 'POST') {
      const b = await readJson(req);
      return (await save(ask(room, b.voter, randomId(), b.text, now))) ?? json({ ok: true }, 201);
    }
    // Teacher only from here.
    if (!isHost()) return err(403, 'not_host');
    if (path === '/host' && m === 'GET') return json(viewForTag(room, 'host'));
    if (path === '/poll' && m === 'POST') {
      const b = await readJson(req);
      return (await save(startPoll(room, randomId(), b.question, b.options))) ?? json({ ok: true }, 201);
    }
    if (path === '/poll/close' && m === 'POST') return (await save(closePoll(room))) ?? json({ ok: true });
    const q = path.match(/^\/questions\/([0-9a-f-]{36})$/);
    if (q && m === 'POST') {
      const b = await readJson(req);
      return (await save(b.remove === true ? removeQuestion(room, q[1]) : markAnswered(room, q[1], b.answered === true))) ?? json({ ok: true });
    }
    if (path === '/' && m === 'DELETE') {
      await this.state.storage.deleteAll();
      for (const ws of this.state.getWebSockets?.() ?? []) this.closeQuietly(ws, 4404, 'room_ended');
      return json({ ok: true });
    }
    return err(404, 'not_found');
  }

  /** Cloudflare WebSocket upgrade (the local test server attaches ws sockets through socketTag/attachSocket). */
  private async upgrade(req: Request, url: URL): Promise<Response> {
    if (req.headers.get('upgrade')?.toLowerCase() !== 'websocket') return err(426, 'upgrade_required');
    const Pair = (globalThis as any).WebSocketPair;
    if (!Pair || !this.state.acceptWebSocket) return err(501, 'no_websockets');
    const who = await this.socketTag(url, req.headers.get('sec-websocket-protocol'));
    if ('error' in who) return err(who.status, who.error);
    const pair = new Pair();
    const [client, server] = [pair[0], pair[1]];
    this.attachSocket(server, who.tag, who.room);
    const headers = who.tag === 'host' ? { 'sec-websocket-protocol': 'ht' } : undefined;
    return new Response(null, { status: 101, webSocket: client, headers } as any);
  }
}

/** Worker side: create rooms and forward room requests to the room's Durable Object. */
export async function handleClass(req: Request, env: Env, path: string, requireAccount?: (req: Request, env: Env) => Promise<string>): Promise<Response> {
  const ns = env.CLASSROOM;
  if (!ns) return err(503, 'live_class_unavailable');
  if (path === '/class/rooms' && req.method === 'POST') {
    const body = await readJson(req).catch(() => ({}) as any);
    const kind = body?.kind === 'lesson' ? 'lesson' : 'class';
    // Teach together pairs a child's device with the adult's signed-in session, so it needs one.
    if (kind === 'lesson') {
      if (!requireAccount) throw new HttpError(401, 'unauthorized');
      await requireAccount(req, env);
    }
    if (!(await rateLimit(env.DB, `class-room:${clientIp(req)}`, 20, 3600))) throw new HttpError(429, 'rate_limited');
    for (let i = 0; i < 5; i++) {
      const code = newRoomCode(randomBytes);
      const hostKey = randomCode(24);
      const res = await ns.get(ns.idFromName(code)).fetch(
        new Request('https://room/init', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, hostHash: hostHash(hostKey), kind }) }),
      );
      if (res.status === 201) return json({ code, hostKey }, 201);
    }
    throw new HttpError(503, 'try_again');
  }
  const m = path.match(/^\/class\/rooms\/([A-Za-z0-9]{6})(\/.*)?$/);
  if (!m) return err(404, 'not_found');
  const code = m[1].toUpperCase();
  if (!CODE_RE.test(code)) return err(404, 'no_room');
  const sub = m[2] ?? '/';
  if (sub === '/init') return err(404, 'not_found');
  // Students: a light per-IP limit on writes (one classroom can share one IP, so it is generous).
  if (req.method === 'POST' && (sub === '/vote' || sub === '/questions' || sub === '/lesson/join' || sub === '/lesson/answer' || sub === '/lesson/signal')) {
    if (!(await rateLimit(env.DB, `class-write:${clientIp(req)}`, 600, 600))) throw new HttpError(429, 'rate_limited');
  }
  const url = new URL(req.url);
  if (sub === '/ws') return ns.get(ns.idFromName(code)).fetch(new Request(`https://room/ws${url.search}`, { headers: req.headers }));
  const fwd = new Request(`https://room${sub}${url.search}`, { method: req.method, headers: req.headers, body: req.method === 'GET' || req.method === 'HEAD' ? undefined : await req.text() });
  return ns.get(ns.idFromName(code)).fetch(fwd);
}
