"""Original diagrams for Home Tutor (round 6, D-085), CC0. Run: python3 scripts/make-diagrams.py <out-folder> (writes PNGs; the WebP files in public/photos were made from them)."""
import math, sys, os
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n, b=False): return ImageFont.truetype(FB if b else F, n)
INK = (40, 44, 52); BLUE = (52, 120, 198); GREEN = (60, 150, 90); ORANGE = (230, 130, 40); RED = (205, 70, 70); PURPLE = (130, 90, 180)
SOFT = {'blue': (220, 234, 250), 'green': (222, 243, 228), 'orange': (253, 236, 214), 'purple': (236, 228, 248), 'yellow': (255, 246, 205), 'grey': (236, 238, 241)}
BG = (252, 250, 245)

def canvas(w=800, h=600):
    im = Image.new('RGB', (w, h), BG); return im, ImageDraw.Draw(im)
def ctext(d, xy, s, f, fill=INK):
    x, y = xy; b = d.textbbox((0, 0), s, font=f); d.text((x - (b[2] - b[0]) / 2, y - (b[3] - b[1]) / 2 - b[1]), s, font=f, fill=fill)
def box(d, x, y, w, h, s, fill, outline=INK, f=None, r=14):
    d.rounded_rectangle([x, y, x + w, y + h], r, fill=fill, outline=outline, width=3)
    lines = s.split('\n'); f = f or font(22, True); lh = f.size + 6
    for i, ln in enumerate(lines): ctext(d, (x + w / 2, y + h / 2 + (i - (len(lines) - 1) / 2) * lh), ln, f)
def arrow(d, a, b, fill=INK, w=4, head=14):
    d.line([a, b], fill=fill, width=w)
    ang = math.atan2(b[1] - a[1], b[0] - a[0])
    p1 = (b[0] - head * math.cos(ang - 0.45), b[1] - head * math.sin(ang - 0.45)); p2 = (b[0] - head * math.cos(ang + 0.45), b[1] - head * math.sin(ang + 0.45))
    d.polygon([b, p1, p2], fill=fill)
def title(d, s, w=800): ctext(d, (w / 2, 34), s, font(30, True))

def room_map():
    im, d = canvas(); title(d, 'A map of my room (from above)')
    d.rectangle([90, 80, 610, 560], fill='white', outline=INK, width=8)
    d.rectangle([110, 100, 330, 220], fill=SOFT['blue'], outline=BLUE, width=3); d.rectangle([120, 110, 190, 210], fill='white', outline=BLUE, width=2); ctext(d, (260, 160), 'bed', font(24, True))
    d.rectangle([460, 100, 590, 180], fill=SOFT['orange'], outline=ORANGE, width=3); ctext(d, (525, 140), 'desk', font(22, True)); d.ellipse([500, 190, 550, 240], outline=ORANGE, width=3); ctext(d, (525, 215), 'chair', font(13))
    d.ellipse([250, 290, 450, 420], fill=SOFT['purple'], outline=PURPLE, width=3); ctext(d, (350, 355), 'rug', font(24, True))
    d.rectangle([110, 440, 220, 540], fill=SOFT['green'], outline=GREEN, width=3); ctext(d, (165, 490), 'toy box', font(18, True))
    d.rectangle([520, 330, 590, 470], fill=SOFT['yellow'], outline=ORANGE, width=3); ctext(d, (555, 400), 'shelf', font(18, True))
    d.line([380, 560, 470, 560], fill=BG, width=10); d.arc([380, 470, 560, 650], 180, 270, fill=INK, width=3); d.line([380, 560, 380, 470], fill=INK, width=4); ctext(d, (430, 535), 'door', font(18))
    d.line([90, 300, 90, 400], fill=BLUE, width=12); ctext(d, (56, 350), 'window', font(14))
    # compass and key
    cx, cy = 705, 150; arrow(d, (cx, cy + 45), (cx, cy - 45), RED, 5, 18); ctext(d, (cx, cy - 65), 'N', font(28, True), RED)
    for i, (c, s) in enumerate([(SOFT['blue'], 'bed'), (SOFT['orange'], 'desk, chair'), (SOFT['purple'], 'rug'), (SOFT['green'], 'toys'), (SOFT['yellow'], 'books')]):
        y = 280 + i * 42; d.rectangle([645, y, 675, y + 26], fill=c, outline=INK, width=2); d.text((685, y + 2), s, font=font(18), fill=INK)
    ctext(d, (705, 250), 'Key', font(22, True))
    return im

def family_tree():
    im, d = canvas(); title(d, 'A family tree')
    gp = [(60, 'Grandparent'), (230, 'Grandparent'), (430, 'Grandparent'), (600, 'Grandparent')]
    for x, s in gp: box(d, x, 90, 150, 60, s, SOFT['purple'], f=font(19, True))
    d.line([210, 120, 230, 120], fill=INK, width=4); d.line([580, 120, 600, 120], fill=INK, width=4)
    d.line([220, 120, 220, 200], fill=INK, width=4); d.line([590, 120, 590, 200], fill=INK, width=4)
    box(d, 60, 200, 150, 64, 'Aunt or\nuncle', SOFT['orange'], f=font(18, True)); box(d, 260, 200, 130, 64, 'Parent', SOFT['blue']); box(d, 430, 200, 130, 64, 'Parent', SOFT['blue']); box(d, 600, 200, 150, 64, 'Aunt or\nuncle', SOFT['orange'], f=font(18, True))
    d.line([135, 170, 325, 170], fill=INK, width=3); d.line([135, 170, 135, 200], fill=INK, width=3); d.line([325, 170, 325, 200], fill=INK, width=3)
    d.line([495, 170, 675, 170], fill=INK, width=3); d.line([495, 170, 495, 200], fill=INK, width=3); d.line([675, 170, 675, 200], fill=INK, width=3)
    d.line([390, 232, 430, 232], fill=INK, width=4); d.line([410, 232, 410, 330], fill=INK, width=4); d.line([290, 330, 530, 330], fill=INK, width=4)
    for x, s, c in [(220, 'Me', SOFT['green']), (460, 'Brother\nor sister', SOFT['yellow'])]: d.line([x + 70, 330, x + 70, 360], fill=INK, width=4); box(d, x, 360, 140, 70, s, c, f=font(20, True))
    box(d, 60, 360, 130, 70, 'Cousin', SOFT['grey']); d.line([135, 264, 135, 360], fill=INK, width=3)
    d.text((60, 470), 'Older generations at the top, younger at the bottom.', font=font(22), fill=INK)
    d.text((60, 505), 'A line joins a parent to their children.', font=font(22), fill=INK)
    d.text((60, 540), 'Every family is different: draw yours your way.', font=font(22), fill=INK)
    return im

def life_timeline():
    im, d = canvas(); title(d, 'My timeline: from baby to now')
    y = 330; arrow(d, (50, y), (760, y), INK, 6, 22)
    evs = [('Born', 'Year 0', SOFT['purple']), ('First\nsteps', 'Age 1', SOFT['blue']), ('First\nwords', 'Age 2', SOFT['green']), ('Started\nschool', 'Age 5', SOFT['orange']), ('Rode a\nbike', 'Age 6', SOFT['yellow']), ('Today', 'Now', SOFT['grey'])]
    for i, (s, a, c) in enumerate(evs):
        x = 90 + i * 128; d.ellipse([x - 10, y - 10, x + 10, y + 10], fill=BLUE)
        top = i % 2 == 0; by = 150 if top else 400
        d.line([x, y, x, by + (100 if top else 0)], fill=INK, width=3); box(d, x - 58, by, 116, 100, s, c, f=font(20, True)); ctext(d, (x, y + (34 if top else -34)), a, font(18, True), BLUE)
    d.text((50, 545), 'Older things on the left, newer things on the right.', font=font(22), fill=INK)
    return im

def country_timeline():
    im, d = canvas(); title(d, 'A timeline of a country: long ago to today')
    y = 300; arrow(d, (40, y), (770, y), INK, 6, 22)
    ticks = ['3000 BCE', '1000 BCE', '1 CE', '1000 CE', '1500 CE', '1900 CE', 'Today']
    for i, s in enumerate(ticks):
        x = 70 + i * 112; d.line([x, y - 14, x, y + 14], fill=INK, width=4); ctext(d, (x, y + 34), s, font(16, True))
    eras = [(70, 240, 'First towns\nand farms', SOFT['green']), (240, 420, 'Kingdoms\nand empires', SOFT['purple']), (420, 590, 'Traders and\ntravellers', SOFT['orange']), (590, 740, 'A new nation\nand today', SOFT['blue'])]
    for a, b, s, c in eras: box(d, a, 120, b - a - 8, 110, s, c, f=font(17, True)); d.line([(a + b) / 2, 230, (a + b) / 2, y], fill=INK, width=2)
    d.text((40, 380), 'BCE = before the Common Era (counting back), CE = Common Era.', font=font(20), fill=INK)
    d.text((40, 415), 'Each tick is a date. The gaps do not have to be equal,', font=font(20), fill=INK)
    d.text((40, 445), 'but on a scaled timeline equal gaps mean equal years.', font=font(20), fill=INK)
    d.text((40, 495), 'Add your own country\'s events in the right order.', font=font(22, True), fill=BLUE)
    return im

def subtraction():
    im, d = canvas(); title(d, 'Subtraction as the difference: 8 - 5 = 3')
    for row, (n, c) in enumerate([(8, BLUE), (5, ORANGE)]):
        y = 120 + row * 90; d.text((40, y + 8), '8' if row == 0 else '5', font=font(36, True), fill=c)
        for i in range(n): d.ellipse([110 + i * 70, y, 160 + i * 70, y + 50], fill=c)
    d.rounded_rectangle([455, 205, 675, 275], 12, outline=GREEN, width=5); ctext(d, (565, 300), 'difference = 3', font(26, True), GREEN)
    d.text((40, 340), 'Line them up and count the ones with no partner.', font=font(22), fill=INK)
    y = 470; d.line([60, y, 740, y], fill=INK, width=4)
    for i in range(11): x = 70 + i * 66; d.line([x, y - 12, x, y + 12], fill=INK, width=3); ctext(d, (x, y + 32), str(i), font(22, True))
    x5, x8 = 70 + 5 * 66, 70 + 8 * 66
    d.arc([x5, y - 80, x8, y + 40], 200, 340, fill=GREEN, width=5); ctext(d, ((x5 + x8) / 2, y - 92), 'count on 3', font(22, True), GREEN)
    d.text((40, 545), 'Or count on from 5 to 8 on a number line.', font=font(22), fill=INK)
    return im

def story_mountain():
    im, d = canvas(); title(d, 'A story mountain')
    pts = [(60, 520), (230, 380), (400, 140), (570, 380), (740, 520)]
    d.polygon(pts + [(740, 560), (60, 560)], fill=SOFT['green']); d.line(pts, fill=GREEN, width=6)
    labels = [((60, 520), '1 Opening', 'who, where, when'), ((230, 380), '2 Build-up', 'something starts'), ((400, 140), '3 Problem', 'the big moment'), ((570, 380), '4 Solving it', 'how it gets fixed'), ((740, 520), '5 Ending', 'how it all ends')]
    for (x, y), a, b in labels:
        d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=ORANGE, outline=INK, width=2)
        if y < 200: tx, ty = x, y - 75
        elif x < 400: tx, ty = max(x - 95, 105), y - (62 if y > 450 else 40)
        else: tx, ty = min(x + 95, 695), y - (62 if y > 450 else 40)
        ctext(d, (tx, ty), a, font(22, True)); ctext(d, (tx, ty + 28), b, font(17))
    box(d, 220, 465, 360, 75, '"Look out!" shouted Sam.\nSpeech marks go round the words said.', 'white', f=font(16, True))
    return im

def paragraph_bridge():
    im, d = canvas(); title(d, 'A paragraph is like a bridge')
    d.rectangle([60, 180, 740, 230], fill=SOFT['orange'], outline=INK, width=3); ctext(d, (400, 205), 'TOPIC SENTENCE: says what the paragraph is about', font(19, True))
    for i, s in enumerate(['Detail', 'Detail', 'Example']):
        x = 150 + i * 200; d.rectangle([x, 230, x + 100, 440], fill=SOFT['blue'], outline=INK, width=3); ctext(d, (x + 50, 335), s, font(20, True))
    d.rectangle([60, 440, 740, 490], fill=SOFT['green'], outline=INK, width=3); ctext(d, (400, 465), 'CLOSING SENTENCE: sums up or links to the next', font(19, True))
    d.line([20, 520, 780, 520], fill=BLUE, width=6)
    d.text((60, 90), 'The top holds the idea. The pillars hold it up with', font=font(20), fill=INK); d.text((60, 120), 'details and examples. The base closes it firmly.', font=font(20), fill=INK)
    d.text((60, 545), 'Start a new paragraph for a new idea, time, place or speaker.', font=font(19), fill=INK)
    return im

def capitals():
    im, d = canvas(); title(d, 'Capital letters made of straight lines')
    letters = {'L': [((0, 0), (0, 1)), ((0, 1), (0.7, 1))], 'T': [((0, 0), (0.8, 0)), ((0.4, 0), (0.4, 1))], 'I': [((0.4, 0), (0.4, 1)), ((0.1, 0), (0.7, 0)), ((0.1, 1), (0.7, 1))], 'H': [((0, 0), (0, 1)), ((0.8, 0), (0.8, 1)), ((0, 0.5), (0.8, 0.5))], 'E': [((0, 0), (0, 1)), ((0, 0), (0.7, 0)), ((0, 0.5), (0.55, 0.5)), ((0, 1), (0.7, 1))], 'F': [((0, 0), (0, 1)), ((0, 0), (0.7, 0)), ((0, 0.5), (0.55, 0.5))]}
    cols = [BLUE, ORANGE, GREEN, PURPLE]
    for i, (ch, strokes) in enumerate(letters.items()):
        ox = 50 + (i % 3) * 250; oy = 100 + (i // 3) * 240; s = 170
        d.rectangle([ox - 10, oy - 10, ox + 200, oy + s + 10], outline=(210, 210, 210), width=2)
        for k, ((x1, y1), (x2, y2)) in enumerate(strokes):
            a = (ox + 30 + x1 * s, oy + y1 * s); b = (ox + 30 + x2 * s, oy + y2 * s)
            arrow(d, a, b, cols[k], 9, 22); d.ellipse([a[0] - 9, a[1] - 9, a[0] + 9, a[1] + 9], fill=RED)
            ctext(d, ((a[0] + b[0]) / 2 + 16, (a[1] + b[1]) / 2 + 14), str(k + 1), font(18, True), cols[k])
    d.text((50, 560), 'Red dot = start. Down strokes first, then across. Numbers show the order.', font=font(18), fill=INK)
    return im

def big_marks():
    im, d = canvas(); title(d, 'Big marks before letters')
    rows = [('Lines', lambda x, y: [(x + i * 40, y) for i in range(2)]), ]
    # straight lines
    y = 110; d.text((30, y - 14), 'Lines', font=font(22, True), fill=INK)
    for i in range(6): x = 200 + i * 90; arrow(d, (x, y - 30), (x, y + 30), BLUE, 7, 18); d.ellipse([x - 8, y - 38, x + 8, y - 22], fill=RED)
    y = 220; d.text((30, y - 14), 'Zigzags', font=font(22, True), fill=INK)
    pts = [(200 + i * 55, y - 30 if i % 2 == 0 else y + 30) for i in range(11)]; d.line(pts, fill=ORANGE, width=7, joint='curve'); d.ellipse([pts[0][0] - 8, pts[0][1] - 8, pts[0][0] + 8, pts[0][1] + 8], fill=RED)
    y = 330; d.text((30, y - 14), 'Waves', font=font(22, True), fill=INK)
    pts = [(200 + t, y + 30 * math.sin(t / 30)) for t in range(0, 560, 4)]; d.line(pts, fill=GREEN, width=7); d.ellipse([192, y - 8, 208, y + 8], fill=RED)
    y = 440; d.text((30, y - 14), 'Circles', font=font(22, True), fill=INK)
    for i in range(5): x = 230 + i * 110; d.ellipse([x - 38, y - 38, x + 38, y + 38], outline=PURPLE, width=7); d.ellipse([x - 8, y - 46, x + 8, y - 30], fill=RED)
    y = 540; d.text((30, y - 14), 'Loops', font=font(22, True), fill=INK)
    pts = [(200 + t * 0.9 + 22 * math.cos(t / 14), y - 22 * math.sin(t / 14)) for t in range(0, 600, 3)]; d.line(pts, fill=BLUE, width=6)
    return im

def feely_bag():
    im, d = canvas(); title(d, 'The feely bag: use your fingers, not your eyes')
    d.polygon([(250, 200), (550, 200), (600, 540), (200, 540)], fill=(196, 160, 120), outline=INK); d.ellipse([240, 170, 560, 230], fill=(170, 135, 95), outline=INK, width=3); d.line([250, 200, 230, 150, 300, 160], fill=INK, width=4)
    ctext(d, (400, 380), '?', font(140, True), (255, 255, 255))
    items = [(80, 140, 'smooth\nball', BLUE), (80, 330, 'soft\nsock', PURPLE), (660, 140, 'rough\nsponge', ORANGE), (660, 330, 'hard\nblock', GREEN)]
    for x, y, s, c in items:
        d.ellipse([x - 55, y - 55, x + 55, y + 55], fill=SOFT['grey'], outline=c, width=5); ctext(d, (x, y), s, font(19, True), c)
    d.text((40, 555), 'Feel it, say a word for it, then guess. Was it right?', font=font(22), fill=INK)
    return im

def sealed_bag():
    im, d = canvas(); title(d, 'Mass is conserved in a sealed bag')
    for k, (x, lab, puffy) in enumerate([(70, 'Before mixing', False), (430, 'After the fizzing', True)]):
        ctext(d, (x + 150, 90), lab, font(24, True))
        d.rectangle([x, 430, x + 300, 470], fill=SOFT['grey'], outline=INK, width=3); d.rectangle([x + 60, 470, x + 240, 520], fill=SOFT['grey'], outline=INK, width=3)
        d.rectangle([x + 85, 480, x + 215, 510], fill=(30, 40, 40)); ctext(d, (x + 150, 495), '152.0 g', font(22, True), (120, 255, 140))
        if puffy: d.ellipse([x + 40, 160, x + 260, 430], fill=SOFT['blue'], outline=BLUE, width=4); [d.ellipse([x + 90 + i * 40, 330 - (i % 2) * 40, x + 110 + i * 40, 350 - (i % 2) * 40], outline=BLUE, width=2) for i in range(4)]; ctext(d, (x + 150, 250), 'gas made', font(20, True), BLUE)
        else:
            d.rounded_rectangle([x + 70, 210, x + 230, 430], 18, fill=SOFT['blue'], outline=BLUE, width=4); d.rectangle([x + 105, 330, x + 160, 425], fill='white', outline=INK, width=2); d.rectangle([x + 105, 360, x + 160, 425], fill=(250, 240, 200)); ctext(d, (x + 132, 300), 'vinegar', font(15, True))
            d.ellipse([x + 170, 395, x + 215, 425], fill='white', outline=INK, width=2); ctext(d, (x + 192, 380), 'powder', font(14, True))
        d.line([x + 80 if not puffy else x + 90, 200 if not puffy else 165, x + 220 if not puffy else x + 210, 200 if not puffy else 165], fill=RED, width=6)
    arrow(d, (375, 300), (425, 300), INK, 5, 18)
    d.text((60, 545), 'Sealed: nothing gets in or out, so the total mass stays the same.', font=font(20), fill=INK)
    return im

def karachi_trade():
    im, d = canvas(); title(d, 'Karachi port and world trade (not to scale)')
    d.rectangle([0, 360, 800, 600], fill=(214, 232, 247)); ctext(d, (400, 578), 'Arabian Sea and Indian Ocean', font(18, True), BLUE)
    kx, ky = 400, 330
    dest = [((105, 280), 'Europe\n(Suez Canal)', SOFT['purple']), ((230, 130), 'The Gulf\n(UAE, Oman)', SOFT['yellow']), ((690, 130), 'China and\nEast Asia', SOFT['orange']), ((130, 440), 'East Africa', SOFT['green']), ((670, 440), 'South-East\nAsia', SOFT['grey'])]
    for (x, y), lab, c in dest:
        tx = x + (72 if x < kx else -72); ty = y + (40 if y < ky - 60 else (-40 if y > ky + 60 else 0))
        if abs(y - ky) <= 60: tx = x + (72 if x < kx else -72)
        arrow(d, (kx, ky), (tx, ty), BLUE, 4, 16)
    arrow(d, (kx, ky), (548, 248), GREEN, 4, 14)
    for (x, y), lab, c in dest: box(d, x - 70, y - 38, 140, 76, lab, c, f=font(16, True))
    box(d, 545, 205, 190, 70, 'Inland by road\nand rail: Lahore,\nIslamabad', 'white', f=font(14, True))
    d.ellipse([kx - 16, ky - 16, kx + 16, ky + 16], fill=RED, outline=INK, width=3); ctext(d, (kx, ky + 36), 'Karachi port', font(22, True), RED)
    d.text((250, 500), 'Out: cotton cloth, clothes, rice, leather.', font=font(18), fill=INK)
    d.text((250, 528), 'In: fuel, machines, phones, food oils.', font=font(18), fill=INK)
    return im

def national_parks():
    im, d = canvas(); title(d, 'A national park: who is it for?')
    d.ellipse([255, 200, 545, 400], fill=SOFT['green'], outline=GREEN, width=5); ctext(d, (400, 285), 'National park', font(26, True), GREEN); ctext(d, (400, 320), 'hills, lakes, woods,', font(17)); ctext(d, (400, 342), 'villages and farms', font(17))
    groups = [((130, 112), 'Visitors\nwalk, camp, relax', SOFT['blue']), ((670, 112), 'Wildlife\nneeds quiet places', SOFT['yellow']), ((110, 470), 'Farmers\nkeep sheep, crops', SOFT['orange']), ((690, 470), 'Local people\nhomes and jobs', SOFT['purple']), ((400, 520), 'Businesses\ncafes, shops, hotels', SOFT['grey'])]
    for (x, y), lab, c in groups:
        arrow(d, (x + (90 if x < 400 else -90 if x > 400 else 0), y + (35 if y < 300 else -35)), (400 + (x - 400) * 0.42, 300 + (y - 300) * 0.5), INK, 3, 12)
    for (x, y), lab, c in groups: box(d, x - 100, y - 42, 200, 84, lab, c, f=font(17, True))
    ctext(d, (400, 178), 'Too many cars?  Erosion on paths?  Houses too costly?', font(17, True), RED)
    return im

ALL = {'diagram-national-parks': national_parks, 'diagram-karachi-trade': karachi_trade, 'diagram-room-map': room_map, 'diagram-family-tree': family_tree, 'diagram-life-timeline': life_timeline, 'diagram-country-timeline': country_timeline,
       'diagram-subtraction-difference': subtraction, 'diagram-story-mountain': story_mountain, 'diagram-paragraph-bridge': paragraph_bridge,
       'diagram-capitals-straight': capitals, 'diagram-big-marks': big_marks, 'diagram-feely-bag': feely_bag, 'diagram-sealed-bag-mass': sealed_bag}
for k, fn in ALL.items():
    fn().save(os.path.join(OUT, k + '.png')); print(k)
