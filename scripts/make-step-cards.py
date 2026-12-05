"""Round 7 (D-098): original CC0 step cards for LEARN IT lessons that have no photo or diagram yet.
Each card is drawn from the step's own data: subject and band, the big idea, the key words, one
common mistake to watch out for and one question to ask. Run from the repo root:
  python3 scripts/make-step-cards.py            writes public/photos/card-<step>.webp (+ -thumb) and adds them to content/photos.json
The step's practice items without a picture link to the same card."""
import json, glob, os, re, textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n, b=False): return ImageFont.truetype(FB if b else F, n)
INK = (40, 44, 52); BG = (252, 250, 245); WHITE = (255, 255, 255)
SUBJ = {
    'mathematics': ((52, 120, 198), (220, 234, 250), 'MATHS'),
    'science': ((60, 140, 90), (222, 243, 228), 'SCIENCE'),
    'reading': ((130, 90, 180), (236, 228, 248), 'READING'),
    'writing': ((200, 95, 60), (253, 232, 222), 'WRITING'),
    'history': ((150, 105, 40), (246, 236, 214), 'HISTORY'),
    'geography': ((30, 130, 150), (214, 240, 244), 'GEOGRAPHY'),
}
ORANGE = (220, 120, 30); ORANGE_SOFT = (253, 236, 214); BLUE = (52, 120, 198); BLUE_SOFT = (220, 234, 250)

def clean(s):
    s = s.replace('{curName}', 'money').replace('{cur}', 'coins').replace('{country}', 'your country')
    return re.sub(r'\s+', ' ', s).strip()

def first_sentence(s):
    m = re.match(r'(.+?[.!?])(\s|$)', s)
    return m.group(1) if m else s

def wrap(d, s, f, width):
    words, lines, cur = s.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= width: cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def fit(d, s, width, max_lines, sizes, bold=False):
    for n in sizes:
        f = font(n, bold); ls = wrap(d, s, f, width)
        if len(ls) <= max_lines: return f, ls
    f = font(sizes[-1], bold); ls = wrap(d, s, f, width)[:max_lines]
    ls[-1] = ls[-1].rstrip('.,;:') + '…'
    return f, ls

def text_block(d, x, y, lines, f, fill=INK, gap=6):
    for i, ln in enumerate(lines): d.text((x, y + i * (f.size + gap)), ln, font=f, fill=fill)
    return y + len(lines) * (f.size + gap)

def card(step, subject):
    dark, soft, label = SUBJ[subject]
    im = Image.new('RGB', (800, 600), BG); d = ImageDraw.Draw(im)
    # Header
    d.rectangle([0, 0, 800, 118], fill=dark)
    d.text((32, 18), f"{label}  ·  AGES {step['band']}  ·  STEP CARD", font=font(17, True), fill=WHITE)
    ft, tl = fit(d, clean(step['title']), 736, 1, [34, 30], True)
    if tl[-1].endswith('…'): ft, tl = fit(d, clean(step['title']), 736, 2, [27, 24], True)
    text_block(d, 32, 48 if len(tl) == 2 else 58, tl, ft, WHITE, 3)
    # Big idea
    d.rounded_rectangle([24, 136, 776, 300], 16, fill=WHITE, outline=dark, width=3)
    d.text((44, 148), 'Big idea', font=font(18, True), fill=dark)
    idea = clean(step['idea']); one = first_sentence(idea); two = first_sentence(idea[len(one):].strip())
    fi, il = fit(d, (one + ' ' + two).strip(), 700, 4, [24, 22, 20])
    if il[-1].endswith('…'): fi, il = fit(d, one, 700, 4, [24, 22, 20, 18])
    text_block(d, 44, 178, il, fi)
    # Key words as pills
    d.text((28, 312), 'Key words', font=font(18, True), fill=dark)
    x, y = 28, 340; fk = font(18, True)
    for w in step['words'][:10]:
        w = clean(w); tw = d.textlength(w, font=fk) + 28
        if x + tw > 776:
            x, y = 28, y + 40
            if y > 380: break
        d.rounded_rectangle([x, y, x + tw, y + 32], 16, fill=soft, outline=dark, width=2)
        d.text((x + 14, y + 6), w, font=fk, fill=INK); x += tw + 10
    # Watch out and Ask
    top = 430
    mistake = next((m for m in step['mistakes'] if '{' not in m), step['mistakes'][0])
    ask = next((q for q in step['say'] if '{' not in q), step['say'][0])
    for (x0, x1, col, sc, head, body) in [(24, 392, ORANGE, ORANGE_SOFT, 'Watch out', clean(mistake)), (408, 776, BLUE, BLUE_SOFT, 'Try saying', clean(ask))]:
        d.rounded_rectangle([x0, top, x1, 584], 14, fill=sc, outline=col, width=3)
        d.text((x0 + 16, top + 10), head, font=font(18, True), fill=col)
        fb, bl = fit(d, body, x1 - x0 - 32, 4, [20, 18, 16])
        text_block(d, x0 + 16, top + 40, bl, fb, INK, 5)
    return im

def save(im, path, maxb, q0=82, lossless=False):
    if lossless:
        im.save(path, 'WEBP', lossless=True, method=6)
        if os.path.getsize(path) <= maxb: return
    for q in range(q0, 20, -6):
        im.save(path, 'WEBP', quality=q, method=6)
        if os.path.getsize(path) <= maxb: return
    raise SystemExit(f'{path} too large')

def main():
    photos_p = os.path.join(ROOT, 'content', 'photos.json')
    photos = json.load(open(photos_p, encoding='utf-8'))
    linked = {l for p in photos for l in p['links']}
    core_items = {}
    for f in glob.glob(os.path.join(ROOT, 'content', 'curriculum', '*.json')):
        if f.endswith('spine.json'): continue
        for it in json.load(open(f, encoding='utf-8')).get('items', []): core_items[it['id']] = it
    out = os.path.join(ROOT, 'public', 'photos'); made = 0; extra = 0
    for lf in sorted(glob.glob(os.path.join(ROOT, 'content', 'curriculum', 'ladders', '*.json'))):
        ladder = json.load(open(lf, encoding='utf-8')); subject = ladder['subject']
        for s in ladder['steps']:
            card_photo = next((p for p in photos if p['id'] == 'card-' + s['id']), None)
            if card_photo:
                # Re-run: link practice items added since the card was drawn.
                for p in s['practice']:
                    if p in core_items and p not in linked: card_photo['links'].append(p); linked.add(p); extra += 1
                continue
            if any(l in linked for l in s['lessons']): continue
            pid = 'card-' + s['id']
            im = card(s, subject)
            save(im, os.path.join(out, pid + '.webp'), 61_440, lossless=True)
            th = im.resize((320, 240), Image.LANCZOS); save(th, os.path.join(out, pid + '-thumb.webp'), 16_384, q0=72)
            links = list(s['lessons'])
            for p in s['practice']:
                if p in core_items and p not in linked and p not in links: links.append(p); extra += 1
            linked.update(links)
            title = f"Step card: {clean(s['title'])}"
            photos.append({
                'id': pid, 'title': title,
                'alt': f"Step card for {clean(s['title'])}: the big idea, the key words {', '.join(clean(w) for w in s['words'][:6])}, one common mistake to watch out for and something to say while teaching.",
                'areas': ['core-academics'], 'links': links, 'tags': [subject], 'width': 800, 'height': 600,
                'bytes': os.path.getsize(os.path.join(out, pid + '.webp')), 'thumbBytes': os.path.getsize(os.path.join(out, pid + '-thumb.webp')),
                'style': 'diagram',
                'credit': {'title': title, 'author': 'Home Tutor project', 'sourceUrl': f'https://home-tutor.german-journey.workers.dev/photos/{pid}.webp',
                           'licence': 'CC0 1.0', 'licenceUrl': 'https://creativecommons.org/publicdomain/zero/1.0/', 'provider': 'Home Tutor (original diagram)',
                           'changes': 'Drawn for Home Tutor with scripts/make-step-cards.py from the ladder step; no changes'},
            })
            made += 1
    open(photos_p, 'w', encoding='utf-8').write(json.dumps(photos, ensure_ascii=False, indent=2) + '\n')
    print(f'{made} step cards, {extra} practice items linked too')

if __name__ == '__main__':
    main()
