"""The pages of the sticker album: wide pictures of places, each with a few things to stick on, under, next to and behind, and much free room."""
import math, random
import lib
from lib import *
from noto import icon

W, H = 1600, 1000
def page(body):
    """A whole page. What was collected for its gradients and clips belongs to this page only."""
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><defs><filter id="soft" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="7"/></filter>'
         f'<filter id="sm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>{lib.defs}</defs>{body}</svg>')
    lib.defs = ''; lib.gid = 0; return s

# ---------- What several places have ----------
def air(top, low='#F4FBFD', end=.6): return rc(0, 0, W, H, 0, grad([(0, top), (end, low)]))
def sun(x, y, r=78): return el(x, y, r * 1.5, r * 1.5, '#FFF3C4', 'opacity=".8"') + el(x, y, r, r, '#FFE07D')
def cloud(x, y, s=1, o=.9, c='#fff'):
    return f'<g transform="translate({x} {y}) scale({s})" opacity="{o}">' + ''.join(el(a, b, r, r * .8, c) for a, b, r in ((-70, 14, 46), (-20, -14, 62), (46, -4, 54), (92, 18, 38))) + rc(-112, 14, 240, 36, 18, c) + '</g>'
def tree(x, y, s=1, c=('#6FAE58', '#66A550', '#7DBB63', '#74B35B', '#98CC7C')):
    return grp(el(0, 4, 70, 12, '#3b2f25', 'opacity=".13"') + p('M-13 0C-9 -50 -10 -80 -12 -120H12C10 -80 9 -50 13 0Z', '#9A6B45') + el(-48, -150, 52, 52, c[0]) + el(48, -150, 52, 52, c[1]) + el(0, -200, 66, 66, c[2]) + el(0, -140, 56, 56, c[3]) + el(-18, -222, 26, 20, c[4], 'opacity=".7"'), f'translate({x} {y}) scale({s})')
def bush(x, y, s=1, c='#6FAE58', light='#8CC672'): return grp(el(-50, -34, 48, 42, c) + el(50, -34, 48, 42, c) + el(0, -52, 58, 56, light) + rc(-94, -30, 188, 32, 16, c), f'translate({x} {y}) scale({s})')
def flower(x, y, c): return ln(f'M{x} {y}V{y-26}', '#5E9A48', 5) + ''.join(el(x + 9 * math.cos(a), y - 32 + 9 * math.sin(a), 7, 7, c) for a in (0, 1.26, 2.51, 3.77, 5.03)) + el(x, y - 32, 5, 5, '#F2A93B')
def window(x, y, w=54, h=62, glass='#BFE0EE', frame='#fff'):
    return rc(x - 5, y - 5, w + 10, h + 10, 7, frame) + rc(x, y, w, h, 4, glass) + p(f'M{x} {y+h*.62}L{x+w*.62} {y}H{x+w*.9}L{x} {y+h}Z', '#fff', 'opacity=".4"') + rc(x + w / 2 - 2, y, 4, h, 0, frame) + rc(x, y + h / 2 - 2, w, 4, 0, frame)
def house(x, w, h, wall, roof, kind, cols, rows, door='#8A5A3C', base=640):
    y = base - h; b = rc(x, y, w, h, 6, wall) + rc(x + w - 26, y, 26, h, 0, '#3b2f25', 'opacity=".06"')
    if kind == 'gable': b = p(poly((x - 22, y + 4), (x + w / 2, y - w * .36), (x + w + 22, y + 4)), roof) + b + rc(x - 26, y - 4, w + 52, 16, 8, roof)
    else: b += rc(x - 12, y - 16, w + 24, 26, 8, roof)
    gap = (w - cols * 54) / (cols + 1)
    for r in range(rows):
        for c in range(cols):
            wx, wy = x + gap + c * (54 + gap), y + 40 + r * 104
            if wy + 62 < base - (112 if c == cols // 2 else 20): b += window(wx, wy)
    dx = x + gap + (cols // 2) * (54 + gap)
    return b + rc(dx - 6, base - 102, 66, 102, 8, '#fff') + rc(dx, base - 96, 54, 96, 6, door) + el(dx + 43, base - 46, 4, 4, '#FFE08A')
def bench(x, y, s=1): return grp(el(0, 2, 84, 8, '#3b2f25', 'opacity=".13"') + ''.join(rc(a, -42, 9, 42, 3, '#6B7683') for a in (-62, 53)) + rc(-78, -50, 156, 13, 5, '#C98B57') + ''.join(rc(-78, b, 156, 12, 5, '#D99B66') for b in (-94, -76)) + ''.join(rc(a, -94, 8, 50, 3, '#6B7683') for a in (-60, 52)), f'translate({x} {y}) scale({s})')
def fence(x0, x1, y, h=136, step=62):
    return ''.join(p(f'M{x} {y-h+24}L{x+21} {y-h}L{x+42} {y-h+24}V{y}H{x}Z', '#fff') for x in range(x0, x1, step)) + rc(x0 - 6, y - h * .72, x1 - x0, 15, 6, '#F1EEE6') + rc(x0 - 6, y - h * .34, x1 - x0, 15, 6, '#F1EEE6')
def leaf(x, y, s, rot, c, mid): return grp(p('M0 0C60 -40 90 -130 0 -260C-90 -130 -60 -40 0 0Z', c) + ln('M0 -6V-236', mid, 6) + ''.join(ln(f'M0 {-50-i*44}L{k*(44-i*5)} {-84-i*44}', mid, 4) for i in range(4) for k in (-1, 1)), f'translate({x} {y}) rotate({rot}) scale({s})')
def fern(x, y, s=1, c='#4E9F5B'): return ''.join(leaf(x, y, s * k, a, c, '#7CC48F') for a, k in ((-70, .62), (70, .62), (-38, .82), (38, .82), (0, .92)))
def rock(x, y, w, h, c='#9AA5AE', light='#B9C2C9', cave=''):
    """A rock that stands on y. With a cave there is a dark way in."""
    b = el(x, y, w * .54, 15, '#3b2f25', 'opacity=".13"') + p(f'M{x-w/2} {y}C{x-w*.52} {y-h*.5} {x-w*.3} {y-h*.96} {x-w*.04} {y-h}C{x+w*.26} {y-h*1.02} {x+w*.46} {y-h*.6} {x+w/2} {y}Z', c) + p(f'M{x-w*.36} {y-h*.5}C{x-w*.26} {y-h*.84} {x-w*.1} {y-h*.94} {x+w*.06} {y-h*.93}C{x-w*.06} {y-h*.8} {x-w*.2} {y-h*.66} {x-w*.24} {y-h*.42}Z', light, 'opacity=".8"')
    return b + (p(f'M{x-w*.2} {y}C{x-w*.22} {y-h*.44} {x-w*.08} {y-h*.62} {x+w*.03} {y-h*.62}C{x+w*.16} {y-h*.62} {x+w*.25} {y-h*.4} {x+w*.24} {y}Z', cave) if cave else '')

# ---------- The places ----------
def city():
    b = air('#B5DDF2', '#F2FAFD', .62) + sun(1380, 150) + cloud(300, 150, 1.05) + cloud(820, 96, .8, .8) + cloud(1120, 250, .7, .7)
    random.seed(4); x = -20
    while x < W:
        w, h = random.randint(80, 150), random.randint(120, 290); b += rc(x, 640 - h, w, h, 6, '#CFE3EE'); x += w + random.randint(4, 30)
    b += house(40, 250, 270, '#F7D9B0', '#D9795D', 'gable', 3, 2, '#5F8FB4') + house(430, 210, 330, '#F3B7A2', '#C97862', 'flat', 2, 3) + house(760, 260, 220, '#FBE8A6', '#8FB573', 'gable', 3, 1, '#C9654F') + house(1130, 220, 350, '#BFDDD3', '#7FB3A4', 'flat', 2, 3, '#4F7F8F')
    b += tree(362, 650, 1.05) + tree(702, 650, .9) + tree(1076, 650, 1) + tree(1440, 650, 1.25) + tree(1560, 655, .95)
    b += rc(0, 640, W, 74, 0, '#ECE5D9') + rc(0, 704, W, 12, 0, '#CFC7B8') + bench(1300, 690, .95)
    b += rc(0, 716, W, 176, 0, grad([(0, '#747D88'), (1, '#656E79')])) + ''.join(rc(x, 799, 74, 10, 5, '#FFE08A') for x in range(30, W, 130) if not 470 < x < 700)
    b += ''.join(rc(520 + i * 34, 724, 20, 160, 4, '#F4F1EA') for i in range(5)) + rc(0, 892, W, 14, 0, '#CFC7B8') + rc(0, 906, W, 94, 0, grad([(0, '#A6D48B'), (1, '#86BF6B')]))
    return page(b + ''.join(flower(x, 974, c) for x, c in ((120, '#FF9FC0'), (190, '#FFD45E'), (910, '#fff'), (1290, '#FF9FC0'), (1360, '#FFD45E'))))

def build():
    b = air('#BFE0F1', '#FBF6EA', .66) + sun(240, 140, 66) + cloud(560, 110, .9) + cloud(1010, 250, .7, .75)
    b += ''.join(rc(x, 560 - h, w, h + 90, 6, '#D5E3EA') for x, w, h in ((-20, 130, 150), (600, 120, 120), (900, 150, 190), (1440, 190, 160)))
    # The crane.
    y = '#F2B632'; d = '#C98E17'
    lattice = lambda x, y0, y1, w: ''.join(ln(f'M{x} {a}L{x+w} {a+46}M{x+w} {a}L{x} {a+46}', d, 5) for a in range(y0, y1 - 40, 46)) + rc(x - 5, y0, 10, y1 - y0, 3, y) + rc(x + w - 5, y0, 10, y1 - y0, 3, y)
    b += lattice(1190, 170, 650, 62) + ''.join(ln(f'M{a} 128L{a+27} 168L{a+54} 128', d, 5) for a in range(716, 1440, 54)) + rc(700, 122, 800, 10, 4, y) + rc(700, 164, 800, 10, 4, y) + ln('M1221 62L780 126M1221 62L1470 126', d, 5) + p(poly((1196, 124), (1221, 54), (1246, 124)), y) + rc(1250, 176, 66, 62, 8, '#F5C65A') + rc(1260, 186, 46, 32, 4, '#BFE0EE') + rc(1400, 150, 90, 66, 6, '#8C96A1')
    b += ln('M812 172V330', '#5F6873', 5) + ln('M812 330L752 384M812 330L872 384', '#5F6873', 4) + rc(716, 384, 192, 26, 4, '#D9795D') + rc(716, 384, 192, 8, 4, '#E9957A')
    # A house that isn't finished.
    b += ''.join(rc(x, 250, 26, 400, 0, '#B9B4AA') for x in (130, 282, 434, 560)) + ''.join(rc(104, a, 508, 26, 4, '#CFCAC0') + rc(104, a + 18, 508, 8, 0, '#A9A398') for a in (244, 376, 508)) + ''.join(ln(f'M{x} 250V206', '#C4694F', 7) for x in (140, 166, 292, 316, 444, 470, 570, 594)) + rc(308, 534, 126, 116, 0, '#D98A68') + ''.join(rc(308 + (a % 2) * 20, 540 + a * 19, 104, 3, 0, '#F0C9B0') for a in range(6))
    b += rc(0, 648, W, 352, 0, grad([(0, '#E2C592'), (1, '#CDA66C')])) + p('M700 656C760 560 830 520 890 524C960 528 1030 590 1080 656Z', '#F0D9A4') + p('M760 640C810 570 850 544 890 540C870 570 830 600 800 650Z', '#FBEBC4', 'opacity=".8"')
    b += el(1270, 850, 220, 74, '#A97F4B') + el(1270, 862, 196, 58, '#7E5A32') + el(1270, 874, 176, 44, '#5F4223')
    b += el(330, 872, 170, 13, '#3b2f25', 'opacity=".14"') + ''.join(rc(x, y, 250, 26, 5, c) + el(x + 250, y + 13, 8, 13, '#E9C79A') for x, y, c in ((180, 846, '#C08A5B'), (232, 846, '#B98157'), (206, 818, '#CB9767')))
    b += ''.join(ln(f'M{x} 700h60', '#B58F58', 8, .5) for x in (620, 1040, 1480)) + ''.join(el(x, yy, 13, 9, '#B3935F') for x, yy in ((90, 760), (560, 800), (980, 740), (900, 950), (1510, 960)))
    return page(b)

def night():
    b = rc(0, 0, W, H, 0, grad([(0, '#16204A'), (.7, '#4A5AA0'), (1, '#6C74B4')])); random.seed(11)
    for _ in range(90): x, y, r = random.randint(0, W), random.randint(0, 460), random.choice((2, 2, 3, 4)); b += el(x, y, r, r, '#fff', f'opacity="{random.choice((.5, .7, .95))}"')
    b += el(1330, 180, 170, 170, '#FFF6D0', 'opacity=".16"') + el(1330, 180, 104, 104, '#FFF0B8') + ''.join(el(x, y, r, r, '#F1DC93') for x, y, r in ((1300, 150, 20), (1368, 208, 26), (1316, 226, 13))) + cloud(420, 170, .8, .25, '#C9D2F2')
    x = -30
    while x < W: w, h = random.randint(90, 160), random.randint(190, 380); b += rc(x, 760 - h, w, h, 4, '#3A4788'); x += w + random.randint(0, 20)
    def block(x, w, h, c, cols, rows):
        s = rc(x, 790 - h, w, h, 6, c) + rc(x - 10, 790 - h - 16, w + 20, 24, 6, '#1C2550'); g = (w - cols * 44) / (cols + 1)
        return s + ''.join(rc(x + g + i * (44 + g), 790 - h + 40 + j * 86, 44, 52, 5, '#FFD978' if random.random() < .62 else '#3C4A8C') for i in range(cols) for j in range(rows) if 790 - h + 40 + j * 86 + 52 < 770)
    b += block(60, 230, 420, '#27326B', 3, 5) + block(350, 260, 300, '#2D3A78', 3, 3) + block(680, 200, 480, '#232D62', 2, 5) + block(950, 270, 260, '#2F3D7E', 3, 3) + block(1290, 240, 390, '#27326B', 3, 4)
    b += rc(0, 788, W, 30, 0, '#7D86B4') + rc(0, 818, W, 182, 0, grad([(0, '#3B4258'), (1, '#2E3447')])) + ''.join(rc(x, 900, 84, 10, 5, '#F0D27C') for x in range(40, W, 150))
    for x in (316, 918, 1562): b += p(poly((x - 12, 560), (x + 12, 560), (x + 120, 812), (x - 120, 812)), '#FFE9A0', 'opacity=".15"') + rc(x - 5, 560, 10, 236, 3, '#151C3D') + rc(x - 20, 540, 40, 24, 9, '#151C3D') + el(x, 566, 15, 8, '#FFE9A0')
    return page(b)

def sea():
    b = air('#BFE6F7', '#F4FBFD', .4) + sun(260, 130, 72) + cloud(640, 120) + cloud(1090, 90, .8, .8) + p('M1180 346C1230 268 1330 250 1400 262C1480 274 1540 306 1590 346Z', '#F0D9A4') + icon('palm-tree', 1410, 170, 230)
    wave = 'C130 290 270 350 400 320S670 290 800 320S1070 350 1200 320S1470 290 1600 320'
    b += p(f'M0 320{wave}V1000H0Z', grad([(0, '#8AD1E9'), (.45, '#4BA3CC'), (1, '#2C7BA8')])) + ln(f'M0 326{wave.replace("320", "326")}', '#fff', 9, .7) + ''.join(ln(f'M{x} {y}q30 -16 60 0t60 0', '#fff', 6, .4) for x, y in ((210, 392), (700, 410), (1290, 400)))
    for x in (300, 760, 1210): b += p(f'M{x} 340L{x-130} 1000H{x+120}L{x+80} 345Z', '#fff', 'opacity=".07"')
    b += rock(1330, 905, 430, 250, '#7F97A6', '#9DB2BF', '#2A4A5E') + p('M0 880C220 820 420 900 680 866S1180 850 1600 884V1000H0Z', grad([(0, '#F6E3B4'), (1, '#E7CB8C')]))
    weed = lambda x, h, y=930: ''.join(ln(f'M{x} {y}C{x-36} {y-h*.3} {x+36} {y-h*.6} {x-6} {y-h}', c, w) for c, w in (('#4E9F6B', 20), ('#7CC48F', 7)))
    return page(b + weed(110, 210) + weed(165, 150) + weed(1535, 220) + weed(1485, 150) + weed(640, 130, 905) + icon('coral', 330, 872, 160) + ''.join(el(x, y, r, r, 'none', 'stroke="#fff" stroke-width="4" opacity=".6"') for x, y, r in ((560, 620, 14), (590, 570, 9), (572, 530, 6), (1050, 700, 12), (1076, 654, 7))))

def space():
    random.seed(7); b = rc(0, 0, W, H, 0, grad([(0, '#141C42'), (1, '#4A5AA4')]))
    for _ in range(130): x, y, r = random.randint(0, W), random.randint(0, 780), random.choice((2, 2, 3, 4)); b += el(x, y, r, r, '#fff', f'opacity="{random.choice((.5, .7, .95))}"')
    ring = lambda part: grp(f'<path d="M-236 0A236 62 0 0 {part} 236 0" fill="none" stroke="#F3DFA6" stroke-width="26" opacity=".9"/>', 'translate(310 250) rotate(-16)')
    b += ring(1) + el(310, 250, 140, 140, rad([(0, '#F7B98F'), (1, '#C9705F')])) + inside('M170 250a140 140 0 1 0 280 0a140 140 0 1 0 -280 0Z', p('M150 214Q310 262 470 190V226Q310 298 150 250Z', '#FFD9B8', 'opacity=".5"')) + ring(0)
    b += el(1340, 190, 86, 86, rad([(0, '#A9E0D4'), (1, '#4FA39B')])) + el(1310, 166, 18, 14, '#7FC9BC') + el(1368, 220, 24, 17, '#7FC9BC')
    b += p('M0 800C260 720 520 790 800 762S1320 720 1600 790V1000H0Z', grad([(0, '#D5D8E4'), (1, '#A4A9C0')]))
    # A station with a glass roof.
    b += p('M1130 772A140 140 0 0 1 1410 772Z', '#BFE6F2', 'opacity=".8"') + p('M1160 760A112 112 0 0 1 1230 660', 'none', 'stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"') + ln('M1270 634V772M1184 674Q1270 716 1356 674', '#8E9BC0', 6) + rc(1112, 764, 316, 34, 12, '#8089AE') + rc(1112, 764, 316, 12, 6, '#A7AFCD') + ln('M1270 632V586', '#8E9BC0', 6) + el(1270, 580, 11, 11, '#F2574B')
    for x, y, r in ((250, 880, 84), (640, 850, 50), (1010, 910, 100), (1480, 900, 60)): b += el(x, y, r, r * .34, '#8F95B0') + el(x, y + 7, r * .9, r * .26, '#B9BED0')
    return page(b)

def garden():
    b = air('#B5DDF2', '#F6FBFA', .55) + sun(230, 140, 72) + cloud(620, 120) + cloud(1180, 170, .85, .85) + ''.join(el(x, 560, 150, 110, '#9CCB84') for x in range(40, 1700, 210))
    b += p('M0 560C300 520 620 570 960 545S1420 530 1600 560V1000H0Z', grad([(0, '#A6D48B'), (1, '#7FB964')])) + fence(-10, 1610, 606, 160)
    b += p('M640 1000C700 880 900 800 930 700S900 640 940 606H1030C1000 650 1060 710 1030 790S900 900 880 1000Z', '#EAD9B5') + icon('playground-slide', 300, 590, 420)
    # Swings.
    b += el(700, 702, 150, 12, '#3b2f25', 'opacity=".12"') + ''.join(ln(f'M{a} 448L{a-34} 700M{a} 448L{a+34} 700', '#D9695A', 13) for a in (590, 810)) + ln('M576 448H824', '#D9695A', 15) + ''.join(ln(f'M{a-26} 452V640M{a+26} 452V640', '#7B858F', 5) + rc(a - 34, 636, 68, 13, 5, '#3F8FE0') for a in (656, 748))
    b += el(1290, 850, 216, 78, '#B98A5A') + el(1290, 842, 194, 62, '#F3DFA9') + p('M1180 850Q1230 790 1280 846Z', '#E8CC8C') + tree(1160, 670, 1.3) + tree(1480, 660, 1.15)
    return page(b + ''.join(flower(x, y, c) for x, y, c in ((90, 900, '#FF9FC0'), (150, 950, '#fff'), (470, 960, '#FFD45E'), (1010, 960, '#FF9FC0'), (1560, 940, '#FFD45E'))))

def farm():
    b = air('#B5DDF2', '#F6FBFA', .55) + sun(1400, 140, 72) + cloud(620, 130) + cloud(1040, 90, .8, .8)
    b += p('M0 520C260 380 560 420 820 500S1340 420 1600 470V1000H0Z', '#C5E2A6') + p('M0 600C300 520 620 610 960 560S1420 540 1600 580V1000H0Z', grad([(0, '#A6D48B'), (1, '#7FB964')]))
    b += p(poly((146, 404), (214, 318), (330, 274), (446, 318), (514, 404), (514, 640), (146, 640)), '#D9604E') + p('M118 416L204 306L330 258L456 306L542 416L508 424L440 330L330 290L220 330L152 424Z', '#8A4A3C') + rc(258, 466, 144, 174, 4, '#fff') + rc(268, 476, 124, 164, 2, '#7A4034') + p(poly((268, 476), (222, 494), (222, 658), (268, 640)), '#B94A3B') + ln('M222 494L268 640M268 476L222 658', '#fff', 5) + p(poly((392, 476), (438, 494), (438, 658), (392, 640)), '#B94A3B') + ln('M438 494L392 640M392 476L438 658', '#fff', 5) + rc(300, 340, 60, 60, 8, '#fff') + rc(307, 347, 46, 46, 4, '#7A4034')
    b += ''.join(rc(x, 560, 18, 92, 6, '#fff') for x in range(640, 1180, 86)) + rc(630, 580, 544, 15, 7, '#fff') + rc(630, 618, 544, 15, 7, '#fff') + tree(1330, 620, 1.35) + tree(1510, 630, 1.05)
    b += el(1240, 850, 250, 78, '#8CCBE6') + el(1240, 842, 226, 62, '#AEDFF2') + ln('M1120 836q20 -10 40 0t40 0M1270 860q20 -10 40 0t40 0', '#fff', 6, .8)
    b += ''.join(p(f'M{60+i*96} 990C{100+i*88} 900 {140+i*80} 840 {190+i*70} 790L{226+i*70} 790C{190+i*80} 850 {160+i*88} 910 {126+i*96} 990Z', '#A9784E', 'opacity=".75"') for i in range(5))
    hay = lambda x, y: el(x, y + 4, 70, 11, '#3b2f25', 'opacity=".13"') + rc(x - 64, y - 82, 128, 84, 12, '#F0C95C') + ''.join(ln(f'M{x-54+i*18} {y-70}l10 58', '#D9AE3E', 4) for i in range(6)) + ln(f'M{x-28} {y-82}V{y}M{x+28} {y-82}V{y}', '#C58F4A', 6)
    return page(b + hay(700, 760) + hay(836, 764) + hay(768, 688))

def jungle():
    b = air('#CDEBD8', '#EEF8DC', .5) + sun(1200, 120, 66)
    b += ''.join(el(x, 420 - (x * 7 % 60), 190, 190, '#B4DBA8') for x in range(0, 1700, 190)) + rc(0, 420, W, 300, 0, '#B4DBA8') + ''.join(el(x, 500 - (x * 5 % 50), 150, 130, '#93C98A') for x in range(60, 1700, 210)) + rc(0, 500, W, 240, 0, '#93C98A')
    trunk = lambda x, w, c, s: p(f'M{x-w} 700C{x-w*.5} 520 {x-w*.6} 260 {x-w*.5} -20H{x+w*.5}C{x+w*.6} 260 {x+w*.5} 520 {x+w} 700Z', c) + ''.join(ln(f'M{x-w*.3} {y}q{w*.3} 14 {w*.6} 0', s, 6, .5) for y in range(80, 640, 90))
    b += trunk(330, 54, '#9A7350', '#7D5A3C') + trunk(1290, 64, '#8E6A49', '#73543A') + p('M330 360C460 340 560 372 660 352L664 372C560 394 450 372 330 396Z', '#9A7350') + p('M1290 300C1160 286 1090 310 1000 296L996 314C1090 332 1170 314 1290 340Z', '#8E6A49')
    b += ln('M520 366C512 450 536 520 522 590', '#5E9F4E', 8) + ln('M1080 306C1090 390 1066 460 1078 520', '#5E9F4E', 8) + ''.join(el(x, y, 13, 8, '#7DBB63', f'transform="rotate({r} {x} {y})"') for x, y, r in ((508, 430, 30), (540, 490, -30), (516, 548, 30), (1096, 372, -30), (1066, 440, 30), (1088, 492, -30)))
    b += ''.join(el(x, y, r, r * .8, c) for x, y, r, c in ((180, 20, 170, '#6FB560'), (420, -10, 190, '#7DC06C'), (1150, -20, 190, '#7DC06C'), (1420, 20, 190, '#6FB560'), (800, -90, 170, '#6FB560')))
    b += p('M0 690C300 650 560 720 860 690S1380 660 1600 700V1000H0Z', grad([(0, '#8CC672'), (1, '#6AAE58')]))
    b += p('M860 1000C900 900 1080 850 1240 840S1500 800 1600 790V1000Z', '#6FC3D9') + p('M930 1000C970 920 1120 880 1270 870S1520 830 1600 824V1000Z', '#93D6E6') + ''.join(el(x, y, 46, 17, '#57A45A') + p(f'M{x} {y}L{x+46} {y-8}L{x+40} {y+10}Z', '#93D6E6') for x, y in ((1180, 940), (1370, 900))) + rock(700, 800, 210, 110)
    return page(b + leaf(-20, 1010, 1.25, 28, '#3F8F4C', '#6FBE78') + leaf(90, 1030, .95, 8, '#57A45A', '#86CD8B') + leaf(-10, 1000, 1.1, 62, '#4E9F5B', '#7CC48F') + fern(470, 715, .5) + fern(1480, 720, .6))

def dinosaurs():
    b = air('#F9D7B0', '#FFF6E2', .6) + el(420, 190, 118, 118, '#FFEFC0', 'opacity=".8"') + el(420, 190, 76, 76, '#FFD98A')
    b += cloud(1090, 110, 1.25, .75, '#D9C9C4') + cloud(1230, 70, .9, .7, '#E6DAD6')
    b += p('M760 620C880 540 960 330 1020 220H1180C1240 340 1330 540 1460 620Z', '#A9826E') + p('M1180 220C1240 340 1330 540 1460 620H1240C1190 480 1150 340 1120 220Z', '#8F6A59') + p('M1014 222C1040 250 1060 232 1080 262C1096 236 1120 262 1140 236C1156 250 1170 236 1184 222C1150 196 1050 196 1014 222Z', '#F2784B') + p('M1066 250C1060 320 1030 360 1040 420C1052 440 1070 420 1072 390C1076 350 1092 320 1092 252Z', '#F2784B') + p('M1136 244C1150 300 1176 330 1170 372C1160 386 1148 370 1146 346C1140 310 1124 290 1122 246Z', '#FF9F5A')
    b += p('M0 560C240 430 480 470 760 560S1300 520 1600 480V1000H0Z', '#C9DB9A') + p('M0 640C300 580 640 660 960 620S1400 600 1600 630V1000H0Z', grad([(0, '#A9CF7E'), (1, '#86B962')]))
    b += rock(300, 690, 470, 270, '#A3A08F', '#BDBAA9', '#4A4438') + icon('palm-tree', 690, 440, 400) + icon('palm-tree', 1470, 470, 330)
    b += p('M560 1000C640 900 860 880 1000 850S1380 790 1600 800V880C1420 870 1180 900 1060 930S880 970 860 1000Z', '#7CC7DC') + p('M640 1000C720 924 900 904 1030 876S1400 824 1600 830V850C1420 850 1180 874 1050 904S820 950 780 1000Z', '#A9DDEA')
    return page(b + fern(110, 960, .8) + fern(1240, 720, .6, '#5FA864') + fern(1530, 985, .7))

def castle():
    b = air('#CFE3FA', '#FDF4FA', .6) + cloud(250, 130) + ''.join(f'<path d="M{1090-i*22} 560A{300+i*22} {300+i*22} 0 0 1 {1690+i*22} 560" fill="none" stroke="{c}" stroke-width="23" opacity=".55"/>' for i, c in enumerate(('#B78BE0', '#7FB2F0', '#8FD39A', '#FFE07D', '#FFB36B', '#FF8F8F'))) + cloud(1330, 176, .9, 1)
    b += p('M0 560C260 440 620 500 900 540S1400 470 1600 520V1000H0Z', '#CDE8B5')
    wall, edge, roof = '#F3D9E6', '#E3BDD1', '#9B7FCB'
    def tower(x, w, top, flag='#FF8FB5'):
        s = rc(x, top, w, 660 - top, 4, wall) + rc(x + w * .76, top, w * .24, 660 - top, 0, edge) + p(poly((x - 16, top + 6), (x + w / 2, top - w * 1.25), (x + w + 16, top + 6)), roof) + p(poly((x + w / 2, top - w * 1.25), (x + w + 16, top + 6), (x + w * .66, top + 6)), '#8467B8')
        t = top - w * 1.25
        return s + ln(f'M{x+w/2} {t}V{t-50}', '#8A6A4F', 5) + p(poly((x + w / 2, t - 50), (x + w / 2 + 48, t - 36), (x + w / 2, t - 20)), flag) + p(f'M{x+w*.3} {top+110}V{top+62}A{w*.2} {w*.2} 0 0 1 {x+w*.7} {top+62}V{top+110}Z', '#8FBFE6')
    teeth = lambda x0, x1, y: ''.join(rc(x, y - 26, 34, 34, 3, wall) for x in range(x0, x1, 56))
    b += tower(430, 120, 270) + tower(890, 120, 270, '#FFC53D') + rc(540, 400, 360, 260, 0, wall) + teeth(548, 890, 400) + tower(650, 140, 268, '#5BB8E8') + tower(330, 110, 400, '#FFC53D') + tower(1000, 110, 400)
    b += p('M640 660V540A80 80 0 0 1 800 540V660Z', '#8A5A3C') + p('M654 660V544A66 66 0 0 1 786 544V660Z', '#A9714B') + ln('M720 480V660M676 500V660M764 500V660', '#8A5A3C', 5) + el(704, 590, 6, 6, '#FFE08A')
    b += p('M0 660C300 630 620 680 900 655S1400 640 1600 660V1000H0Z', grad([(0, '#B5DE98'), (1, '#8FC874')])) + p('M0 776C300 740 620 790 900 764S1400 750 1600 770V850C1400 826 1160 846 900 844S300 820 0 856Z', '#8CCBE6') + p('M0 796C300 760 620 810 900 784S1400 770 1600 790V812C1400 790 1160 808 900 806S300 782 0 818Z', '#B5E1F2')
    b += p('M640 660H800L850 880H590Z', '#C08A5B') + ''.join(ln(f'M{640-i*9.1:.0f} {660+i*40}H{800+i*9.1:.0f}', '#9A6B45', 5) for i in range(1, 6)) + p('M590 880H850C860 920 900 960 960 1000H480C540 960 580 920 590 880Z', '#F0E0BE')
    return page(b + bush(160, 700, 1.1, '#7DBB63', '#98CC7C') + bush(1260, 700, 1.1, '#7DBB63', '#98CC7C') + tree(1500, 690, 1.1) + ''.join(flower(x, y, c) for x, y, c in ((130, 940, '#FF9FC0'), (230, 970, '#FFD45E'), (370, 935, '#fff'), (1060, 940, '#FFD45E'), (1200, 970, '#FF9FC0'), (1400, 940, '#B78BE0'), (1510, 975, '#FF9FC0'))))

def field():
    b = air('#B5DDF2', '#F2FAFD', .4) + cloud(520, 90, .8) + cloud(1060, 120, .7, .8); random.seed(3)
    for x in (150, 1450): b += rc(x - 8, 130, 16, 320, 4, '#8C96A1') + rc(x - 74, 66, 148, 76, 10, '#6B7683') + ''.join(el(x - 46 + i * 46, 88 + j * 32, 13, 13, '#FFF3C4') for i in range(3) for j in range(2))
    # People far away, without faces.
    b += p('M0 300C400 250 1200 250 1600 300V560H0Z', '#8FA3B5') + ''.join(rc(0, y, W, 6, 0, '#7B90A3') for y in (352, 412, 472, 532))
    b += ''.join(el(x + random.randint(-6, 6), y, 14, 15, random.choice(('#F0C3A0', '#DDA07A', '#B9775A', '#8A5A3C'))) + rc(x - 17, y + 12, 34, 34, 12, random.choice(('#F2574B', '#FFC53D', '#4FA351', '#3F8FE0', '#fff', '#A76BD6', '#FF8FB5'))) for y in (318, 378, 438, 498) for x in range(28 + y % 4 * 9, W, 46) if random.random() < .93 and not (620 < x < 980 and y < 420))
    b += rc(640, 180, 320, 190, 16, '#2F3A55') + rc(660, 200, 280, 150, 8, '#3F4C6E') + ''.join(rc(x, 236, 72, 84, 8, '#232C44') for x in (690, 838)) + el(800, 262, 8, 8, '#FFC53D') + el(800, 294, 8, 8, '#FFC53D')
    b += rc(0, 556, W, 60, 0, '#E9574B') + ''.join(rc(x, 556, 200, 60, 0, c) for x, c in zip(range(0, W, 200), ('#3F8FE0', '#FFC53D', '#4FA351', '#F2784B') * 2)) + rc(0, 556, W, 10, 0, '#fff', 'opacity=".35"')
    b += rc(0, 616, W, 384, 0, '#7DC069') + ''.join(p(f'M{800+(i-4)*190} 616H{800+(i-3)*190}L{800+(i-3)*290} 1000H{800+(i-4)*290}Z', '#8CCB76') for i in range(0, 8, 2))
    b += ln('M0 660H1600', '#fff', 8) + f'<ellipse cx="800" cy="850" rx="250" ry="92" fill="none" stroke="#fff" stroke-width="8"/>' + ln('M800 660V1000', '#fff', 8) + el(800, 850, 12, 7, '#fff')
    net = lambda s: grp(''.join(ln(f'M{x} 514V746', '#fff', 3, .75) for x in range(30, 300, 30)) + ''.join(ln(f'M0 {y}H300', '#fff', 3, .75) for y in range(540, 740, 32)) + ln('M0 750V510H300V750', '#fff', 15), s)
    return page(b + net('translate(70 60)') + net('translate(1530 60) scale(-1 1)'))

def stage():
    b = rc(0, 0, W, H, 0, grad([(0, '#3B2A66'), (1, '#6A4C9C')])); random.seed(5)
    b += ''.join(p('M0 -12L3.500 -3.500L12 0L3.500 3.500L0 12L-3.500 3.500L-12 0L-3.500 -3.500Z', '#FFE07D', f'opacity=".55" transform="translate({random.randint(240, 1360)} {random.randint(130, 560)}) scale({random.choice((.7, 1, 1.4))})"') for _ in range(34))
    b += rc(0, 690, W, 310, 0, grad([(0, '#C98B57'), (1, '#A86E40')])) + ''.join(ln(f'M{x} 690L{800+(x-800)*1.5:.0f} 1000', '#8F5A33', 5, .55) for x in range(-400, 2100, 130)) + rc(0, 682, W, 14, 0, '#8F5A33')
    for x, to, c in ((420, 330, '#FF9FC0'), (800, 800, '#FFF3C4'), (1180, 1270, '#9FD8FF')): b += p(poly((x - 26, 90), (x + 26, 90), (to + 210, 850), (to - 210, 850)), c, 'opacity=".2"') + el(to, 850, 210, 56, c, 'opacity=".28"')
    b += rc(0, 52, W, 20, 0, '#2A2140') + ''.join(rc(x - 30, 60, 60, 44, 10, '#1E1830') + el(x, 104, 27, 9, c) for x, c in ((420, '#FF9FC0'), (610, '#FFF3C4'), (800, '#FFF3C4'), (990, '#FFF3C4'), (1180, '#9FD8FF')))
    fold = lambda s: grp(''.join(p(f'M{i*56} 0H{i*56+56}C{i*50+54} 400 {i*46+44} 700 {i*52+52} 850H{i*52}C{i*46} 700 {i*50} 400 {i*56} 0Z', '#C9403C' if i % 2 else '#B23331') for i in range(5)) + rc(-4, 842, 268, 16, 6, '#FFC53D'), s)
    b += fold('translate(0 0)') + fold('translate(1600 0) scale(-1 1)') + ''.join(p(f'M{x} 0H{x+200}C{x+196} 90 {x+4} 90 {x} 0Z', c) for x, c in zip(range(0, W, 200), ('#C9403C', '#B23331') * 4)) + ''.join(ln(f'M{x+4} 20C{x+30} 84 {x+170} 84 {x+196} 20', '#FFC53D', 7) for x in range(0, W, 200))
    box = lambda x: rc(x - 62, 560, 124, 210, 12, '#2A2140') + el(x, 620, 32, 32, '#4A3C6B') + el(x, 620, 13, 13, '#1E1830') + el(x, 706, 46, 46, '#4A3C6B') + el(x, 706, 20, 20, '#1E1830')
    return page(b + box(356) + box(1244) + rc(0, 952, W, 48, 0, '#7C4B28') + ''.join(el(x, 956, 20, 13, '#FFE9A0') for x in range(70, W, 146)))

def room():
    b = rc(0, 0, W, H, 0, '#FBEFD9') + ''.join(el(x, y, 9, 9, '#F3DFBE') for y in range(60, 660, 120) for x in range(60 + (y // 120 % 2) * 70, W, 140)) + rc(0, 668, W, 332, 0, grad([(0, '#D9AE7E'), (1, '#C79766')])) + ''.join(ln(f'M0 {y}H1600', '#B98752', 4, .5) for y in (742, 828, 920)) + rc(0, 656, W, 18, 0, '#fff')
    # The window.
    b += rc(660, 130, 300, 300, 12, '#fff') + rc(676, 146, 268, 268, 6, '#BFE3F5') + el(880, 210, 36, 36, '#FFE07D') + cloud(760, 300, .6) + rc(804, 146, 12, 268, 0, '#fff') + rc(676, 274, 268, 12, 0, '#fff') + rc(640, 422, 340, 20, 8, '#EADFCB') + p('M630 108H720C716 240 690 340 634 420Z', '#7FB2D9') + p('M990 108H900C904 240 930 340 986 420Z', '#7FB2D9') + rc(610, 96, 400, 16, 8, '#A9714B')
    # Two shelves.
    b += ''.join(rc(1110, y, 400, 20, 6, '#B98157') + ''.join(p(f'M{x} {y+20}h22v24q-22 0 -22 -24Z', '#9A6743') for x in (1140, 1456)) for y in (300, 480))
    # The bed, with room under it.
    b += el(330, 872, 300, 20, '#3b2f25', 'opacity=".16"') + rc(40, 470, 34, 392, 10, '#A9714B') + rc(590, 590, 34, 272, 10, '#A9714B') + rc(60, 690, 550, 54, 8, '#C08A5B') + rc(70, 610, 530, 92, 26, '#fff') + rc(88, 570, 150, 76, 30, '#EAF3FA') + p('M230 604H580Q604 604 604 630V716H230Z', '#5FA8D9') + p('M230 604H580Q604 604 604 630V642H230Z', '#8CC6EA') + ''.join(el(x, y, 11, 11, '#FFE07D') for x, y in ((290, 676), (370, 690), (450, 674), (530, 690)))
    b += el(880, 888, 250, 70, '#F2A7A0') + el(880, 888, 204, 54, '#FBD3C6') + el(880, 888, 150, 37, '#F2A7A0')
    # An open box for the toys.
    b += el(1330, 902, 190, 16, '#3b2f25', 'opacity=".16"') + p(poly((1160, 720), (1196, 690), (1464, 690), (1500, 720)), '#8A5A3C') + rc(1160, 716, 340, 184, 10, '#F0A94E') + rc(1160, 716, 340, 30, 8, '#F7BF70') + p('M1330 872C1276 834 1276 788 1306 788Q1326 788 1330 810Q1334 788 1354 788C1384 788 1384 834 1330 872Z', '#F2574B')
    return page(b)

def snow():
    b = air('#BFD9EF', '#F3F9FD', .55) + el(1290, 160, 100, 100, '#FFF6DA', 'opacity=".8"') + el(1290, 160, 62, 62, '#FFECB0')
    for x, y, w, c in ((330, 190, 560, '#B5C9DC'), (900, 120, 700, '#A6BDD3'), (1400, 250, 560, '#B5C9DC')): b += p(poly((x - w / 2, 620), (x, y), (x + w / 2, 620)), c) + p(f'M{x-w*.15:.0f} {y+(620-y)*.3:.0f}L{x} {y}L{x+w*.15:.0f} {y+(620-y)*.3:.0f}L{x+w*.08:.0f} {y+(620-y)*.24:.0f}L{x+w*.03:.0f} {y+(620-y)*.34:.0f}L{x-w*.03:.0f} {y+(620-y)*.25:.0f}L{x-w*.08:.0f} {y+(620-y)*.35:.0f}Z', '#fff')
    b += p('M0 590C300 500 620 590 900 556S1380 520 1600 580V1000H0Z', '#E3EEF7') + p('M0 680C260 620 560 700 860 660S1360 650 1600 690V1000H0Z', grad([(0, '#FFFFFF'), (1, '#DCEAF5')]))
    fir = lambda x, y, s: grp(rc(-12, -40, 24, 44, 3, '#8A6343') + ''.join(p(f'M0 {t}L{w} {t+120}Q0 {t+140} {-w} {t+120}Z', '#4F8F6B') + p(f'M0 {t}L{w*.5:.0f} {t+60}Q{w*.2:.0f} {t+50} 0 {t+72}Q{-w*.24:.0f} {t+48} {-w*.5:.0f} {t+60}Z', '#fff') for t, w in ((-170, 96), (-240, 78), (-310, 58))), f'translate({x} {y}) scale({s})')
    b += fir(90, 690, 1.05) + fir(230, 660, .8) + fir(1000, 668, .85) + fir(1510, 700, 1.15)
    # A cabin.
    b += rc(430, 450, 330, 220, 6, '#B98157') + ''.join(ln(f'M430 {y}H760', '#9A6743', 5, .7) for y in range(480, 660, 32)) + p(poly((388, 462), (595, 310), (802, 462)), '#9A6743') + p('M380 470L595 300L810 470Q780 480 760 452L595 336L430 452Q410 480 380 470Z', '#fff') + rc(690, 320, 44, 90, 4, '#A85D4B') + rc(682, 306, 60, 22, 10, '#fff') + rc(556, 540, 78, 130, 6, '#7A4A34') + el(620, 606, 5, 5, '#FFE08A') + window(464, 524, 60, 60, '#FFE9A0') + window(666, 524, 60, 60, '#FFE9A0')
    b += el(1180, 850, 330, 92, '#B5D8EC') + el(1180, 844, 308, 78, '#D3EAF6') + ln('M1010 830L1100 812M1230 880L1350 852M1120 890L1160 882', '#fff', 7)
    random.seed(9)
    return page(b + ''.join(el(random.randint(0, W), random.randint(0, 960), r, r, '#fff', 'opacity=".85"') for r in (4, 5, 6, 8) for _ in range(20)))

ALL = (city, build, night, sea, space, garden, farm, jungle, dinosaurs, castle, field, stage, room, snow)
