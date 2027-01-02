/**
 * Round 46: the privacy notice says everything the app stores (D-264). Every D1 table and column, every kind of synced
 * record, every field of the family, child, group and note models, every device key and every counter is listed here with the
 * line of the notice that names it. A new one without a line fails. Also: nothing personal stays in what a family deleted,
 * and old counters and sign-ins are cleared (D-265); every delete asks first (D-266).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { handleApi, RATE_LIMIT_KEEP_MS, rateLimit, type Env } from '../api/src/index';
import { createTestDb } from '../api/test/d1-sqlite';
import { blankIfDeleted } from '../src/core/sync/tombstone';
import { isClassNote } from '../src/core/class-notes';
import { readSources } from '../scripts/content-source';

const root = join(__dirname, '..');
const text = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
const LANGS = ['en', 'hi', 'gu'] as const;
const UI = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(text(`src/i18n/locales/${l}.json`)) as Record<string, string>]));
const files = (dir: string): string[] =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : /\.tsx?$/.test(f.name) ? [`${dir}/${f.name}`] : []));

/** The notice's lines: section, then the words that name the thing in English, Hindi and Gujarati. */
type Line = [section: string, en: string, hi: string, gu: string];
const L = {
  familyName: ['collect', 'family or group name you type', 'परिवार या ग्रुप का नाम', 'પરિવાર કે ગ્રુપનું નામ'],
  country: ['collect', 'your country and a second one', 'आपका देश', 'તમારો દેશ'],
  mode: ['collect', 'how you use the app', 'ऐप कैसे इस्तेमाल करते हैं', 'ઍપ કેવી રીતે વાપરો છો'],
  home: ['collect', 'what you have at home', 'घर पर मौजूद सामान', 'ઘરમાં રહેલાં સાધનો'],
  settings: ['collect', 'your settings and book choices', 'आपकी सेटिंग और किताबों की पसंद', 'તમારાં સેટિંગ અને પુસ્તકોની પસંદગી'],
  consent: ['collect', 'when you gave consent', 'आपने सहमति कब दी', 'તમે સંમતિ ક્યારે આપી'],
  pin: ['collect', 'parent PIN (as a hash)', 'PIN (हैश के रूप में)', 'PIN (હૅશ તરીકે)'],
  childName: ['collect', 'first name or nickname', 'पहला नाम या निकनेम', 'પહેલું નામ કે હુલામણું નામ'],
  picture: ['collect', 'a picture and colour', 'तस्वीर और रंग', 'ચિત્ર અને રંગ'],
  birth: ['collect', 'birth year and month', 'जन्म का साल और महीना', 'જન્મનું વર્ષ અને મહિનો'],
  sex: ['collect', 'girl or boy if you say so', 'लड़की या लड़का', 'છોકરી કે છોકરો'],
  childCountry: ['collect', 'if you say so, country, languages', 'देश, भाषाएँ', 'દેશ, ભાષાઓ'],
  school: ['collect', 'school level', 'पढ़ाई का स्तर', 'અભ્યાસનું સ્તર'],
  how: ['collect', 'how and where they learn', 'पढ़ाई कैसे और कहाँ', 'ભણતર કેવી રીતે અને ક્યાં'],
  wishes: ['collect', 'interests, goals, strengths, things to work on', 'रुचियाँ, लक्ष्य, ख़ूबियाँ, जिनमें सुधार करना है', 'રસ, ધ્યેય, ખૂબીઓ, સુધારવા જેવી બાબતો'],
  limits: ['collect', 'limits and themes you set', 'सीमाएँ और थीम', 'મર્યાદાઓ અને થીમ'],
  health: ['collect', 'health modules you switch on', 'सेहत वाले मॉड्यूल', 'આરોગ્યના મૉડ્યૂલ'],
  physical: ['collect', 'note on physical or medical limits', 'शारीरिक या मेडिकल सीमाओं का नोट', 'શારીરિક કે તબીબી મર્યાદાઓની નોંધ'],
  learning: ['collect', 'what each child did and when, scores, minutes, levels, books read, the questions they typed', 'क्या और कब किया, स्कोर, मिनट, लेवल, पढ़ी हुई किताबें, बच्चे के लिखे हुए सवाल', 'શું અને ક્યારે કર્યું, સ્કોર, મિનિટ, લેવલ, વાંચેલાં પુસ્તકો, બાળકે લખેલા પ્રશ્નો'],
  group: ['collect', 'the group name, the children in it, its school calendar', 'समूह का नाम, उसमें शामिल बच्चे, उसका स्कूल कैलेंडर', 'ગ્રુપનું નામ, તેમાંનાં બાળકો, તેનું શાળા કૅલેન્ડર'],
  assignment: ['collect', 'the assignments you give', 'आपके दिए असाइनमेंट', 'તમે સોંપેલું કામ'],
  attendance: ['collect', 'attendance day by day', 'हर दिन की हाज़िरी', 'દરેક દિવસની હાજરી'],
  classNote: ['collect', 'class notes (questions and counts of answers, no names)', 'कक्षा नोट (सवाल और जवाबों की गिनती, कोई नाम नहीं)', 'વર્ગ નોંધ (પ્રશ્નો અને જવાબોની ગણતરી, કોઈ નામ નહીં)'],
  tutor: ['collect', 'what you call the tutor, the family name the tutor sees, the children you share', 'ट्यूटर को दिखने वाला परिवार का नाम', 'ટ્યૂટરને દેખાતું પરિવારનું નામ'],
  tutorNote: ['collect', 'when, how long, what was practised, what went well, what comes next', 'कब, कितनी देर, क्या अभ्यास किया, क्या अच्छा रहा, आगे क्या करना है', 'ક્યારે, કેટલો સમય, શેનો અભ્યાસ કર્યો, શું સારું રહ્યું, હવે પછી શું કરવું'],
  dayPlan: ['device', "today's plan, screen time", 'आज का प्लान, स्क्रीन टाइम', 'આજનો પ્લાન, સ્ક્રીન ટાઇમ'],
  keyCodes: ['device', 'the codes of your Progress Keys', 'आपकी Progress Key के कोड', 'તમારી Progress Keyના કોડ'],
  polls: ['device', 'the polls and questions of the classroom screen', 'कक्षा वाली स्क्रीन के पोल और सवाल', 'વર્ગની સ્ક્રીનના પોલ અને પ્રશ્નો'],
  seen: ['device', 'which tutor notes you have seen', 'ट्यूटर के कौन-से नोट देख लिए', 'ટ્યૂટરની કઈ નોંધો તમે જોઈ લીધી'],
  voter: ['device', 'a random number for live classes', 'लाइव क्लास के लिए एक रैंडम नंबर', 'લાઇવ ક્લાસ માટે એક રેન્ડમ નંબર'],
  tutorCopy: ['device', 'a copy of what families share with you', 'उसकी एक कॉपी', 'તેની એક નકલ'],
  email: ['cloud', 'a hash of your email (not the address)', 'आपके ईमेल का हैश (ईमेल पता ख़ुद नहीं)', 'તમારા ઇમેઇલનો હૅશ (સરનામું નહીં)'],
  password: ['cloud', 'a slow salted hash of your password', 'पासवर्ड का धीमा, सॉल्ट वाला हैश', 'પાસવર્ડનો ધીમો, સૉલ્ટ સાથેનો હૅશ'],
  recovery: ['cloud', 'a hash of your recovery key', 'रिकवरी key का हैश', 'રિકવરી keyનો હૅશ'],
  agreed: ['cloud', 'when you agreed and signed up', 'सहमति कब दी और अकाउंट कब बनाया', 'સંમતિ ક્યારે આપી અને એકાઉન્ટ ક્યારે બનાવ્યું'],
  signIn: ['cloud', 'a hash for each sign-in', 'हर साइन-इन का एक हैश', 'દરેક સાઇન-ઇનનો એક હૅશ'],
  signInEnd: ['keep', 'A sign-in ends after 90 days', 'साइन-इन 90 दिन बाद', 'સાઇન-ઇન 90 દિવસ પછી'],
  passkey: ['cloud', 'your passkeys (the public key, a name and when it was last used)', 'आपकी पासकी (पब्लिक key, एक नाम और पिछली बार कब इस्तेमाल हुई)', 'તમારી પાસકી (પબ્લિક key, એક નામ અને છેલ્લે ક્યારે વપરાઈ)'],
  passkeyAsk: ['keep', 'a passkey request after 5 minutes', 'पासकी का अनुरोध 5 मिनट बाद', 'પાસકીની વિનંતી 5 મિનિટ પછી'],
  codeHash: ['cloud', 'a hash of each tutor invite and Progress Key', 'हर ट्यूटर इनवाइट और Progress Key का हैश', 'દરેક ટ્યૂટર આમંત્રણ અને Progress Keyનો હૅશ'],
  invite: ['keep', 'a tutor invite code after 7 days', 'ट्यूटर का इनवाइट कोड 7 दिन बाद', 'ટ્યૂટરના આમંત્રણનો કોડ 7 દિવસ પછી'],
  ended: ['keep', 'Revoked Progress Keys and tutors you removed stay', 'रद्द की गई Progress Key और हटाए गए ट्यूटर', 'રદ કરેલી Progress Key અને દૂર કરેલા ટ્યૂટર'],
  expiry: ['key', 'You choose the expiry', 'समय-सीमा आप चुनते हैं', 'મુદત તમે પસંદ કરો છો'],
  joined: ['cloud', 'which families you joined and when', 'किन परिवारों से कब जुड़े', 'કયા પરિવારો સાથે ક્યારે જોડાયા'],
  oldMarker: ['keep', 'deleted up to 31 December 2026 may still hold the old text', '31 दिसंबर 2026 तक मिटाई गई', '31 ડિસેમ્બર 2026 સુધી ડિલીટ કરેલી'],
  passport: ['cloud', 'the passport those keys show', 'वह पासपोर्ट जो ये key दिखाती हैं', 'એ key જે પાસપોર્ટ બતાવે છે'],
  counter: ['cloud', 'the internet address (IP) it came from, the hash of an email, or the account number', 'इंटरनेट पता (IP) जहाँ से अनुरोध आया, ईमेल का हैश या अकाउंट का नंबर', 'ઇન્ટરનેટ સરનામું (IP), ઇમેઇલનો હૅશ કે એકાઉન્ટનો નંબર'],
  counterEnd: ['keep', 'cleared after a day', 'एक दिन बाद', 'એક દિવસ પછી'],
  marker: ['keep', 'empty marker without names or texts', 'ख़ाली निशान रहता है, जिसमें कोई नाम या टेक्स्ट नहीं', 'ખાલી નિશાની રહે છે, જેમાં કોઈ નામ કે લખાણ હોતું નથી'],
  room: ['live', 'deleted after 12 hours', '12 घंटे बाद', '12 કલાક પછી'],
  pairing: ['live', 'the first name and picture of a child you pair', 'उसका पहला नाम और तस्वीर', 'તેનું પહેલું નામ અને ચિત્ર'],
  backup: ['keep', 'earlier copy of the database for up to 30 days', '30 दिन तक डेटाबेस की पुरानी कॉपी', '30 દિવસ સુધી ડેટાબેઝની જૂની નકલ'],
} satisfies Record<string, Line>;
type Key = keyof typeof L;
/** Ids, order numbers and version stamps that say nothing about a person. */
const TECH = 'technical' as const;
type Where = Key | typeof TECH;

const TABLES: Record<string, Record<string, Where>> = {
  accounts: { id: TECH, email_hash: 'email', pw_hash: 'password', pw_salt: 'password', pw_iter: 'password', recovery_hash: 'recovery', consent_at: 'agreed', created_at: 'agreed', seq: TECH },
  sessions: { token_hash: 'signIn', account_id: TECH, created_at: 'signIn', expires_at: 'signInEnd' },
  records: { account_id: TECH, kind: TECH, id: TECH, child_id: TECH, updated_at: TECH, deleted: 'marker', data: 'learning', seq: TECH },
  progress_keys: { id: TECH, account_id: TECH, child_id: TECH, code_hash: 'codeHash', created_at: 'ended', expires_at: 'expiry', revoked_at: 'ended' },
  passport_snapshots: { account_id: TECH, child_id: TECH, data: 'passport', updated_at: TECH },
  rate_limits: { key: 'counter', window_start: 'counterEnd', count: 'counter' },
  tutor_links: { id: TECH, parent_account_id: TECH, code_hash: 'codeHash', label: 'tutor', family_label: 'tutor', child_ids: 'tutor', created_at: 'invite', expires_at: 'invite', accepted_at: 'joined', tutor_account_id: 'joined', removed_at: 'ended' },
  passkeys: { id: 'passkey', account_id: TECH, public_key: 'passkey', counter: TECH, transports: TECH, label: 'passkey', created_at: 'passkey', last_used_at: 'passkey' },
  webauthn_challenges: { id: 'passkeyAsk', account_id: TECH, kind: TECH, challenge: 'passkeyAsk', expires_at: 'passkeyAsk' },
  tutor_notes: { id: TECH, parent_account_id: TECH, tutor_link_id: TECH, tutor_label: 'tutor', child_id: TECH, session_at: 'tutorNote', minutes: 'tutorNote', practised: 'tutorNote', went_well: 'tutorNote', next_steps: 'tutorNote', step_ids: 'tutorNote', created_at: 'tutorNote', edited_at: 'tutorNote' },
};
const KINDS: Record<string, Where> = { family: 'familyName', child: 'childName', event: 'learning', group: 'group', assignment: 'assignment', attendance: 'attendance', classNote: 'classNote' };
const FIELDS: Record<string, [file: string, fields: Record<string, Where>]> = {
  Family: ['src/core/model.ts', { id: TECH, name: 'familyName', mode: 'mode', country: 'country', pinHash: 'pin', pinSalt: 'pin', consentAt: 'consent', heritageCountry: 'country', equipment: 'home', settings: 'settings', updatedAt: TECH }],
  Child: [
    'src/core/model.ts',
    { id: TECH, familyId: TECH, name: 'childName', avatar: 'picture', color: 'picture', birth: 'birth', sex: 'sex', country: 'childCountry', primaryLanguage: 'childCountry', languagesSpoken: 'childCountry', studyLanguages: 'childCountry', educationLevel: 'school', learningEnvironment: 'how', equipment: 'home', outdoorSpace: 'home', supervision: 'how', learnerTypes: 'how', interests: 'wishes', goals: 'wishes', strengths: 'wishes', growingAreas: 'wishes', learningStyles: 'how', physicalNotes: 'physical', health: 'health', areasOff: 'limits', levelOverrides: 'limits', dailyMinutes: 'limits', readAloud: 'limits', lookReached: 'limits', theme: 'limits', themeLocked: 'limits', sprout: 'limits', updatedAt: TECH, deleted: 'marker' },
  ],
  Group: ['src/core/model.ts', { id: TECH, name: 'group', kind: 'group', childIds: 'group', calendar: 'group', updatedAt: TECH, deleted: 'marker' }],
  ClassNote: ['src/core/class-notes.ts', { id: TECH, day: 'classNote', itemId: 'classNote', title: 'classNote', groupId: 'classNote', rows: 'classNote', createdAt: TECH, updatedAt: TECH, deleted: 'marker' }],
  AppState: [
    'src/data/store.ts',
    { version: TECH, family: 'familyName', children: 'childName', events: 'learning', groups: 'group', assignments: 'assignment', keys: 'keyCodes', account: 'signIn', sync: TECH, usage: 'dayPlan', activeChildId: TECH, attendance: 'attendance', attendanceAt: TECH, classNotes: 'classNote', polls: 'polls', questions: 'polls', plans: 'dayPlan' },
  ],
  LessonDevice: ['src/core/lesson-room.ts', { id: 'voter', joinedAt: 'room', paired: 'pairing', label: 'pairing', avatar: 'pairing', theme: 'pairing', childRef: 'pairing', help: 'room', doneStep: 'room' }],
};
/** Keys of the browser's storage. The class session of a tab goes with the tab. */
const DEVICE_KEYS: Record<string, Where> = { 'home-tutor:v1': 'familyName', 'home-tutor:tutoring:v1': 'tutorCopy', 'home-tutor:tutor-notes:v1': 'tutorNote', 'home-tutor:tutor-notes-seen:v1': 'seen', 'home-tutor:voter': 'voter' };

const interfaceFields = (file: string, name: string) => {
  const m = text(file).match(new RegExp(`(?:export )?interface ${name} \\{\\n([\\s\\S]*?)\\n\\}`));
  if (!m) throw new Error(`${file} has no interface ${name}`);
  return [...m[1].matchAll(/^ {2}(\w+)\??:/gm)].map((x) => x[1]);
};

describe('the privacy notice names everything the app stores (D-264)', () => {
  it('has every section on the screen, and every line in all three languages', () => {
    const sections = text('src/app/privacy.tsx').match(/SECTIONS = \[(.*?)\]/)![1].match(/\w+/g)!;
    const bad: string[] = [];
    for (const [k, line] of Object.entries(L))
      LANGS.forEach((l, i) => {
        if (!sections.includes(line[0]) || !UI[l][`privacy.${line[0]}.body`]?.includes(line[i + 1])) bad.push(`${k} ${l}`);
      });
    for (const s of sections) for (const l of LANGS) if (!UI[l][`privacy.${s}.title`] || !UI[l][`privacy.${s}.body`]) bad.push(`${s} ${l}`);
    expect(bad).toEqual([]);
  });
  it('says the same number of lines in each language', () => {
    for (const k of Object.keys(UI.en).filter((x) => /^privacy\..*\.body$/.test(x)))
      for (const l of ['hi', 'gu']) expect([k, l, UI[l][k].split('\n').length]).toEqual([k, l, UI.en[k].split('\n').length]);
  });
  it('lists every table and column of the database', () => {
    const found: Record<string, string[]> = {};
    for (const f of readdirSync(join(root, 'api/migrations')).sort()) {
      const sql = text(`api/migrations/${f}`).replace(/--.*$/gm, '');
      for (const m of sql.matchAll(/CREATE TABLE (?:IF NOT EXISTS )?(\w+) \(([\s\S]*?)\n\);/g)) found[m[1]] = [...m[2].matchAll(/^\s+([a-z_]+) /gm)].map((x) => x[1]);
      for (const m of sql.matchAll(/ALTER TABLE (\w+) ADD COLUMN (\w+)/g)) found[m[1]].push(m[2]);
      expect((sql.match(/CREATE TABLE/g) ?? []).length, f).toBe([...sql.matchAll(/CREATE TABLE (?:IF NOT EXISTS )?(\w+) \(([\s\S]*?)\n\);/g)].length);
    }
    const sorted = (o: Record<string, string[]>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...v].sort()]));
    expect(sorted(found)).toEqual(sorted(Object.fromEntries(Object.entries(TABLES).map(([k, v]) => [k, Object.keys(v)]))));
  });
  it('lists every kind of synced record and every field of the stored models', () => {
    const kinds = text('api/src/index.ts').match(/SYNC_KINDS: RecordKind\[\] = \[(.*?)\]/)![1].match(/\w+/g)!;
    expect(kinds.sort()).toEqual(Object.keys(KINDS).sort());
    for (const [name, [file, fields]] of Object.entries(FIELDS)) expect([name, ...interfaceFields(file, name).sort()]).toEqual([name, ...Object.keys(fields).sort()]);
  });
  it('lists every key of the device storage', () => {
    const keys = new Set<string>();
    for (const f of [...files('src'), ...files('api/src')]) for (const m of text(f).matchAll(/_?KEY = '([^']+)'/g)) keys.add(m[1]);
    keys.delete(text('src/app/teach.tsx').match(/SESSION_KEY = '([^']+)'/)?.[1] ?? '');
    expect([...keys].sort()).toEqual(Object.keys(DEVICE_KEYS).sort());
    // Storage is only used by the files that own those keys.
    const users = files('src').filter((f) => /AsyncStorage\.|localStorage|indexedDB|document\.cookie/.test(text(f)));
    expect(users.sort()).toEqual(['src/data/store.ts', 'src/data/tutor-notes.ts', 'src/data/tutoring.ts', 'src/data/voter.ts']);
  });
  it('gives the times the code uses', () => {
    expect(text('api/src/index.ts')).toContain('const SESSION_DAYS = 90;');
    expect(text('api/src/tutors.ts')).toContain('export const INVITE_DAYS = 7;');
    expect(text('api/src/passkeys.ts')).toContain('const CHALLENGE_MS = 5 * 60_000;');
    expect(text('src/core/classroom-room.ts')).toContain('ROOM_TTL_MS = 12 * 3600_000');
    expect(RATE_LIMIT_KEEP_MS).toBe(24 * 3600_000);
  });
  it('no longer says that no surname is kept', () => {
    expect(UI.en['privacy.notCollect.body']).not.toMatch(/no surnames|no school names/);
    expect(UI.hi['privacy.notCollect.body']).not.toMatch(/सरनेम नहीं|स्कूल के नाम नहीं/);
    expect(UI.gu['privacy.notCollect.body']).not.toMatch(/અટક નહીં|શાળાનાં નામ નહીં/);
  });
});

describe('nothing personal stays behind (D-265)', () => {
  let env: Env;
  beforeEach(() => {
    env = { DB: createTestDb(), PASSWORD_ITERATIONS: '2000' };
  });
  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const res = await handleApi(
      new Request(`http://localhost/api${path}`, { method, headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.46.0.1', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) }),
      env,
    );
    return { status: res.status, body: (await res.json()) as any };
  };
  const signup = async () => (await call('POST', '/auth/signup', { email: 'parent@example.org', password: 'a long family password', consent: true })).body.token as string;

  it('the server blanks a deleted record, also from an older app version', async () => {
    const token = await signup();
    const recs = [
      { kind: 'child', id: 'c1', data: { id: 'c1', familyId: 'f1', name: 'Asha', birth: '2018-04', physicalNotes: 'asthma' } },
      { kind: 'classNote', id: 'n1', data: { id: 'n1', day: '2026-12-01', title: 'Moon class', itemId: 'x', rows: [{ question: 'Who is Asha?', options: ['a'], counts: [1] }] } },
      { kind: 'assignment', id: 'a1', data: { id: 'a1', groupId: 'g1', itemId: 'i-secret', childIds: ['c1'] } },
    ];
    await call('POST', '/sync', { cursor: 0, changes: recs.map((r) => ({ ...r, updatedAt: 1000 })) }, token);
    const r = await call('POST', '/sync', { cursor: 0, changes: recs.map((x) => ({ ...x, updatedAt: 2000, deleted: true, data: { ...x.data, deleted: true } })) }, token);
    expect(r.body.changes).toHaveLength(3);
    expect(r.body.changes.every((c: any) => c.deleted)).toBe(true);
    const rows = await env.DB.prepare('SELECT data FROM records').all<{ data: string }>();
    expect(JSON.stringify(rows.results)).not.toMatch(/Asha|2018-04|asthma|Moon class|i-secret/);
    // The marker still has the shape an older app version checks before it deletes its own copy.
    expect(isClassNote(r.body.changes.find((c: any) => c.kind === 'classNote').data)).toBe(true);
  });
  it('a device that was offline cannot bring back a deleted child or their progress (D-283)', async () => {
    const token = await signup();
    const child = (updatedAt: number, deleted = false) => ({ kind: 'child', id: 'c1', updatedAt, deleted, data: { id: 'c1', name: 'Asha' } });
    const event = (id: string) => ({ kind: 'event', id, updatedAt: 1500, data: { id, childId: 'c1', type: 'question', text: 'Why?' } });
    const ids = async () => (await env.DB.prepare("SELECT id FROM records WHERE kind = 'event' ORDER BY id").all<{ id: string }>()).results.map((x) => x.id);
    await call('POST', '/sync', { cursor: 0, changes: [child(1000), event('e1')] }, token);
    expect(await ids()).toEqual(['e1']);
    await call('POST', '/sync', { cursor: 0, changes: [child(2000, true)] }, token);
    expect((await call('POST', '/sync', { cursor: 0, changes: [event('e2')] }, token)).status).toBe(200);
    expect(await ids()).toEqual([]);
    // Round 50 (D-283): a later edit of the profile does not bring the child back either.
    await call('POST', '/sync', { cursor: 0, changes: [event('e3'), child(3000)] }, token);
    expect(await ids()).toEqual([]);
  });
  it('leaves a live record as it is', () => {
    const r = { kind: 'child' as const, id: 'c1', updatedAt: 1, data: { name: 'Asha' } };
    expect(blankIfDeleted(r)).toBe(r);
  });
  it('a counter goes a day after its window, when the next one starts', async () => {
    const t = 1_800_000_000_000;
    await rateLimit(env.DB, 'signup:10.0.0.9', 5, 3600, t);
    await rateLimit(env.DB, 'login:abc', 5, 900, t + 20 * 3600_000);
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM rate_limits').first<any>()).n).toBe(2);
    await rateLimit(env.DB, 'login:def', 5, 900, t + 26 * 3600_000);
    const left = (await env.DB.prepare('SELECT key FROM rate_limits ORDER BY key').all<{ key: string }>()).results.map((x) => x.key);
    expect(left).toEqual(['login:abc', 'login:def']);
  });
  it('a sign-in that ran out goes at the next sign-in, a live one stays', async () => {
    const token = await signup();
    const a = await env.DB.prepare('SELECT id FROM accounts').first<{ id: string }>();
    await env.DB.prepare('INSERT INTO sessions (token_hash, account_id, created_at, expires_at) VALUES (?, ?, ?, ?)').bind('old', a!.id, 1, 2).run();
    expect((await call('POST', '/auth/login', { email: 'parent@example.org', password: 'a long family password' })).status).toBe(200);
    expect(await env.DB.prepare("SELECT 1 AS x FROM sessions WHERE token_hash = 'old'").first()).toBeNull();
    expect((await call('POST', '/sync', { cursor: 0, changes: [] }, token)).status).toBe(200);
  });
});

describe('every delete asks first (D-266)', () => {
  /** File, the call that deletes, and the question it asks. */
  const ASKS: [string, string, string][] = [
    ['src/app/classroom/notes.tsx', 'saveClassNote({ ...note, deleted: true })', 'classNotes.deleteConfirm'],
    ['src/app/classroom/index.tsx', 'saveAssignment({ ...a, deleted: true })', 'classroom.removeConfirm'],
    ['src/app/classroom/index.tsx', 'deleteGroup(', 'classroom.deleteGroupConfirm'],
    ['src/app/parent/keys/[childId].tsx', 'api.revokeKey(', 'keys.revokeConfirm'],
    ['src/ui/LivePanel.tsx', '.end(room.code', 'live.endConfirm'],
    ['src/app/parent/child/[id].tsx', 'deleteChild(', 'parent.deleteConfirm'],
    ['src/app/parent/child/[id].tsx', 'deleteTutorNote(', 'tutorNotes.deleteConfirm'],
    ['src/app/parent/tutors.tsx', 'api.removeTutor(', 'tutors.removeConfirm'],
    ['src/app/tutoring.tsx', 'deleteOwnNote(', 'tutorNotes.deleteOwnConfirm'],
    ['src/app/account.tsx', 'api.deleteAccount(', 'account.deleteConfirm'],
    ['src/app/account.tsx', 'api.deletePasskey(', 'passkey.removeConfirm'],
    ['src/app/parent/settings.tsx', 'wipeDevice()', 'settings.wipeConfirm'],
  ];
  it.each(ASKS)('%s: %s', (file, call, key) => {
    const s = text(file);
    const at = s.lastIndexOf(call);
    expect(at, call).toBeGreaterThan(0);
    const before = s.slice(Math.max(0, at - 420), at);
    expect(before).toContain(`confirmAsync(t('${key}'`);
    for (const l of LANGS) expect(UI[l][key]?.trim(), `${l} ${key}`).toBeTruthy();
  });
  it('no screen deletes a record without a line in the list above', () => {
    const calls = /deleted: true|\bdelete(Child|Group|Account|Passkey|TutorNote|OwnNote)\(|removeTutor\(|revokeKey\(|wipeDevice\(/g;
    const found = [...files('src/app'), ...files('src/ui')].flatMap((f) => [...text(f).matchAll(calls)].map(() => f));
    expect(found.sort()).toEqual(ASKS.filter((a) => a[0] !== 'src/ui/LivePanel.tsx').map((a) => a[0]).concat('src/app/account.tsx').sort());
  });
});

describe('small things for children under five (D-268)', () => {
  const src = readSources(root);
  const SMALL = /\b(coins?|(?<!sound )buttons|beads|dried beans?|dry beans?|dry pasta|pebbles|marbles|counters|paper clips?|grapes)\b/i;
  const LINE = /chok|swallow|out of (the )?mouth|in (the|their|your) mouth|away from (the |your )?mouth|too big to|cuts? (each|them|it)( one)? lengthways/i;
  it('every item and lesson for ages 3 to 5 that offers one shows a choking line', () => {
    const bad = src.packs
      .flatMap((p) => p.items)
      .filter((i) => i.ageBands.includes('3-5') && !i.smallThings)
      .filter((i) => SMALL.test(JSON.stringify([i.steps, i.homeObjects, i.versions, i.substitutions, i.learn?.young])) && !LINE.test(JSON.stringify([i.safety, i.adultNote, i.steps, i.learn?.young])))
      .map((i) => i.id);
    expect(bad).toEqual([]);
  });
  it('the ladder steps too', () => {
    const bad = src.ladders.flatMap((l) => l.steps).filter((s) => s.band === '3-5' && !s.smallThings && SMALL.test(JSON.stringify([s.teach, s.say, s.probe])) && !LINE.test(s.teach)).map((s) => s.id);
    expect(bad).toEqual([]);
  });
  it('uses only the three kinds, and the line is there in every language', () => {
    const kinds = new Set([...src.packs.flatMap((p) => p.items), ...src.ladders.flatMap((l) => l.steps)].map((x) => x.smallThings).filter(Boolean));
    expect([...kinds].sort()).toEqual(['both', 'food', 'things']);
    for (const l of LANGS) for (const k of ['safety.smallThings', 'safety.smallFood']) expect(UI[l][k]?.trim()).toBeTruthy();
    for (const f of ['src/app/learn/[childId]/item/[itemId].tsx', 'src/app/teach.tsx', 'src/ui/LadderView.tsx']) expect(text(f)).toContain('<SmallThingsNote kind=');
  });
  it('the fridge magnet of the science book is a large one, kept out of the mouth', () => {
    expect(text('content/course/science-3-5.json')).toContain('a small magnet is very dangerous if swallowed');
    expect(text('content/i18n/course/hi-science-3-5.json')).toContain('छोटा चुंबक निगल लिया जाए');
    expect(text('content/i18n/course/gu-science-3-5.json')).toContain('નાનું ચુંબક ગળી જવાય');
  });
});

describe('book facts (D-267)', () => {
  type B = { id: string; title: string; author: string; year: number; band: string; verify: { isbn?: string } };
  const books = JSON.parse(text('content/books.json')) as B[];
  const by = new Map(books.map((b) => [b.id, b]));
  it('every ISBN is a real ISBN-13', () => {
    const sum = (s: string) => [...s].reduce((n, c, i) => n + Number(c) * (i % 2 ? 3 : 1), 0) % 10;
    expect(books.filter((b) => b.verify.isbn && !(/^97[89]\d{10}$/.test(b.verify.isbn) && sum(b.verify.isbn) === 0)).map((b) => `${b.id} ${b.verify.isbn}`)).toEqual([]);
  });
  it('no two different books share an ISBN', () => {
    const seen = new Map<string, string>();
    const bad: string[] = [];
    for (const b of books) {
      const i = b.verify.isbn;
      if (i && seen.has(i) && seen.get(i) !== b.title) bad.push(b.id);
      if (i) seen.set(i, b.title);
    }
    expect(bad).toEqual([]);
    expect(by.get('the-boy-who-harnessed-the-wind-picture-book')!.verify.isbn).toBe('9780803735118');
  });
  it('gives the year of the first publication', () => {
    const years: Record<string, number> = { 'diary-of-a-young-girl': 1947, 'treasure-island': 1883, 'pather-panchali': 1929, godaan: 1936, untouchable: 1935, 'jungle-book': 1894, 'i-am-malala': 2013, 'kon-tiki': 1948, 'everyone-poops': 1977, 'house-on-mango-street': 1984 };
    for (const [id, y] of Object.entries(years)) expect([id, by.get(id)?.year]).toEqual([id, y]);
  });
  it('names an author one way, and every book has its source on record', () => {
    expect(books.filter((b) => /Sudha Murti|Rasipuram|Bibhūti/.test(b.author)).map((b) => b.id)).toEqual([]);
    const rec = text('docs/research/books-r46.md');
    expect(books.filter((b) => !new RegExp(`^\\| ${b.id} \\| ${b.year} \\| (yes|not settled) \\| \\S+`, 'm').test(rec)).map((b) => b.id)).toEqual([]);
  });
});
