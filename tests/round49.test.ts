/**
 * Round 49: the voice follows the text that is read (D-278), a deleted group stays deleted (D-279), and the line on food that can
 * choke a small child stands wherever a lesson of any age hands it out (D-280).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { handleApi, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';
import { spokenLanguage } from '../src/core/spoken-language';
import { blankData } from '../src/core/sync/tombstone';
import { pickWinner, type SyncRecord } from '../src/core/sync/merge';
import { readSources } from '../scripts/content-source';
import { lessonText, loadLessonChunk, loadLessonTexts, pageChunksFor } from '../src/i18n/lessons';

vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} } }));

const root = join(__dirname, '..');
const text = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
const items = readSources(root).packs.flatMap((p) => p.items);
const item = (id: string) => items.find((i) => i.id === id)!;

describe('the voice follows the text (D-278)', () => {
  it('reads each script with its own voice, and a text without letters in the language of the screen', () => {
    for (const screen of ['en', 'hi', 'gu']) {
      expect(spokenLanguage('Hold an orange. Look: it is round.', screen)).toBe('en');
      expect(spokenLanguage('एक संतरा पकड़ो।', screen)).toBe('hi');
      expect(spokenLanguage('એક નારંગી પકડો.', screen)).toBe('gu');
      expect(spokenLanguage('3 + 4 = 7 🍊', screen)).toBe(screen);
    }
  });
  it('a Hindi sentence with English words keeps the Hindi voice, an English one with a Hindi word the English voice', () => {
    expect(spokenLanguage('मोज़ा (sock) उठाओ और s की ध्वनि बोलो।', 'en')).toBe('hi');
    expect(spokenLanguage('Many families greet each other with the word नमस्ते when they meet.', 'hi')).toBe('en');
  });
  it('every translated lesson is read in its language, every English one in English', async () => {
    const bad: string[] = [];
    for (const i of items) if (spokenLanguage(`${i.title}. ${i.summary}`, 'hi') !== 'en') bad.push(`en ${i.id}`);
    for (const lang of ['hi', 'gu']) {
      await loadLessonTexts(lang);
      for (const i of items.filter((x) => x.homeObjects?.length)) {
        for (const c of pageChunksFor(i)) await loadLessonChunk(lang, c);
        const tr = lessonText(i, lang);
        for (const s of tr.learn ? [tr.learn.young.see, tr.learn.older.see] : [tr.steps.join('. ')]) if (spokenLanguage(s, 'en') !== lang) bad.push(`${lang} ${i.id}`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('no screen sets a voice from the first language of the child', () => {
    const files = (readdirSync(join(root, 'src'), { recursive: true }) as string[]).map((f) => f.replace(/\\/g, '/')).filter((f) => /\.tsx?$/.test(f) && !f.startsWith('content-generated'));
    expect(files.filter((f) => /setSpeechLanguage|say\([^\n]*primaryLanguage/.test(text(`src/${f}`)))).toEqual([]);
  });
});

describe('a deleted group stays deleted (D-279)', () => {
  const group = (updatedAt: number, name = 'Class 5'): SyncRecord => ({ kind: 'group', id: 'g1', updatedAt, data: { id: 'g1', updatedAt, name, kind: 'classroom', childIds: ['c1'] } });
  const gone = (updatedAt: number): SyncRecord => ({ kind: 'group', id: 'g1', updatedAt, deleted: true, data: blankData('group', 'g1', {}, updatedAt) });
  it('the marker wins whatever the times, in both orders; a live group still takes the later edit', () => {
    for (const [a, b] of [[gone(5), group(9)], [gone(9), group(5)]]) {
      expect(pickWinner(a, b)).toBe(a);
      expect(pickWinner(b, a)).toBe(a);
    }
    expect((pickWinner(group(5), group(9, 'Later')).data as any).name).toBe('Later');
  });

  describe('on the server', () => {
    let env: Env;
    let token = '';
    const call = async (path: string, body: unknown) => {
      const headers = { 'content-type': 'application/json', 'cf-connecting-ip': '10.49.0.1', ...(token ? { authorization: `Bearer ${token}` } : {}) };
      return (await (await handleApi(new Request(`http://localhost/api${path}`, { method: 'POST', headers, body: JSON.stringify(body) }), env)).json()) as any;
    };
    beforeEach(async () => {
      env = { DB: createTestDb(), PASSWORD_ITERATIONS: '2000' };
      token = '';
      token = (await call('/auth/signup', { email: 'parent@example.org', password: 'a long family password', consent: true })).token;
    });
    it('a later edit brings nothing back, and the marker goes out again with a time after it, for older app versions', async () => {
      await call('/sync', { cursor: 0, changes: [group(1000)] });
      const first = await call('/sync', { cursor: 0, changes: [gone(2000)] });
      // The other device is up to date with everything but the delete, and edits the group.
      const out = await call('/sync', { cursor: first.cursor, changes: [group(3000, 'Class 5b')] });
      expect(out.changes).toEqual([gone(3001)]);
      expect(out.cursor).toBeGreaterThan(first.cursor);
      // Nothing of the edit is kept, and sending it again changes nothing.
      const again = await call('/sync', { cursor: out.cursor, changes: [group(3000, 'Class 5b')] });
      expect(again.changes).toEqual([]);
    });
    it('a delete made before an edit it did not know of still deletes', async () => {
      await call('/sync', { cursor: 0, changes: [group(1000)] });
      await call('/sync', { cursor: 0, changes: [group(3000, 'Class 5b')] });
      expect((await call('/sync', { cursor: 0, changes: [gone(2000)] })).changes).toEqual([gone(3001)]);
    });
    it('both in one request, in either order, leave only the marker', async () => {
      for (const changes of [[group(1000), gone(2000)], [gone(2000), group(1000)]]) {
        const out = await call('/sync', { cursor: 0, changes });
        expect(out.changes.map((r: SyncRecord) => [r.id, r.deleted])).toEqual([['g1', true]]);
      }
    });
  });

  it('on the device: a marker beats the later edit here, and a group in use again since before round 49 is not lost', async () => {
    const store = await import('../src/data/store');
    const live = group(9000).data as any;
    store.setState({ ...store.emptyState(), groups: { g1: live } }, { save: false });
    store.applyRemote([gone(2000)]);
    expect(store.getState().groups.g1.deleted).toBe(true);
    // The marker here was sent long ago, and the server holds a live group with a later time.
    store.applyRemote([group(9500, 'In use')]);
    expect(store.getState().groups.g1).toMatchObject({ name: 'In use' });
    expect(store.getState().groups.g1.deleted).toBeFalsy();
    // A delete that still waits to be sent is not undone by what arrives meanwhile.
    store.deleteGroup('g1');
    store.applyRemote([group(9e12, 'Later')]);
    expect(store.getState().groups.g1.deleted).toBe(true);
  });
});

describe('food that can choke a small child (D-280)', () => {
  const FOOD = /\b(grapes?|raisins?|popcorn|marshmallows?|peanuts?|nuts|sweets)\b/i;
  /** Only named, counted in a sum or a picture; health and first aid wait for the medical review. */
  const ONLY_NAMED = ['ac-solve-equations', 'fin-needs-and-wants', 'hi-pk-celebration-days', 'life-plumbing-tools', 'ma-festival-party-packs', 'phil-festivals-of-light'];
  it('every item of any age that hands it out shows the line', () => {
    const bad = items
      .filter((i) => i.area !== 'health' && i.area !== 'first-aid' && i.smallThings !== 'food' && i.smallThings !== 'both')
      .filter((i) => FOOD.test(JSON.stringify([i.steps, i.homeObjects, i.versions, i.learn?.young.see, i.learn?.older.see])))
      .map((i) => i.id);
    expect(bad.sort()).toEqual(ONLY_NAMED);
    expect(JSON.stringify(item('life-fruit-snack').adultNote)).toContain('lengthways into quarters');
  });
  it('the line names the cutting, the food not to give and sitting down, in three languages', () => {
    const words = { en: ['lengthways into quarters', 'whole nuts', 'popcorn', 'raisins', 'sitting down'], hi: ['लंबाई में चार टुकड़ों', 'साबुत मेवे', 'पॉपकॉर्न', 'किशमिश', 'बैठकर'], gu: ['લંબાઈમાં ચાર ટુકડા', 'આખા નટ્સ', 'પૉપકૉર્ન', 'કિસમિસ', 'બેસીને'] };
    for (const [l, ws] of Object.entries(words)) for (const w of ws) expect(JSON.parse(text(`src/i18n/locales/${l}.json`))['safety.smallFood'], `${l} ${w}`).toContain(w);
  });
  it('the cup phone: the list, the step and the safety note all say that an adult makes the holes', async () => {
    const i = item('sc-1214-cup-phone-waves');
    for (const s of [i.homeObjects![2], i.steps[0], i.safety!.notes]) expect(s).toMatch(/an adult makes/i);
    for (const [lang, re] of [['hi', /कोई बड़ा/], ['gu', /કોઈ મોટું/]] as const) {
      await loadLessonTexts(lang);
      for (const c of pageChunksFor(i)) await loadLessonChunk(lang, c);
      const tr = lessonText(i, lang);
      for (const s of [tr.homeObjects![2], tr.steps[0]]) expect(s).toMatch(re);
    }
  });
});

describe('the status page and its history', () => {
  it('the history of rounds 1 to 44 is in its own file, the present state in STATUS.md', () => {
    expect(existsSync(join(root, 'docs/STATUS_HISTORY.md'))).toBe(true);
    const rounds = (f: string) => [...text(f).matchAll(/^## Done in round (\d+)$/gm)].map((m) => Number(m[1]));
    expect(rounds('docs/STATUS_HISTORY.md')).toEqual(Array.from({ length: 44 }, (_, n) => 44 - n));
    expect(Math.min(...rounds('docs/STATUS.md'))).toBe(45);
    expect(text('docs/STATUS.md')).toContain('](STATUS_HISTORY.md)');
  });
});
