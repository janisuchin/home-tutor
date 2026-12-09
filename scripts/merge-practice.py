"""Round 7 (D-097): merge new practice items into content/curriculum/<subject>.json and add each as a
practice item of its ladder step. Input: a JSON array of items, each with "_step" (removed on merge).
Run: python3 scripts/merge-practice.py <new.json> [...]"""
import json, sys, glob, os

ROOT = os.path.join(os.path.dirname(__file__), '..')
SUBJECT_FILE = {'science': 'science', 'history': 'history', 'geography': 'geography', 'reading': 'reading', 'writing': 'writing', 'mathematics': 'mathematics'}

def load(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)

def save(p, d):
    with open(p, 'w', encoding='utf-8') as f:
        f.write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')

existing = set()
for f in glob.glob(os.path.join(ROOT, 'content', '**', '*.json'), recursive=True):
    try:
        d = load(f)
    except Exception:
        continue
    for key in ('items', 'lessons'):
        if isinstance(d, dict) and isinstance(d.get(key), list):
            existing.update(x.get('id') for x in d[key] if isinstance(x, dict))

for path in sys.argv[1:]:
    new = load(path)
    by_subject = {}
    for it in new:
        by_subject.setdefault(it['subject'], []).append(it)
    for subject, items in by_subject.items():
        # Round 12: a subject's ladder may be split over <subject>.json, <subject>-2.json and so on (maths).
        ladder_ps = sorted(glob.glob(os.path.join(ROOT, 'content', 'curriculum', 'ladders', f'{subject}.json')) + glob.glob(os.path.join(ROOT, 'content', 'curriculum', 'ladders', f'{subject}-*.json')))
        items_p = os.path.join(ROOT, 'content', 'curriculum', f'{SUBJECT_FILE[subject]}.json')
        ladders, data = {p: load(p) for p in ladder_ps}, load(items_p)
        steps = {s['id']: s for l in ladders.values() for s in l['steps']}
        for it in items:
            sid = it.pop('_step')
            s = steps[sid]
            if it['id'] in existing:
                sys.exit(f"duplicate id {it['id']}")
            assert it['milestone'] == s['milestone'], (it['id'], it['milestone'], s['milestone'])
            assert it['ageBands'] == [s['band']], it['id']
            assert any(k == s['node'] for k in it['skills']), it['id']
            data['items'].append(it)
            s['practice'].append(it['id'])
            existing.add(it['id'])
        save(items_p, data)
        for p, l in ladders.items():
            save(p, l)
        print(subject, len(items))
