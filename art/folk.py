"""Who people are: a boy and a girl, the family, and what they work at. All of them in the style of the children in the other pictures."""
from people import *
from doing import WHITE_, grip, letters
import nouns

GOLD = ('#F6CF55', '#D9A02A', '#9C6E12')
def star(x, y, r, c, rot=0): return p(poly(*[(x + (r if i % 2 == 0 else r * .45) * math.cos(math.radians(rot - 90 + i * 36)), y + (r if i % 2 == 0 else r * .45) * math.sin(math.radians(rot - 90 + i * 36))) for i in range(10)]), c)
def glasses(x=0, c='#4A3A30'): return ''.join(f'<circle cx="{x + m * 19}" cy="4" r="14.5" fill="#EAF4F8" fill-opacity=".35" stroke="{c}" stroke-width="3.2"/>' for m in (-1, 1)) + ln(f'M{x - 4.5} 3Q{x} 0 {x + 4.5} 3M{x - 33} 1L{x - 46} -3M{x + 33} 1L{x + 46} -3', c, 3)

# ---------- the family ----------
def boy(): return svg(shadow(300, 560, 110, 10) + fig(300, 566, 'tan', BLUE, NAVY, 'short', 1.15, mouth='open', shorts=True, wear=star(0, -286, 24, YELLOW[0])))
def girl(): return svg(shadow(300, 560, 110, 10) + fig(300, 566, 'fair', PINK, PINK, 'pigtails', 1.15, mouth='open', skirt=(PINK[0], PINK[1]), wear=''.join(el(x, y, 5, 5, '#fff', 'opacity=".85"') for x, y in ((-18, -300), (14, -312), (0, -276), (-20, -252), (20, -258)))))
def baby():
    """Sits on a play mat, in a romper."""
    C = ('#8CCFC0', '#5FAE9D', '#3C8273'); b = Body((300, 462), 0, 66, 128)
    def kid_():
        o = b.neck()
        for m in (-1, 1): o += p(limb([(300 + m * 40, 466, 38), (300 + m * 96, 486, 33), (300 + m * 142, 520, 24)]), C[0 if m < 0 else 1]) + p(spl([(300 + m * 136, 498), (300 + m * 166, 500), (300 + m * 182, 524), (300 + m * 176, 548), (300 + m * 150, 548), (300 + m * 130, 532)]), SK) + ''.join(el(300 + m * (184 - i * 1.5), 510 + i * 9, 6 - i * .5, 5.5, SK) for i in range(4))
        o += p(spl([(244, 340), (300, 330), (356, 340), (384, 420), (376, 500), (300, 520), (224, 500), (216, 420)]), C[0]) + inside(spl([(244, 340), (300, 330), (356, 340), (384, 420), (376, 500), (300, 520), (224, 500), (216, 420)]), blur(poly((200, 330), (246, 330), (240, 520), (200, 520)), C[2], .3)) + ''.join(el(300, y, 6, 6, '#fff') for y in (372, 404, 436))
        for m in (-1, 1): o += p(limb([(300 + m * 56, 366, 28), (300 + m * 98, 402, 24), (300 + m * 124, 428, 18)]), C[0 if m < 0 else 1]) + grp(hand(0, 0, 0, 'open', -m), f'translate({300 + m * 130} {436}) rotate({90 - m * 42}) scale(1.35)')
        return o + head(300, 218, 1.92, 0, 0, 'curl', 'open', 'open', brow='up')
    Q = ('#F8D9A0', '#F3B9A8', '#BFD9EE', '#CDE3BE'); at = lambda u, v: (300 + (u - 3) * (62 + 16 * v), 506 + 36 * v + 3 * v * v)
    mat = p(poly(at(0, 0), at(6, 0), at(6, 2), at(0, 2)), Q[0], f'stroke="{Q[0]}" stroke-width="18" stroke-linejoin="round"') + ''.join(p(poly(at(u, v), at(u + 1, v), at(u + 1, v + 1), at(u, v + 1)), Q[(u + v * 2) % 4]) for u in range(6) for v in range(2)) + p(poly(at(0, 0), at(6, 0), at(6, 2), at(0, 2)), 'none', 'stroke="#E9A79A" stroke-width="18" stroke-linejoin="round"')
    return svg(shadow(300, 592, 250, 8) + mat + shadow(300, 550, 170, 10) + person('brown', kid_))
def grandma():
    C = ('#A98BC9', '#7E5FA6', '#5B4180'); P = ('#5E6F8C', '#46566F', '#323F54')
    knit = ln('M0 -330V-212', C[2], 3, .5) + ''.join(el(0, y, 4, 4, GOLD[0]) for y in (-312, -288, -264, -240)) + ''.join(el(x, -331 + abs(x) * -.14, 4.4, 4.4, '#fff', 'stroke="#C9D3DB" stroke-width="1"') for x in range(-18, 19, 9))
    wr = ''.join(ln(f'M{m * 33} 12q{m * 5} 4 {m * 8} 2M{m * 20} 34q{m * 5} 4 {m * 4} 9', SO, 1.8, .6) for m in (-1, 1))
    bag = ln('M-76 -214Q-64 -262 -50 -214', '#7E4A2A', 5) + rc(-90, -216, 56, 44, 9, grad([(0, '#C9825A'), (1, '#9C5A36')])) + rc(-68, -198, 12, 8, 2, GOLD[0])
    return svg(shadow(300, 560, 110, 10) + fig(300, 566, 'old', C, P, 'bun', 1.1, grown=True, skirt=(P[0], P[1]), shoe='#7E4A2A', wear=knit, hat=glasses(0, '#A5473E') + wr, L=(-62, -218), kinds=('fist', 'open'), held=bag))
def grandpa():
    C = ('#E8E0CC', '#CDBF9E', '#9C8B64'); V = ('#6E8F72', '#4F6E53', '#35503A')
    vest = p(spl([(-36, -322, 'c'), (-14, -338, 'c'), (0, -288, 'c'), (14, -338, 'c'), (36, -322, 'c'), (36, -206, 'c'), (-36, -206, 'c')]), V[0]) + ln('M0 -288V-208M-14 -338L0 -288L14 -338', V[2], 2.6, .6) + ''.join(el(5, y, 3, 3, GOLD[0]) for y in (-272, -250, -228))
    tash = p(spl([(0, 24), (16, 22), (31, 33), (17, 35), (0, 31), (-17, 35), (-31, 33), (-16, 22)]), '#E4E7EA', 'stroke="#868E95" stroke-width="1.4"')
    wr = ''.join(ln(f'M{m * 33} 12q{m * 5} 4 {m * 8} 2', SO, 1.8, .6) for m in (-1, 1)) + ln('M-16 -36Q0 -40 16 -36M-12 -45Q0 -49 12 -45', SO, 1.9, .5)
    cane = ln('M84 -2V-228Q84 -250 68 -250Q54 -250 54 -236', '#8A5A35', 9) + ln('M82 -4V-226', '#B98352', 3)
    return svg(shadow(310, 560, 120, 10) + fig(296, 566, 'old', C, ('#7A6A58', '#5E5142', '#463C30'), 'bald', 1.17, grown=True, shoe='#5B4030', wear=vest, hat=tash + glasses() + wr, R=(70, -252), kinds=('open', 'fist'), hangs=(None, 40), held=cane))

# ---------- at work ----------
def worker(bg, name, C, P, hair, back='', front='', x=300, y=728, s=1.5, **more):
    """A grown-up at work, from the knees up."""
    return svg(rc(0, 0, 600, 600, 0, bg) + back + fig(x, y, name, C, P, hair, s, grown=True, **more) + front)
def coat(C, low=-132, gap=7, w=46):
    """A coat that is open in the middle, down to `low`."""
    return ''.join(p(poly((m * gap, -236), (m * 38, -236), (m * w, low), (m * (gap + 5), low)), C[0 if m < 0 else 1]) for m in (-1, 1))
def doctor():
    T = ('#62B6AE', '#3E857A', '#2A5F57'); W = ('#FFFFFF', '#EDF2F5', '#B4BECA')
    wear = p(poly((-16, -341), (16, -341), (10, -204), (-10, -204)), T[0]) + p(poly((-10, -341), (10, -341), (0, -318)), SK) + coat(W) + ln('M-16 -341L-9 -300L-9 -136M16 -341L9 -300L9 -136', W[2], 2.6) + ln('M14 -258H34V-238Q24 -230 14 -238Z', W[2], 2.2)
    tube = ln('M-19 -342Q-27 -306 -14 -290Q-4 -280 2 -270M19 -342Q29 -304 12 -288Q6 -282 2 -270V-252', '#3E5C86', 5) + el(2, -246, 10, 10, '#C9D0D6', 'stroke="#7C8891" stroke-width="2.4"') + el(2, -246, 4.5, 4.5, '#EEF2F5')
    board = grp(rc(-27, -40, 58, 78, 5, '#B98352') + rc(-22, -32, 48, 65, 2, '#fff') + rc(-9, -46, 22, 12, 4, '#8F9AA3') + ''.join(ln(f'M-15 {y}H{x}', '#9FB2C2', 3.2) for y, x in ((-18, 18), (-6, 12), (6, 18), (18, 6))), 'translate(64 -268) rotate(10)')
    return worker('#DDECEF', 'tan', W, T, 'long', wear=wear + tube, held=board, R=(66, -238), kinds=('open', 'fist'), hangs=(None, -50), long=(58, 56))
def policeman():
    C = ('#A9C9E8', '#7FA6CC', '#5179A3'); N = ('#33507E', '#25406A', '#182C4D')
    wear = p(poly((-14, -341), (0, -326), (14, -341), (20, -330), (4, -316), (-4, -316), (-20, -330)), '#CFE0F2') + p(poly((-5, -324), (5, -324), (7, -238), (0, -228), (-7, -238)), N[0]) + star(22, -290, 12, GOLD[0]) + ''.join(rc(m * 31 - 11, -333, 22, 7, 3, N[0], f'transform="rotate({m * 18} {m * 31} -330)"') for m in (-1, 1)) + rc(-39, -224, 78, 15, 3, '#20242A') + rc(-9, -226, 18, 19, 3, GOLD[0]) + ln('M-34 -282H-14V-262Q-24 -256 -34 -262Z', C[2], 2.2)
    cap = p(spl([(-50, -36, 'c'), (-66, -58), (-60, -84), (-30, -96), (0, -102), (30, -96), (60, -84), (66, -58), (50, -36, 'c')]), grad([(0, N[0]), (1, N[1])])) + p(spl([(-50, -52, 'c'), (0, -60), (50, -52, 'c'), (50, -30, 'c'), (0, -38), (-50, -30, 'c')]), '#1B2A45') + p(spl([(-48, -32, 'c'), (0, -41), (48, -32, 'c'), (34, -17), (0, -13), (-34, -17)]), '#11161F') + ln('M-34 -24Q0 -31 34 -24', '#fff', 2.4, .3) + star(0, -74, 15, GOLD[0])
    return worker('#E6EDF4', 'fair', C, N, 'short', hat=cap, wear=wear, L=(-46, -232), R=(88, -352), kinds=('fist', 'open'), hangs=(10, -84), bend=(1, 1), long=(58, 56))
def firefighter():
    C = ('#F0B93C', '#D19324', '#8F6212'); S = '#E9EEF0'
    wear = ln('M0 -330V-212', C[2], 3) + rc(-39, -276, 78, 13, 0, '#C6CDD1') + rc(-39, -272, 78, 5, 0, '#F4F7F8') + ''.join(rc(-8, y, 16, 7, 2, '#7C8891') for y in (-316, -296, -250, -230))
    helm = p(spl([(-50, -26, 'c'), (-53, -60), (-32, -92), (0, -102), (32, -92), (53, -60), (50, -26, 'c')]), grad([(0, '#EF5B4C'), (1, '#C2322A')])) + ''.join(ln(q, '#8E1F19', 3, .5) for q in ('M0 -102V-44', 'M-27 -93Q-38 -64 -36 -36', 'M27 -93Q38 -64 36 -36')) + p(spl([(-72, -24), (-46, -36), (0, -42), (46, -36), (72, -24), (44, -20), (0, -27), (-44, -20)]), '#A82720') + p(spl([(-17, -78, 'c'), (0, -86), (17, -78, 'c'), (15, -54), (0, -42), (-15, -54)]), GOLD[0], f'stroke="{GOLD[2]}" stroke-width="2"') + p('M0 -76C10 -66 9 -60 6 -54Q0 -50 -6 -54C-9 -60 -3 -64 0 -76Z', '#D9473A')
    hose = ln('M-150 -40Q-124 -176 -62 -206Q0 -234 62 -252', '#C23B33', 17) + ln('M-150 -44Q-124 -180 -64 -210Q-2 -238 60 -256', '#E8857D', 4, .7) + ln('M58 -250L106 -268', '#8F9AA3', 20) + ln('M100 -266L122 -274', '#C9A03A', 24)
    jet = ''.join(ln(f'M{138 + i * 2} {-288 + i * 9}Q{196} {-336 + i * 26} {262} {-318 + i * 52}', c, w, .9) for i, (c, w) in enumerate((('#8CC8EA', 11), ('#5FA9D6', 13), ('#A9DAF2', 9)))) + ''.join(el(x, y, r, r, '#8CC8EA') for x, y, r in ((214, -352, 6), (246, -346, 5), (250, -190, 6), (222, -208, 4)))
    hands = ''.join(grip(72, -254, 68, -1, 1.05)); far = ''.join(grip(-38, -217, 62, -1, 1.05))
    return worker('#FBEADF', 'brown', C, C, 'short', x=226, hat=helm, wear=wear, L=(-46, -212), R=(64, -246), kinds=('none', 'none'), bend=(1, -1), long=(58, 56), held=hose + jet, over=hands + far)
def cook_man():
    N = ('#4F5B66', '#3A4550', '#2A323A'); W = ('#FFFFFF', '#E9EEF2', '#B4BECA')
    wear = ''.join(el(m * 11, y, 3.6, 3.6, '#5B6670') for m in (-1, 1) for y in (-304, -282, -260, -238)) + ln('M-16 -340Q0 -322 16 -340', W[2], 2.6) + p(poly((-15, -341), (0, -326), (15, -341), (17, -330), (0, -314), (-17, -330)), '#D9473A')
    hat = p(spl([(-42, -58, 'c'), (-72, -82), (-62, -118), (-32, -118), (-4, -142), (30, -122), (64, -116), (72, -82), (42, -58, 'c')]), '#fff', 'stroke="#C3CDD5" stroke-width="2.6"') + ln('M-26 -68Q-30 -88 -26 -104M2 -68V-116M28 -68Q34 -88 28 -104', '#CBD5DC', 3) + rc(-44, -64, 88, 34, 6, '#fff', 'stroke="#C3CDD5" stroke-width="2.6"')
    tash = p(spl([(0, 23), (15, 21), (28, 27), (34, 21), (27, 35), (12, 34), (0, 30), (-12, 34), (-27, 35), (-34, 21), (-28, 27), (-15, 21)]), HD)
    pan = ln('M84 -246L120 -256', '#2A2D31', 13) + el(168, -264, 54, 15, '#2A2D31') + el(168, -270, 54, 15, '#4A4F55') + el(168, -270, 46, 11.5, '#5B6167') + p(spl([(132, -272), (150, -281), (176, -280), (202, -272), (194, -263), (166, -261), (140, -264)]), '#fff') + el(168, -273, 15, 7.5, '#F7A81E') + ''.join(ln(f'M{x} -300q-8 -11 0 -22t0 -22', '#B9C6CF', 5, .8) for x in (148, 172, 196))
    turner = ln('M-82 -262L-96 -334', '#8A5A35', 8) + grp(rc(-17, -44, 34, 44, 6, '#8F9AA3') + ''.join(ln(f'M{x} -36V-10', '#5B6670', 3.4) for x in (-8, 0, 8)), 'translate(-97 -332) rotate(-11)')
    return worker('#F8EDD9', 'brown', W, N, 'short', x=262, y=754, hat=hat + tash, wear=wear, held=pan + turner, L=(-76, -262), R=(82, -240), kinds=('fist', 'fist'), hangs=(-98, -12), bend=(-1, -1))
def teacher():
    C = ('#E8776A', '#C4544A', '#8E332B')
    board = rc(34, 50, 330, 226, 8, '#8A5A35') + rc(48, 64, 302, 198, 3, '#2F7A62') + grp(letters('אבג', '#fff', 3.2)[0], 'translate(318 104) scale(3.9)') + rc(54, 268, 290, 12, 3, '#A9743F') + rc(90, 262, 34, 8, 3, '#fff')
    wear = p(poly((-16, -341), (0, -322), (16, -341), (22, -328), (2, -310), (-2, -310), (-22, -328)), '#fff') + ln('M0 -310V-212', C[2], 2.6, .5) + ''.join(el(0, y, 3, 3, '#fff') for y in (-296, -274, -252, -230))
    stick = ln('M-88 -308L-158 -338', '#C99A62', 6) + el(-160, -339, 5, 5, '#D9473A')
    book = grp(rc(-26, -36, 54, 72, 4, '#2F6FB5') + rc(-20, -36, 5, 72, 0, '#1D4F87') + rc(-6, -22, 26, 14, 2, '#F4C95D'), 'translate(48 -262) rotate(12)')
    return worker('#F4EFE4', 'dark-hair', C, NAVY, 'long', x=430, back=board, hat=glasses(), wear=wear, L=(-84, -306), R=(46, -236), kinds=('fist', 'fist'), hangs=(-154, -24), bend=(-1, -1), held=stick + book, mouth='open')
def builder():
    C = BLUE; V = ('#F58A2C', '#D66C12', '#8F4408'); random.seed(3)
    brick = lambda x, y, w=92, h=42: rc(x, y, w, h, 4, random.choice(['#C96A4A', '#BE5F41', '#D27655'])) + rc(x + 4, y + 4, w - 8, 6, 3, '#fff', 'opacity=".18"')
    wall = inside('M330 0H600V600H330Z', rc(330, 318, 300, 300, 0, '#D9D2C6') + ''.join(brick(330 + c * 98 - (r % 2) * 49, 322 + r * 47) for r in range(7) for c in range(5)))
    vest = p(spl([(-36, -324, 'c'), (-15, -340, 'c'), (-5, -300), (-4, -207, 'c'), (-38, -207, 'c')]), V[0]) + p(spl([(36, -324, 'c'), (15, -340, 'c'), (5, -300), (4, -207, 'c'), (38, -207, 'c')]), V[1]) + ''.join(rc(-38 + m * 42, -262, 34, 11, 0, '#F6F2C2') + rc(-27 + m * 44, -330, 10, 122, 0, '#F6F2C2') for m in (0, 1))
    helm = p(spl([(-51, -28, 'c'), (-54, -62), (-32, -94), (0, -102), (32, -94), (54, -62), (51, -28, 'c')]), grad([(0, '#FFD94A'), (1, '#E9AE12')])) + rc(-11, -106, 22, 76, 9, '#FFE27A', 'stroke="#D99A0E" stroke-width="2"') + p(spl([(-60, -27), (-40, -38), (0, -43), (40, -38), (60, -27), (38, -21), (0, -26), (-38, -21)]), '#DE9F0C')
    trowel = ln('M70 -258L84 -268', '#8A5A35', 11) + ln('M88 -270L100 -276', '#7C8891', 5) + p(poly((98, -290), (150, -288), (112, -256)), '#B9C4CC', 'stroke="#7C8891" stroke-width="2.4" stroke-linejoin="round"')
    one = rc(-112, -262, 74, 34, 4, '#C96A4A') + rc(-108, -258, 66, 5, 2, '#fff', 'opacity=".2"')
    return worker('#E9F1F5', 'deep', C, NAVY, 'short', x=226, y=738, back=wall, hat=helm, wear=vest, held=trowel + one, L=(-72, -226), R=(68, -254), kinds=('fist', 'fist'), hangs=(-20, -24), bend=(-1, -1))
def astronaut():
    W = ('#F7F9FB', '#D3DCE4', '#8FA0AF'); R = '#D9473A'; b = Body((300, 384), 0, 74, 128)
    sky = NIGHT() + ''.join(star(x, y, r, '#FFE9A8') for x, y, r in ((70, 90, 11), (160, 46, 7), (520, 70, 10), (556, 200, 7), (48, 230, 7), (470, 30, 6))) + el(486, 128, 44, 44, '#5FA9D6') + inside('M442 128a44 44 0 1 0 88 0a44 44 0 1 0 -88 0Z', p(spl([(450, 112), (478, 96), (500, 112), (488, 136), (460, 140)]), '#6DB37C') + p(spl([(500, 146), (524, 130), (530, 156), (508, 168)]), '#6DB37C'))
    moon = p('M0 520Q300 470 600 520V600H0Z', '#C9CDD3') + ''.join(el(x, y, a, c, '#AEB4BC') for x, y, a, c in ((90, 548, 44, 11), (512, 556, 52, 12), (420, 580, 30, 7)))
    def suit():
        o = rc(214, 236, 172, 168, 30, '#AEBAC5') + rc(224, 246, 152, 150, 24, '#C6D0D9')
        for m in (-1, 1): o += p(limb([(300 + m * 34, 384, 40), (300 + m * 42, 450, 35), (300 + m * 46, 500, 32)]), W[0 if m < 0 else 1]) + rc(300 + m * 46 - 34, 470, 68, 12, 6, R) + p(spl([(300 + m * 46 - 38, 504), (300 + m * 46 + 38, 504), (300 + m * 46 + 46, 548, 'c'), (300 + m * 46 - 46, 548, 'c')]), '#8FA0AF')
        for m in (-1, 1): t = ((-34, 78), (52, -74))[m > 0]; o += p(limb([(300 + m * 62, 276, 32), (300 + m * (62 + 44), 276 + (40 if m < 0 else 22), 28), (300 + m * (62 + 62), 276 + (92 if m < 0 else -44), 24)]), W[0 if m < 0 else 1]) + el(300 + m * 125, 276 + (108 if m < 0 else -62), 25, 25, '#8FA0AF')
        d = spl([(232, 250), (300, 238), (368, 250), (378, 330), (370, 410), (300, 420), (230, 410), (222, 330)]); o += p(d, W[0]) + inside(d, blur(poly((210, 240), (246, 240), (244, 420), (210, 420)), W[2], .5))
        o += rc(262, 304, 76, 52, 8, '#5B6B7B') + el(282, 322, 8, 8, R) + el(304, 322, 8, 8, '#F4C95D') + el(324, 322, 6, 6, '#6DB37C') + rc(274, 338, 52, 9, 3, '#BFE0F1') + ln('M232 388Q300 400 368 388', W[2], 4, .7)
        o += el(300, 160, 108, 104, W[0], f'stroke="{W[1]}" stroke-width="6"') + el(300, 162, 86, 80, '#BFE0F1') + inside('M214 162a86 80 0 1 0 172 0a86 80 0 1 0 -172 0Z', el(300, 260, 60, 60, '#8FA9B8') + head(300, 168, 1.16, 0, 0, 'short', 'open', 'open')) + el(300, 162, 86, 80, '#CFE9F5', 'fill-opacity=".14" stroke="#8FA0AF" stroke-width="7"') + ln('M236 138Q246 106 276 94', '#fff', 9, .85)
        return o + ''.join(rc(300 + m * 112 - 11, 138, 22, 48, 8, R) for m in (-1, 1))
    return svg(sky + moon + shadow(300, 548, 130, 10) + person('brown', suit))
def princess():
    G = ('#F2A7C6', '#D9779F', '#A34A72')
    gown = p(spl([(266, 322, 'c'), (334, 322, 'c'), (392, 410), (462, 552, 'c'), (300, 572), (138, 552, 'c'), (208, 410)]), grad([(0, G[0]), (1, G[1])])) + ''.join(ln(q, G[2], 4, .35) for q in ('M284 340Q250 440 222 562', 'M300 340V570', 'M316 340Q350 440 378 562')) + ln(spl([(142, 540), (190, 556), (220, 546), (260, 564), (300, 554), (340, 564), (380, 546), (410, 556), (458, 540)], False), '#FCE3EE', 9) + ''.join(star(x, y, 9, '#FFE58A') for x, y in ((250, 430), (344, 470), (290, 500), (376, 420), (222, 496)))
    crown_ = p(poly((-38, -50), (-44, -92), (-22, -72), (0, -104), (22, -72), (44, -92), (38, -50)), grad([(0, '#FFE27A'), (1, '#E5AE28')]), f'stroke="{GOLD[2]}" stroke-width="2" stroke-linejoin="round"') + ''.join(el(x, y, 4.4, 4.4, c) for x, y, c in ((-44, -94, '#E0665A'), (0, -106, '#5FA8DC'), (44, -94, '#E0665A'))) + el(0, -66, 6, 7, '#E0665A') + ''.join(el(m * 20, -61, 4, 5, '#5FA8DC') for m in (-1, 1))
    b = Body((300, 332), 0, 42)
    def kid_():
        H = b.at(b.n + 62); o = b.neck() + b.shirt(G) + gown + ln('M262 320Q300 334 338 320', '#FFE58A', 8) + head(*H, 1.12, 0, 0, 'long', 'open') + grp(crown_, f'translate({H[0]} {H[1]}) scale(1.12)')
        for m in (-1, 1): o += arm(b.at(103, m * 36), 90 - m * 38, 90 - m * 8, G, flip=m, l1=62, l2=60)[0]
        return o
    return svg(shadow(300, 560, 170, 12) + person('fair', kid_))
