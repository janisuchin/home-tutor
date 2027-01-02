/** Round 56: the adult is told to get ready what the lesson uses (D-295). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
type Lesson = { id: string; pages: unknown[]; activity?: { materials: string[]; steps: string[]; safety?: string }; tutor: { prepare: string; steps: string[]; mistakes: string[]; ifStuck?: string } };
const books = readdirSync(join(root, 'content/course')).filter((f) => f.endsWith('.json'));
const lessons = books.flatMap((f) => (JSON.parse(readFileSync(join(root, 'content/course', f), 'utf8')).chapters as { lessons: Lesson[] }[]).flatMap((c) => c.lessons));
const l = (id: string) => lessons.find((x) => x.id === id)!;
const list = (x: Lesson) => `${x.tutor.prepare} ${x.activity?.materials.join(' ') ?? ''}`.toLowerCase();

describe('what to get ready (D-295)', () => {
  it('a guide that works with one of these things has it on a list', () => {
    /** The thing in a step, and the words that count as having it on a list. */
    const things: [RegExp, RegExp][] = [
      [/\b(peel|cut|squash|hold up|spin) (an|the) orange\b/, /orange/],
      [/\b(shine|switch on|point) (a|the) torch\b/, /torch|phone|lamp|light/],
      [/\b(turn|spin|tilt) (a|the) globe\b/, /globe|ball/],
      [/\brub (two|the two) pebbles\b/, /pebble|stone/],
      [/\b(weigh|put) .{0,30}\bon the kitchen scales?\b/, /scale/],
      [/\bbend (a|the) (plastic )?ruler\b/, /ruler/],
    ];
    const bad: string[] = [];
    for (const x of lessons) for (const s of x.tutor.steps) for (const [use, have] of things) if (use.test(s.toLowerCase()) && !/\b(never|do not|no) \w+ (a|the) torch/i.test(s) && !/\bif you (have|can)\b/i.test(s) && !have.test(list(x))) bad.push(`${x.id}: ${s.slice(0, 140)}`);
    expect(lessons.length).toBeGreaterThan(1_200);
    expect(bad).toEqual([]);
  });
  it('the gaps the readers found are closed', () => {
    const has: [string, RegExp][] = [
      ['sc-911-c08-l1', /orange/],
      ['sc-911-c10-l1', /sand/],
      ['sc-68-c02-l4', /sticky tape, and string/],
      ['sc-68-c08-l1', /a plastic cup and a paper cup/],
      ['ge-68-c06-l2', /pebbles/],
      ['ge-68-c07-l3', /lamp/],
      ['ge-1214-c07-l5', /two books/],
      ['hi-1214-c08-l4', /60 cm long/],
      ['ge-1517-c05-l1', /5 m of string and a tape measure/],
    ];
    for (const [id, re] of has) expect(list(l(id)), id).toMatch(re);
  });
  it('a cut plastic bottle always has tape for its edge where the activity says to tape it', () => {
    for (const x of lessons) if (x.activity && /tape (the|its|over the) (cut )?edge/i.test(x.activity.steps.join(' '))) expect(list(x), x.id).toMatch(/tape/);
  });
});
