/** In-memory Durable Object namespace for unit tests and the local test server (no Cloudflare needed). */
import { ClassroomRoom, type DONamespace, type DOState, type DOStorage, type PushSocket } from '../src/classroom';

class MemoryStorage implements DOStorage {
  private m = new Map<string, unknown>();
  async get<T>(key: string) {
    const v = this.m.get(key);
    return v === undefined ? undefined : (structuredClone(v) as T);
  }
  async put(key: string, value: unknown) {
    this.m.set(key, structuredClone(value));
  }
  async deleteAll() {
    this.m.clear();
  }
  async setAlarm() {}
}

/** The hibernation API, in memory: sockets with tags. Closed sockets drop out of the list. */
class MemoryState implements DOState {
  storage = new MemoryStorage();
  private sockets = new Map<PushSocket, string[]>();
  acceptWebSocket(ws: PushSocket, tags: string[] = []) {
    this.sockets.set(ws, tags);
  }
  getWebSockets(tag?: string) {
    return [...this.sockets.entries()].filter(([, t]) => !tag || t.includes(tag)).map(([ws]) => ws);
  }
  getTags(ws: PushSocket) {
    return this.sockets.get(ws) ?? [];
  }
  drop(ws: PushSocket) {
    this.sockets.delete(ws);
  }
}

export interface MemoryRoom {
  obj: ClassroomRoom;
  state: MemoryState;
  /** Run a function in the object's one-at-a-time queue. */
  run<T>(fn: () => Promise<T>): Promise<T>;
}

export function createClassroomNamespace(): DONamespace & { objects: Map<string, ClassroomRoom>; room(name: string): MemoryRoom } {
  const objects = new Map<string, ClassroomRoom>();
  const states = new Map<string, MemoryState>();
  // A Durable Object handles one request at a time; a promise chain per object keeps that true here.
  const queues = new Map<string, Promise<unknown>>();
  const room = (name: string): MemoryRoom => {
    if (!objects.has(name)) {
      const state = new MemoryState();
      states.set(name, state);
      objects.set(name, new ClassroomRoom(state));
    }
    const obj = objects.get(name)!;
    const run = <T>(fn: () => Promise<T>) => {
      const p = (queues.get(name) ?? Promise.resolve()).then(fn);
      queues.set(name, p.catch(() => {}));
      return p;
    };
    return { obj, state: states.get(name)!, run };
  };
  return {
    objects,
    room,
    idFromName: (name: string) => name,
    get(id: unknown) {
      const r = room(String(id));
      return { fetch: (req: Request) => r.run(() => r.obj.fetch(req)) };
    },
  };
}
