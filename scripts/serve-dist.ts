/**
 * Local server for tests and previews: serves dist/ with SPA fallback (like Workers static assets)
 * and runs the real API handler on /api/* against an in-memory SQLite database (D1-compatible).
 * Run: npx tsx scripts/serve-dist.ts [port]
 */
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { handleApi } from '../api/src/index';
import { createClassroomNamespace } from '../api/test/do-memory';
import { WebSocketServer } from 'ws';
import { createTestDb } from '../api/test/d1-sqlite';

const root = join(__dirname, '..', process.env.HT_DIST ?? 'dist');
const port = Number(process.argv[2] ?? process.env.PORT ?? 8787);
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.webmanifest': 'application/manifest+json',
};
const db = createTestDb();
let signups = 0;
const env = { DB: db, CLASSROOM: createClassroomNamespace(), PASSWORD_ITERATIONS: '20000', EDITION: process.env.HT_DIST === 'dist-unlocked' ? 'unlocked' : 'standard' } as any;

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${port}`);
  if (url.pathname.startsWith('/api/')) {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    // A test that is tried again signs up again, and more than 10 from one address would be refused. Only this local
    // test server lets every sign-up come from its own address; the limit itself is tested in tests/api.test.ts.
    const from = url.pathname === '/api/auth/signup' ? { 'cf-connecting-ip': `local-signup-${(signups += 1)}` } : {};
    const r = new Request(url, { method: req.method, headers: { ...(req.headers as any), ...from }, body: body && req.method !== 'GET' ? body : undefined });
    const out = await handleApi(r, env);
    res.writeHead(out.status, Object.fromEntries(out.headers.entries()));
    res.end(Buffer.from(await out.arrayBuffer()));
    return;
  }
  let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(root, p);
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html');
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
})
// Live rooms push over WebSockets (D-067). Here the in-memory Durable Object takes ws sockets
// through the same socketTag/attachSocket path the Cloudflare upgrade uses.
const wss = new WebSocketServer({ noServer: true, handleProtocols: (protocols) => (protocols.has('ht') ? 'ht' : false) });
server.on('upgrade', async (req, socket, head) => {
  const url = new URL(req.url ?? '/', `http://localhost:${port}`);
  const m = url.pathname.match(/^\/api\/class\/rooms\/([A-Za-z0-9]{6})\/ws$/);
  if (!m) return socket.destroy();
  const r = env.CLASSROOM.room(m[1].toUpperCase());
  const who = await r.run(() => r.obj.socketTag(url, (req.headers['sec-websocket-protocol'] as string) ?? null));
  if ('error' in who) {
    socket.write(`HTTP/1.1 ${who.status} ${who.error}\r\n\r\n`);
    return socket.destroy();
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    r.obj.attachSocket(ws as any, who.tag, who.room);
    ws.on('message', (d) => r.obj.webSocketMessage(ws as any, d.toString()));
    ws.on('close', () => r.state.drop(ws as any));
  });
});
server.listen(port, () => console.log(`Home Tutor on http://localhost:${port}`));
