/**
 * Home Tutor content schema.
 *
 * Every content pack lives in content/areas/<area>.json (one file per learning area)
 * and is checked by scripts/validate-content.ts. The build fails on missing safety
 * ratings, sources, age bands or material substitutions.
 */

/** The 17 learning areas from brief section 1. */
export const AREA_IDS = [
  'core-academics',
  'life-skills',
  'physical-education',
  'health',
  'first-aid',
  'nature-animals',
  'civics-social',
  'financial-literacy',
  'technology-ai',
  'languages',
  'arts-creativity',
  'philosophy-worldviews',
  'environment',
  'careers',
  'special-interests',
  'projects',
  'independent-learning',
] as const;
export type AreaId = (typeof AREA_IDS)[number];

export const AGE_BANDS = ['3-5', '6-8', '9-11', '12-14', '15-17'] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

/** Brief section 38: GREEN independent, AMBER adult supervision, RED professional supervision/training. */
export type SafetyRating = 'green' | 'amber' | 'red';

export type ItemKind = 'lesson' | 'activity' | 'simulation' | 'project' | 'world-project';

/** Health modules are OFF by default and switched on per child by the parent (owner decision 4). */
export type HealthModule =
  | 'body-basics' // body parts, hygiene, privacy, safe/unsafe touch, asking for help (all children)
  | 'growing-up-girl' // pre-puberty + puberty, female pathway
  | 'growing-up-boy' // pre-puberty + puberty, male pathway
  | 'adolescent-health'; // consent, relationships, check-ups, talking to a doctor

export interface Source {
  title: string;
  publisher: string; // e.g. "World Health Organization", "NHS", "UNESCO", "IFRC", "Red Cross"
  url: string; // https:// link to the public page
}

export interface ProjectVersion {
  /** What it costs in plain words, e.g. "Free", "Under 5 USD". */
  cost: string;
  materials: string[];
  description: string;
}

export interface Substitution {
  instead: string; // the recommended equipment
  use: string; // what a family can use if it is unavailable
}

export interface CheckQuestion {
  question: string;
  options: string[]; // 2-4 short options
  answer: number; // index into options
  explain: string; // shown after answering, kind wording
}

export interface SimulationOption {
  text: string;
  correct: boolean;
  feedback: string;
}
export interface SimulationStep {
  prompt: string;
  options: SimulationOption[]; // 2-4 options, at least one correct
}

export interface ContentItem {
  /** Unique, kebab-case, prefixed by a short area tag, e.g. "life-fix-leaking-sink". */
  id: string;
  kind: ItemKind;
  area: AreaId;
  /** Subject inside the area, e.g. "mathematics", "plumbing", "swimming". Used for the learning map. */
  subject: string;
  title: string;
  emoji: string;
  ageBands: AgeBand[]; // at least one
  /** Learning level 1-10, independent of age (brief section 24). */
  level: number;
  minutes: number;
  /** Child-facing summary, short and plain. */
  summary: string;
  /** Step-by-step instructions the child (with an adult if needed) follows. */
  steps: string[];
  /** True for anything done with hands, body, tools, food, animals, water, fire, electricity, vehicles. */
  practical: boolean;
  /** Required when practical, and for every simulation/project. */
  safety?: {
    rating: SafetyRating;
    hazards: string[];
    notes: string;
  };
  /** Required when practical or kind is project/world-project (brief section 36). */
  versions?: {
    basic: ProjectVersion;
    better: ProjectVersion;
    advanced: ProjectVersion;
  };
  /** Required (at least one) when practical (brief section 37). */
  substitutions?: Substitution[];
  /** Required for health, first-aid and any amber/red item. */
  sources?: Source[];
  /** Competency ids (Life Competency Passport) this item builds evidence for. */
  competencies: string[];
  /** Skill tree nodes this item advances: { tree: skill tree id, node: node id }. */
  skills: { tree: string; node: string }[];
  /** Interest tags, lowercase, e.g. "animals", "horses", "bicycles", "cooking", "space". */
  interests: string[];
  /** Vocabulary concept keys woven in for a study language (brief section 18), e.g. "numbers", "fruit". */
  languageHooks?: string[];
  /** Subjects this item connects to (cross-curricular), e.g. ["mathematics", "nutrition"]. */
  connects?: string[];
  check?: CheckQuestion[];
  /** Required when kind is simulation (brief section 28). */
  simulation?: { scenario: string; steps: SimulationStep[] };
  /** Gated health content; only shown when the parent switches that module on. */
  healthModule?: HealthModule;
  /** Health/puberty content must carry 'awaiting-medical-review' until a professional signs it off. */
  reviewStatus?: 'awaiting-medical-review' | 'reviewed';
  /** For first aid, swimming, martial arts, etc.: what real-world training/certification is needed. */
  certificationNote?: string;
  /** Short note for the supervising adult. */
  adultNote?: string;
  /** Round 46 (D-268): offers a child under five coins, beads, beans or other small things, or whole grapes: the app shows the choking line. */
  smallThings?: SmallThings;
  /** Curriculum milestone id from content/curriculum/spine.json (round 4, D-060). Required for core subjects. */
  milestone?: string;
  /** How the item opens (D-061): a game, a story, a puzzle, a challenge or a real object at home. */
  hook?: { kind: HookKind; text: string };
  /** Everyday things found at home that the item uses. */
  homeObjects?: string[];
  /** Real-world context for older bands, e.g. shopping, cooking, sport, money, building, coding. */
  realWorld?: string;
  /** A small in-app game or simulation (src/games), lazy-loaded (D-062). */
  game?: { id: GameId; params?: Record<string, string | number | boolean> };
  /** ISO 3166-1 alpha-2 codes this item is native to (D-063); absent means it suits every country. */
  countries?: string[];
  /** Round 5 (D-072): a LEARN IT lesson for a ladder step, with a young and an older framing. */
  learn?: LearnIt;
}

export type HookKind = 'game' | 'story' | 'puzzle' | 'challenge' | 'object';
export const HOOK_KINDS: HookKind[] = ['game', 'story', 'puzzle', 'challenge', 'object'];

/** The in-app games and simulations (round 4). Every id has a lazy component in src/games. */
export const GAME_IDS = [
  'number-line',
  'times-race',
  'fraction-pizza',
  'balance-scale',
  'circuit-builder',
  'states-slider',
  'light-shadows',
  'food-chain',
  'graph-plotter',
  'place-value',
  'clock',
  'shop-change',
  'shape-sorter',
  'spinner',
  'word-builder',
  'timeline-sort',
  'compass-map',
  'plant-grow',
  'sentence-fix',
  'robot-path',
] as const;
export type GameId = (typeof GAME_IDS)[number];

/** The six core subjects shown as first-class tiles (round 4). */
export const CORE_SUBJECTS = ['mathematics', 'science', 'reading', 'writing', 'history', 'geography'] as const;
export type CoreSubject = (typeof CORE_SUBJECTS)[number];

export interface Milestone {
  id: string;
  subject: CoreSubject;
  band: AgeBand;
  title: string;
  node: { tree: string; node: string };
  frameworks: string[];
}
export interface CurriculumSpine {
  note: string;
  subjects: { id: CoreSubject; title: string; emoji: string }[];
  milestones: Milestone[];
}

export interface SkillTreeNode {
  id: string;
  title: string;
  description: string;
}
export interface SkillTree {
  id: string; // e.g. "plumbing"
  area: AreaId;
  title: string;
  emoji: string;
  /** Ordered from first to last (brief section 26). */
  nodes: SkillTreeNode[];
}

/** Brief section 40 groups for the Life Competency Passport. */
export const COMPETENCY_GROUPS = [
  'academic',
  'life',
  'physical',
  'emergency',
  'digital',
  'global',
  'intellectual',
  'practical',
  'personal',
] as const;
export type CompetencyGroup = (typeof COMPETENCY_GROUPS)[number];

export interface Competency {
  id: string; // e.g. "cook-10-meals"
  area: AreaId;
  group: CompetencyGroup;
  title: string; // "Can cook 10 meals"
  emoji: string;
  /** How many pieces of evidence reach the target, e.g. 10 meals. Default 1. */
  target?: number;
  /** True when the real-world version needs a certificate from an accredited course (e.g. CPR). */
  needsCertification?: boolean;
}

export interface PathwayStep {
  title: string;
  area: AreaId;
  subject: string;
  description: string;
  itemIds?: string[];
}
/** Interest pathway (brief, horse and bicycle examples). */
export interface Pathway {
  id: string;
  interest: string; // matches interest tags
  title: string;
  emoji: string;
  ageBands: AgeBand[];
  steps: PathwayStep[];
}

export interface AreaPack {
  area: AreaId;
  title: string;
  emoji: string;
  description: string;
  skillTrees: SkillTree[];
  competencies: Competency[];
  items: ContentItem[];
  pathways?: Pathway[];
}

/** Areas whose every item must cite sources. */
export const SOURCE_REQUIRED_AREAS: AreaId[] = ['health', 'first-aid'];

export interface EmergencyNumber {
  countryCode: string; // ISO 3166-1 alpha-2
  country: string;
  general?: string;
  police?: string;
  ambulance?: string;
  fire?: string;
  source: Source;
  verified: boolean;
  note?: string;
}

export interface Career {
  id: string;
  family: string;
  title: string;
  emoji: string;
  description: string;
  ageBands: AgeBand[];
  tryAtHome: string[];
  /** Round 47 (D-268): something to try offers coins, beans or other small things: the card shows the choking line to a child under six. */
  smallThings?: SmallThings;
  subjects: string[];
  interests: string[];
}

/** Vocabulary pack for a study language (brief sections 18-19). */
export interface VocabPack {
  language: string; // BCP-47, e.g. "ja"
  name: string; // English name
  nativeName: string;
  ttsLang: string; // e.g. "ja-JP"
  rtl?: boolean;
  concepts: Record<string, { en: string; word: string; romanised?: string }[]>;
}

/** Reading list (round 3, D-053). Real books only: each one is verified in a library catalogue. */
export interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
  /** Round 48 (D-277): a work from antiquity. `year` is then only that of one edition, and no screen shows it. */
  ancient?: boolean;
  band: AgeBand;
  type: 'fiction' | 'non-fiction';
  genre: string;
  interests: string[];
  areas: AreaId[];
  why: string;
  contentNotes?: string;
  origin?: string;
  classic?: boolean;
  /** UI/reading languages with a known edition, e.g. en, hi, gu. */
  languages?: string[];
  /** ISO alpha-2 codes the book is native to: the author's country and where it is set (D-064). */
  countries?: string[];
  /** Open Library first; a national library or publisher page only when Open Library lacks it. */
  verify:
    | { source: 'openlibrary'; workKey: string; isbn?: string; olTitle?: string; olAuthors?: string[]; olYear?: number }
    | { source: 'library' | 'publisher'; url: string; isbn?: string };
  /** Free and legal to read online (public domain or openly licensed). */
  freeRead?: { url: string; source: string; licence: string };
}

/** Openly licensed photo, self-hosted on the Worker assets (round 3, D-052). */
export interface Photo {
  id: string;
  title: string;
  alt: string;
  areas: AreaId[];
  /** Content ids it illustrates: items, skill trees, pathways or careers. */
  links: string[];
  tags: string[];
  width: number;
  height: number;
  bytes: number;
  thumbBytes: number;
  /** Round 4 (goal 2d): the picture style, used to match the look of each age band. Default photo. */
  style?: 'photo' | 'illustration' | 'diagram' | 'chart' | 'map';
  credit: {
    title: string;
    author: string;
    authorUrl?: string;
    sourceUrl: string;
    licence: string;
    licenceUrl: string;
    provider: string;
    changes: string;
  };
}

/**
 * Foundations first (round 5, D-072): a ladder of small steps per core subject, from the very first
 * idea. Every step names the steps it needs first, the milestone and skill-tree node it serves, and
 * the LEARN IT lessons that teach it from zero.
 */
export interface LadderProbe extends CheckQuestion {
  /** The adult watches the learner do something and taps what happened (e.g. "Write the letter a"). */
  observe?: boolean;
}
export interface LadderStep {
  /** Kebab-case, subject prefix: mf- maths, rf- reading, wf- writing, sf- science, hf- history, gf- geography. */
  id: string;
  title: string;
  /** The idea in plain words, for the adult and the older learner. */
  idea: string;
  /** The band where most children meet this step; age never decides the step (D-072). */
  band: AgeBand;
  /** Steps that must be secure first. */
  needs: string[];
  words: string[];
  mistakes: string[];
  milestone: string;
  node: { tree: string; node: string };
  /** Round 46 (D-268): offers a child under five coins, beads, beans or other small things, or whole grapes: the app shows the choking line. */
  smallThings?: SmallThings;
  /** For the parent and the tutor: how to teach this step and what to say. */
  teach: string;
  say: string[];
  /** One starting-check question for this step (done with the adult). */
  probe: LadderProbe;
  /** LEARN IT lesson ids (at least one). */
  lessons: string[];
  /** Practice items or games (at least one): existing item ids or LEARN IT lessons that open a game. */
  practice: string[];
}
export interface Ladder {
  subject: CoreSubject;
  note?: string;
  steps: LadderStep[];
}

/** What a young child could choke on: small things, round food such as grapes, or both. */
export type SmallThings = 'things' | 'food' | 'both';

/** One framing of a LEARN IT lesson: concrete, pictorial, abstract, then a worked example and checks. */
export interface LearnFraming {
  title: string;
  summary: string;
  /** Hook: why it matters. */
  why: string;
  /** See it with real things at home. */
  see: string;
  /** Draw it. */
  draw: string;
  /** Write it with numbers, letters or symbols. */
  write: string;
  example: { problem: string; steps: string[]; answer: string };
  together: CheckQuestion;
  alone: CheckQuestion[];
  /** Short mastery check (4 questions; 3 right is secure). */
  check: CheckQuestion[];
}
export interface LearnIt {
  step: string;
  /** Ages 3-8: playful. */
  young: LearnFraming;
  /** Ages 9-17 and adults: grown-up examples (money, sport, cooking, phone battery, travel). */
  older: LearnFraming;
  /** A different way to explain it, shown after the learner went one step back (D-072). */
  another: string;
}
/** A LEARN IT lesson as written in content/curriculum/foundations/<subject>.json; expanded into a ContentItem at build time. */
export interface FoundationLesson {
  id: string;
  step: string;
  emoji: string;
  level: number;
  minutes: number;
  hookKind: HookKind;
  homeObjects: string[];
  interests: string[];
  adultNote: string;
  /** Round 46 (D-268): offers a child under five coins, beads, beans or other small things, or whole grapes: the app shows the choking line. */
  smallThings?: SmallThings;
  /** Round 6: real-world context (required for 12-17 maths and science lessons, like items). */
  realWorld?: string;
  game?: { id: GameId; params?: Record<string, string | number | boolean> };
  young: LearnFraming;
  older: LearnFraming;
  another: string;
}

// ---------------------------------------------------------------------------------------------
// Round 23 (D-166, owner): the class book. Each core subject has one book per age band: chapters in
// school order, chosen from what strong school boards teach at that age (docs/SYLLABUS.md). A written
// chapter has 2-5 lessons that TEACH first (pages with board notes, worked examples, a question done
// together) before any practice, a points-to-remember box, a tutor script for a parent who is not a
// teacher, and a chapter test. A planned chapter shows its plan and the steps that already teach it.
// ---------------------------------------------------------------------------------------------

/** Subjects that have a class book (reading and writing keep their ladders for now). */
export const COURSE_SUBJECTS = ['mathematics', 'science', 'history', 'geography'] as const;
export type CourseSubject = (typeof COURSE_SUBJECTS)[number];

/** One page of a lesson: a short explanation the child reads (or the adult reads aloud), with board notes. */
export interface CoursePage {
  heading: string;
  /** 40-180 words, plain sentences. */
  text: string;
  /** What a teacher would write on the board: a rule, a formula, a labelled list, a worked line (1-6 short lines). */
  board?: string[];
  /** An optional do-you-follow question at the end of the page (practice only, nothing recorded). */
  check?: CheckQuestion;
}

export interface CourseExample {
  /** The problem, a source or a case. */
  problem: string;
  steps: string[];
  answer: string;
}

/** The tutor's script: what to get ready, what to say and do in order, the usual mistakes and what to do if stuck. */
export interface TutorScript {
  prepare: string;
  steps: string[];
  mistakes: string[];
  ifStuck: string;
  stretch: string;
}

export interface CourseActivity {
  title: string;
  materials: string[];
  steps: string[];
  /** A safety line when anything could hurt (heat, sharp, small parts, outdoors, chemicals). */
  safety?: string;
}

export interface CourseLesson {
  /** <chapter id>-l<n>, e.g. ma-911-c03-l2. */
  id: string;
  title: string;
  minutes: number;
  /** By the end you can ... (one sentence). */
  goal: string;
  /** A real-world opener: why this matters. */
  hook: string;
  /** Remember the step before (a question on what the child should already know). */
  warmUp?: CheckQuestion;
  /** The learning: 3-6 pages. */
  pages: CoursePage[];
  /** 2-3 worked examples (a source or case study in history and geography). */
  examples: CourseExample[];
  /** 1-2 questions done together with the adult. */
  together: CheckQuestion[];
  /** 5-8 questions on your own, easy to harder, each with an explanation. */
  practice: CheckQuestion[];
  /** Points to remember: 3-6 short lines, like a textbook summary box. */
  remember: string[];
  activity?: CourseActivity;
  tutor: TutorScript;
}

export interface CourseKeyWord {
  word: string;
  meaning: string;
}

export interface CourseBoardRef {
  board: string;
  where: string;
  url: string;
}

export interface CourseChapter {
  /** <prefix>-<band digits>-c<nn>, e.g. sc-1214-c04. */
  id: string;
  n: number;
  title: string;
  bigIdea: string;
  /** You will learn to ... (learning objectives). */
  learn: string[];
  /** Lesson titles from the syllabus (the plan; written chapters have the same titles in `lessons`). */
  plan: string[];
  words: CourseKeyWord[];
  /** Which school boards teach this at about this age (our own summary, with the source). */
  boards: CourseBoardRef[];
  /** Earlier chapters this one builds on (any band). */
  needs: string[];
  /** Existing ladder steps that teach part of it (practice and LEARN IT lessons). */
  steps: string[];
  hardPart: string;
  teachTip: string;
  /** "Your country" chapters are filled with the family's country items. */
  country?: boolean;
  /** Written chapters only. */
  lessons?: CourseLesson[];
  /** Written chapters only: 8-10 questions; 70% or more passes the chapter. */
  test?: CheckQuestion[];
  /**
   * Round 25 (D-174): the served book is split. Its contents file gives a written chapter this outline
   * instead of `lessons` and `test`; the chapter's part (its full lessons and test) loads when the
   * chapter or one of its lessons opens. The source books in content/course keep everything in one file.
   */
  outline?: ChapterOutline;
}

/** Round 25 (D-174): what the contents of a split book say about a written chapter's lessons. */
export interface LessonOutline {
  id: string;
  title: string;
  minutes: number;
  goal: string;
}

export interface ChapterOutline {
  lessons: LessonOutline[];
  /** The number of chapter-test questions. */
  test: number;
}

/** Round 25 (D-174): one written chapter's part of a split book: /content/course/<book>/<chapter id>.json. */
export interface CourseChapterPart {
  id: string;
  lessons: CourseLesson[];
  test: CheckQuestion[];
}

export interface CourseBook {
  subject: CourseSubject;
  band: AgeBand;
  /** A short introduction for the adult: what this year covers and how to use the book. */
  intro: string;
  chapters: CourseChapter[];
}
