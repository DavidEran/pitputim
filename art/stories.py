"""Stories in three pictures, with the same boy and girl, and their mother. The pictures of a story share one place,
so what changes from one to the next is what happens."""
import nouns
from people import *
from adjectives import teddy
from sentences import BOY, GIRL, MOM, bear
from doing import air, around, bare_arm, cake, grip, profile, side, sleeve_arm, watering_can
from things import WOOD, leafy

def truck(x, y, s=1):
    """An ice cream truck, facing left."""
    b = rc(0, 60, 380, 200, 26, grad([(0, '#FDF3E3'), (1, '#F3D9BE')])) + rc(0, 196, 380, 64, 14, '#F48FB1') + p(spl([(0, 196, 'c'), (4, 120), (44, 66, 'c'), (96, 60, 'c'), (96, 196, 'c')], k=.3), '#F8C8D8') + p(spl([(16, 164, 'c'), (20, 124), (50, 84, 'c'), (84, 84, 'c'), (84, 164, 'c')], k=.3), '#BFE0F1')
    b += rc(150, 92, 190, 84, 8, '#5A6B78') + rc(160, 100, 170, 70, 5, '#8FC3DE') + rc(140, 172, 210, 15, 5, '#E98FAE') + ''.join(p(f'M{138 + i * 27} 74h27v24a13.500 13.500 0 0 1 -27 0Z', '#E0665A' if i % 2 == 0 else '#fff') for i in range(8))
    b += ''.join(el(w, 260, 36, 36, '#2B2B2D') + el(w, 260, 20, 20, '#C9CED2') + el(w, 260, 6, 6, '#6A7278') for w in (84, 300)) + icon('soft-ice-cream', 250, 4, 130) + rc(4, 208, 22, 18, 6, '#FFF1B8')
    return grp(b, f'translate({x} {y}) scale({s})')
def street(): return rc(0, 0, 600, 600, 0, grad([(0, '#CFE7F2'), (1, '#F4F8F5')])) + p('M0 430Q300 414 600 430V500H0Z', '#9CC46F') + rc(0, 486, 600, 114, 0, '#D9D5CC') + rc(0, 484, 600, 5, 0, '#B9B4A8')
def park(y=480): return GRASS(y) + leafy(70, y - 8, 1.16, 2) + leafy(540, y - 14, .86, 5)
def small(y=540): return lambda x, r=70: shadow(x, y, r, 8)
sh = small()

def seller(x, y): return person('deep', lambda: (lambda b: b.neck() + b.shirt(WHITE) + head(*b.at(b.n + 58), .95, 0, 0, 'short', 'open'))(Body((x, y), 0, 40)))

# ---------- poses ----------
def me(w, draw):
    """Draws with the skin and the hair of somebody of the stories."""
    return person(w['look'], draw)
def on_knees(w, near, far=None, lean=34, mouth='smile', eyes='down', rot=16, hands=('rest', 'rest'), hangs=(70, 78), long=(62, 62)):
    """Kneels, seen from the side. Everything is measured from the floor under the hips, and wrists are where the hands begin."""
    C, P = w['C'], w['P']; b = Body((0, -80), lean, 34); H = b.at(b.n + 58, 7)
    o = (reach(b.at(103, 10), far, C, 1, hands[1], *long, back=True, hang=hangs[1]) if far else '') + leg(b.at(-4, 8), 44, 196, P, SHOE, 100, l1=84, l2=78, back=True) + b.neck()
    o += leg(b.at(-4, -2), 48, 198, P, SHOE, 100, l1=84, l2=78) + b.hips(P) + b.shirt(C) + profile(*H, .95, rot, w['hair'], mouth, eyes)
    return o + reach(b.at(103, -4), near, C, 1, hands[0], *long, hang=hangs[0])
def licks(w, x=300, y=560, s=1.5, face=1):
    """An ice cream at the mouth, from the side, since that is where one sees the tongue at work."""
    C = w['C']; b, H = side(0, -130, C, 3, more=170); m = (H[0] + 47, H[1] + 36); c, h = (m[0] + 30, m[1] + 6), (m[0] + 44, m[1] + 42); back, front = grip(*h, -20, -1, .98)
    def draw():
        return b.neck() + b.shirt(C) + profile(*H, 1, -4, w['hair'], 'open', 'happy') + bare_arm(b.at(b.n - 19, -3), (h[0] - 10, h[1] + 10), C, 1, 58, 56) + back
    return grp(me(w, draw) + icon('soft-ice-cream', *c, 118, -20) + me(w, lambda: front), f'translate({x} {y}) scale({s * face} {s})')

# 1. ice cream: one thing after another
def icecream1(): return svg(street() + truck(338, 196, .9) + sh(106, 60) + sh(240, 60) + fig(240, 550, **BOY, s=.8, legs='walk', yaw=.6, mouth='open', R=(84, -322), kinds=('rest', 'point'), hangs=(None, -6), long=(62, 60)) + fig(104, 550, **GIRL, s=.78, legs='walk', yaw=.6, mouth='laugh', eyes='happy'))
FLAVORS = ({'#ffebca': '#FFD0DC', '#eac084': '#F093AF'}, {}, {'#ffebca': '#B57A50', '#eac084': '#7E4E2C', '#fff': '#E8C9AE'})
def icecream2():
    """At the window: three kinds to choose from."""
    van = rc(228, 84, 440, 440, 34, grad([(0, '#FDF3E3'), (1, '#F3D9BE')])) + rc(228, 400, 440, 124, 18, '#F48FB1') + el(446, 524, 62, 62, '#2B2B2D') + el(446, 524, 35, 35, '#C9CED2') + el(446, 524, 10, 10, '#6A7278')
    van += rc(286, 150, 330, 186, 10, '#5A6B78') + rc(298, 162, 318, 176, 4, '#8FC3DE') + inside('M298 162H600V338H298Z', grp(seller(0, 0), 'translate(476 430) scale(1.06)')) + rc(264, 330, 360, 24, 8, '#E98FAE')
    van += ''.join(p(f'M{258 + i * 46} 112h46v44a23 23 0 0 1 -46 0Z', '#E0665A' if i % 2 == 0 else '#fff') for i in range(8)) + rc(252, 104, 360, 14, 6, '#C9473F')
    return svg(street() + van + ''.join(icon('soft-ice-cream', x, 284, 100, colors=c) for x, c in zip((324, 394, 560), FLAVORS)) + sh(84, 56) + sh(192, 56) + fig(84, 556, **GIRL, s=.82, yaw=.55, legs='step', rot=-4, mouth='laugh') + fig(192, 556, **BOY, s=.84, yaw=.55, legs='step', rot=-4, mouth='open', R=(92, -322), kinds=('rest', 'point'), hangs=(None, 0)))
def cone(x, y, z=92, a=0): return icon('soft-ice-cream', x, y, z, a)
def icecream3(): return svg(park(540) + licks(BOY, 92, 640, 1.34) + licks(GIRL, 508, 640, 1.34, -1))
# 2. the ice cream fell
def fell1(): return svg(park(540) + licks(BOY, 206, 656, 1.56))
def fell2():
    splat = el(414, 548, 62, 15, '#F7E6C8', 'stroke="#E3C998" stroke-width="3"') + icon('soft-ice-cream', 414, 498, 110, 172) + lines('M372 400V446', 'M414 386V430', 'M456 400V446')
    return svg(park() + sh(250, 90) + splat + fig(250, 550, **BOY, s=1.06, mouth='cry', eyes='cry'))
def fell3():
    """She gives hers away."""
    c = (300, 232); h = (300, 274); g = lambda i: me(GIRL, lambda: grip(*h, 0, -1, .95)[i].replace(SK, SD))
    return svg(park() + sh(170) + sh(430) + fig(170, 548, **GIRL, s=.98, yaw=.5, legs='step', R=(122, -270), kinds=('rest', 'none'), long=(66, 64)) + g(0) + cone(*c, 118) + g(1) + fig(430, 548, **BOY, s=.98, face=-1, yaw=.5, legs='step', mouth='laugh', eyes='happy', R=(92, -268), kinds=('rest', 'rest'), hangs=(None, -10), long=(62, 58)))
# 3. a seed
def bed_(x=400, y=540, w=196): return GRASS(440) + p(spl([(x - w, y, 'c'), (x - w * .9, y - 42), (x, y - 72), (x + w * .9, y - 42), (x + w, y, 'c'), (x, y + 18)]), grad([(0, '#8A5F3C'), (1, '#5E3E24')])) + ''.join(el(x + u * w, y + v, 9, 5, '#4A2F1A', 'opacity=".6"') for u, v in ((-.62, -28), (-.3, -10), (.1, 2), (.42, -8), (.74, -28)))
def seed(x, y, r, k=1): return grp(p('M0 -17C11 -10 12 8 0 17C-12 8 -11 -10 0 -17Z', '#4A3626') + ln('M-3 -10Q-6 0 -3 10M3 -10Q6 0 3 10', '#EFE3CB', 2.6), f'translate({x} {y}) rotate({r}) scale({k})')
def seed1():
    """On the knees, a seed over the hole."""
    return svg(bed_(424, 552, 176) + sh(190, 90) + el(424, 500, 44, 13, '#33200F') + seed(430, 466, 14, 1.15) + lines('M450 430V450', 'M408 446V460', c='#8FA9B8') + grp(me(GIRL, lambda: on_knees(GIRL, (154, -106), hangs=(66, 0))), 'translate(176 552) scale(1.42)'))
def seed2():
    h = (292, 250); can = watering_can(h, ('#5FA8DC', '#2F6FAE', '#235C9C'))
    g = lambda i: me(GIRL, lambda: grip(*h, 14, -1, 1)[i])
    return svg(bed_() + sh(168, 80) + icon('seedling', 462, 446, 96) + ''.join(el(x, y, 5, 8, '#4F9CC4') for x, y in ((452, 338), (470, 356), (444, 372), (462, 388), (480, 376))) + fig(168, 552, **GIRL, s=1, legs='step', yaw=.55, L=False, mouth='smile') + me(GIRL, lambda: bare_arm((168 - 17, 552 - 321), (h[0] - 11, h[1] + 7), GIRL['C'], 1, 72, 70)) + g(0) + can + g(1))
def seed3(): return svg(bed_(410) + sh(130, 80) + icon('sunflower', 430, 286, 404) + fig(128, 552, **GIRL, s=1, yaw=.5, legs='step', rot=-8, mouth='laugh', eyes='open', R=(92, -360), kinds=('rest', 'point'), hangs=(None, -32)))
# 4. the tower
def block(x, y, c): return rc(x, y, 58, 58, 7, grad([(0, c[0]), (1, c[1])])) + rc(x + 11, y + 11, 36, 36, 5, 'none', f'stroke="{c[2]}" stroke-width="4" opacity=".55"')
def play(): return FLOOR_('#F4EFE4', 430) + rc(40, 60, 150, 120, 6, '#fff') + rc(50, 70, 130, 100, 0, '#BFE0F1') + icon('sun', 146, 104, 54) + p('M30 470H570L600 600H0Z', '#F3D9BE')
CUBES = (BLUE, RED, GREEN, YELLOW, PURPLE, BLUE)
def tower(x, y, n): return ''.join(block(x + (i % 2) * 3, y - 58 * (i + 1), CUBES[i % 6]) for i in range(n))
def on_floor(x, y, w, s=1, face=1, mouth='smile', eyes='open', L=None, R=None, brow='', kinds=('open', 'open'), hangs=(None, None), yaw=.4, rot=0, long=(76, 74)):
    """Sits on the floor with crossed legs. Wrists are measured from the middle of the seat."""
    from actions import crossed
    def draw():
        b = Body((0, -62), 2, 38); C = w['C']
        a = lambda i, t: arm(b.at(104, (-32, 32)[i]), (112, 68)[i], (66, 114)[i], C, flip=(-1, 1)[i])[0] if t is None else reach(b.at(104, (-32, 32)[i]), t, C, -1 if i == 0 and t[1] < -170 else 1, kinds[i], *long, hang=hangs[i])
        return crossed(b, w['P'], SHOE) + b.neck() + b.shirt(C) + head(*b.at(b.n + 58), .95, rot, yaw, w['hair'], mouth, eyes, 0, brow) + a(0, L) + a(1, R)
    return grp(person(w['look'], draw), f'translate({x} {y}) scale({s * face} {s})')
def tower1():
    """The hand holds the block from above."""
    x, y = 352, 552 - 58 * 5 - 8
    return svg(play() + shadow(190, 556, 150, 12) + shadow(382, 552, 60, 9) + tower(356, 552, 4) + block(x, y, PURPLE) + on_floor(190, 544, BOY, 1.06, R=(154, -280), kinds=('rest', 'rest'), hangs=(None, 38)))
def tower2():
    f = ''.join(grp(block(-29, -29, c), f'translate({x} {y}) rotate({a})') for x, y, a, c in ((358, 522, 8, BLUE), (436, 540, -20, RED), (520, 520, 30, GREEN), (470, 458, 50, YELLOW), (396, 420, -34, PURPLE), (550, 430, 14, BLUE)))
    def sad_():
        b = Body((0, -62), 2, 38); C = BOY['C']; H = b.at(b.n + 56); o = b.neck() + crossed_(b) + b.shirt(C) + head(*H, .95, 0, .15, 'short', 'sad', 'open', 0, 'sad')
        for m in (-1, 1): o += bare_arm(b.at(103, m * 33), (H[0] + m * 47, H[1] + 50), C, m, 56, 56, over=True) + grp(hand(0, 0, 0, 'rest', m), f'translate({H[0] + m * 46} {H[1] + 47}) rotate({-90 - m * 10}) scale(1.1)')
        return o
    return svg(play() + shadow(190, 556, 150, 12) + f + lines('M424 300Q444 340 440 372', 'M504 310Q524 346 522 376') + grp(me(BOY, sad_), 'translate(190 544) scale(1.06)'))
def crossed_(b, P=NAVY):
    from actions import crossed
    return crossed(b, P, SHOE)
def tower3(): return svg(play() + shadow(190, 556, 150, 12) + shadow(426, 552, 60, 9) + tower(398, 552, 7) + on_floor(190, 544, BOY, 1.06, mouth='laugh', eyes='happy', L=(-86, -256), R=(94, -256), kinds=('open', 'open'), hangs=(-118, -62), long=(58, 56)))
# 5. rain
def rainy(): return rc(0, 0, 600, 600, 0, grad([(0, '#8FA9BD'), (1, '#D5E0E6')])) + p('M0 470Q300 454 600 470V600H0Z', grad([(0, '#8DB56C'), (1, '#6E9A4C')])) + icon('cloud', 120, 74, 210) + icon('cloud', 420, 66, 240)
def drops(*holes):
    random.seed(8); o = ''
    for i in range(46):
        x, y = random.uniform(0, 600), random.uniform(110, 480)
        if not any(a < x < c and b < y < d for a, b, c, d in holes): o += ln(f'M{x:.0f} {y:.0f}l-5 22', '#4F86AE', 4.5, .75)
    return o
BOOTS = ('#F0B429', '#C98F14')
def rain1():
    """It starts: the hands feel the drops."""
    b = Body((0, -217), 0, 40); C = GIRL['C']
    def arms_():
        o = ''
        for m in (-1, 1): o += bare_arm(b.at(104, m * 34), (m * 92, -262), C, m, 56, 54) + grp(hand(0, 0, 0, 'rest', m), f'translate({m * 95} -263) rotate({-16 if m > 0 else 196}) scale(1.05)')
        return o
    return svg(rainy() + drops((196, 60, 404, 480)) + sh(300, 90) + fig(300, 550, **GIRL, s=1.02, boots=BOOTS, mouth='o', eyes='open', brow='up', L=False, R=False, rot=-6) + grp(me(GIRL, arms_), 'translate(300 550) scale(1.02)'))
def umbrella(x, y, n=212, a=0, w=150):
    """Open, and held at (x, y): what is behind somebody, and the pole in front."""
    c = ('#8E7BFF', '#6A55E8', '#4A38B8'); top = -n; d = f'M{-w} {top}C{-w} {top - 74} {-w * .55:.0f} {top - 122} 0 {top - 124}C{w * .55:.0f} {top - 122} {w} {top - 74} {w} {top}' + ''.join(f'Q{w - w * 2 * (i + .5) / 4:.0f} {top - 30} {w - w * 2 * (i + 1) / 4:.0f} {top}' for i in range(4)) + 'Z'
    dome = p(d, grad([(0, c[0]), (1, c[1])])) + p(f'M0 {top - 124}C{-w * .28:.0f} {top - 110} {-w * .5:.0f} {top - 60} {-w * .5:.0f} {top}Q{-w * .25:.0f} {top - 30} 0 {top}Z', c[2], 'opacity=".28"') + p(f'M0 {top - 124}C{w * .3:.0f} {top - 110} {w * .5:.0f} {top - 60} {w * .5:.0f} {top}Q{w * .75:.0f} {top - 30} {w} {top}C{w} {top - 74} {w * .55:.0f} {top - 122} 0 {top - 124}Z', '#fff', 'opacity=".12"') + ln(f'M0 {top - 124}V{top - 140}', '#5B6670', 7)
    pole = ln(f'M0 {top - 16}V26Q0 46 -15 46Q-29 46 -29 32', '#5B6670', 7)
    return grp(dome, f'translate({x} {y}) rotate({a})'), grp(pole, f'translate({x} {y}) rotate({a})')
def rain2():
    """The handle is in the hand, and the umbrella has just sprung open."""
    x, y, s = 268, 552, .94; b = Body((0, -217), 0, 40); C = GIRL['C']; h = (80, -322); q = (x + h[0] * s, y + h[1] * s); dome, pole = umbrella(*q, 112, 6, 180); g = grip(*h, 6, -1, .98)
    put = lambda f: grp(me(GIRL, f), f'translate({x} {y}) scale({s})')
    spring = lines('M118 176Q104 200 104 226', 'M566 190Q578 214 576 240', c='#fff', w=7)
    return svg(rainy() + drops((130, 40, 560, 480)) + sh(x, 90) + dome + spring + fig(x, y, **GIRL, s=s, boots=BOOTS, mouth='open', R=False) + put(lambda: bare_arm(b.at(103, 34), (h[0] - 8, h[1] + 9), C, 1, 52, 50) + g[0]) + pole + put(lambda: g[1]))
def rain3():
    """In the air over the puddle."""
    puddle = el(300, 552, 200, 30, '#7FB4D0') + el(300, 548, 168, 21, '#A9D3E6') + ''.join(ln(q, '#5B9BC0', 8) for q in ('M140 534Q110 504 102 474', 'M180 524Q162 494 162 466', 'M460 534Q490 504 498 474', 'M420 524Q438 494 438 466')) + ''.join(el(x, y, 7, 9, '#5B9BC0') for x, y in ((88, 456), (166, 444), (436, 442), (512, 456), (120, 490), (478, 488)))
    h = (382, 236); dome, pole = umbrella(*h, 92, 12, 158); b = Body((296, 366), 0, 37); C = RED
    def legs_():
        o = ''
        for m in (-1, 1):
            hip, knee, foot = b.at(-4, m * 17), (296 + m * 46, 432), (296 + m * 50, 484)
            o += p(bone(hip, 23, knee, 18.5) + bone(knee, 18.5, foot, 13), TEAL[0 if m < 0 else 1]) + grp(boot(0, 0, BOOTS), f'translate({foot[0] + m * 3} {foot[1] + 42}) rotate({-m * 8}) scale(.96)')
        return o
    g = grip(*h, 12, -1, 1)
    return svg(rainy() + drops((170, 40, 570, 470)) + dome + puddle + el(300, 548, 70, 11, '#3E7FA3', 'opacity=".4"') + me(GIRL, lambda: legs_() + b.neck() + b.hips(TEAL) + b.shirt(C) + head(*b.at(b.n + 56), .92, 0, 0, 'pony', 'laugh', 'happy') + reach(b.at(104, -32), (192, 186), C, -1, 'open', 56, 54, hang=-122, flip=-1)) + me(GIRL, lambda: bare_arm(b.at(104, 32), (h[0] - 8, h[1] + 10), C, 1, 56, 54) + g[0]) + pole + me(GIRL, lambda: g[1]))
# 6. a birthday
def party(): return rc(0, 0, 600, 600, 0, '#FBEFDC') + ''.join(ln(f'M{x} {y}Q{x + 75} {y + 54} {x + 150} {y}', '#C9A58A', 4) + ''.join(p(poly((x + 18 + i * 42, y + 20 + (i == 1) * 8), (x + 46 + i * 42, y + 20 + (i == 1) * 8), (x + 32 + i * 42, y + 58 + (i == 1) * 8)), c) for i, c in enumerate(cs)) for x, y, cs in ((0, 20, ('#E0665A', '#4C93DB', '#F4C22E')), (150, 20, ('#63B365', '#A76BD6', '#E0665A')), (300, 20, ('#4C93DB', '#F4C22E', '#63B365')), (450, 20, ('#A76BD6', '#E0665A', '#4C93DB')))) + icon('balloon', 424, 150, 124, -6) + icon('balloon', 528, 192, 130, 6, colors={'#f44336': '#4C93DB', '#c62828': '#235C9C', '#ff847a': '#fff'})
def table_(front='', y=430): return rc(-10, y, 620, 200, 0, grad([(0, '#F7FAFC'), (1, '#DCE6EE')])) + ''.join(p(f'M{i * 62 - 10} {y}h62v16a31 22 0 0 1 -62 0Z', '#F48FB1' if i % 2 else '#F8C8D8') for i in range(11)) + front
def hat_(H, s=1): return grp(p(poly((0, -148), (-40, -52), (40, -52)), '#4C93DB') + ''.join(ln(q, '#FFD34A', 7) for q in ('M-27 -84L30 -76', 'M-15 -112L18 -106')) + el(0, -150, 11, 11, '#FFD34A'), f'translate({H[0]:.0f} {H[1]:.0f}) scale({s})')
def girl_up(x, y, s, mouth, eyes='open', rot=0, yaw=0, L=None, R=None, kinds=('open', 'open'), hangs=(None, None), bend_=(1, -1)):
    def draw():
        b = Body((0, 0), 0, 41); H = b.at(b.n + 58); a = lambda i, t: arm(b.at(104, (-35, 35)[i]), (100, 80)[i], (94, 86)[i], RED, flip=(-1, 1)[i])[0] if t is None else reach(b.at(104, (-35, 35)[i]), t, RED, bend_[i], kinds[i], 60, 58, hang=hangs[i])
        return b.neck() + b.shirt(RED) + head(*H, .98, rot, yaw, 'pony', mouth, eyes) + hat_((H[0] + rot * .6, H[1]), .8) + a(0, L) + a(1, R)
    return grp(person(GIRL['look'], draw), f'translate({x} {y}) scale({s})')
def table_cake(x, blown): return table_(grp(cake(0, 0, blown), f'translate({x} 524) scale(1.5)'))
def party1(): return svg(party() + girl_up(300, 440, 1.25, 'laugh', 'happy', L=(-122, -146), R=(122, -146), hangs=(-132, -48), bend_=(-1, 1)) + table_cake(300, False))
def party2():
    def girl_():
        b, H = side(0, 0, RED, 9, more=90)
        return b.neck() + b.shirt(RED) + sleeve_arm(b, (44, 6), RED, 1, 'rest', hang=58) + profile(*H, 1, 5, 'pony', 'blow', 'down') + grp(hat_((0, 0), .8), f'translate({H[0] - 8:.0f} {H[1]:.0f}) rotate(-4)') + grp(air(0, 0, '#7FA9C0'), f'translate({H[0] + 60:.0f} {H[1] + 32:.0f})')
    return svg(party() + table_cake(428, True) + grp(me(GIRL, girl_), 'translate(128 520) scale(1.5)'))
def party3():
    """The bear is out of its box, and she hugs it."""
    b = Body((0, 0), 0, 41, 150); C = RED; k = 1.36; x, y = 214, 470
    def girl_():
        H = b.at(b.n + 56, -6); back, front = around(b, C, ((-10, 78 - 150 + 22), (18, -62)), 64, 60, 36, .95)
        return b.neck() + b.shirt(C) + head(*H, .98, 5, .1, 'pony', 'smile', 'happy') + hat_((H[0] + 2, H[1] + 2), .8) + back + teddy(4, 24, .42, ground=False) + front
    box = p(poly((392, 372), (562, 372), (548, 346), (406, 346)), '#7A4A1E') + rc(392, 372, 170, 104, 8, grad([(0, '#F7B84A'), (1, '#E0862A')])) + rc(464, 372, 26, 104, 0, '#D9473A') + rc(384, 366, 186, 18, 6, '#F9CB78') + rc(464, 366, 26, 18, 0, '#D9473A')
    lid = grp(rc(-92, -13, 184, 30, 8, '#F7B84A') + rc(-13, -13, 26, 30, 0, '#D9473A') + ln('M0 -14C-34 -50 -48 -14 0 -14C34 -50 48 -14 0 -14', '#D9473A', 10), 'translate(470 520) rotate(-7)')
    return svg(party() + grp(me(GIRL, girl_), f'translate({x} {y}) scale({k})') + table_('', 440) + box + lid)
# 7. muddy hands
def mud(x, y, a, b): return el(x, y, a, b, '#7A5230') + el(x - a * .1, y - b * .15, a * .72, b * .6, '#8F6540')
def muddy1():
    """Both hands in it."""
    M = '#6B4526'; pie = p(spl([(330, 520), (346, 470), (400, 448), (462, 466), (486, 520)]), M) + el(404, 466, 40, 10, '#8F6540') + ''.join(el(x, y, r, r * .7, M) for x, y, r in ((322, 452, 8), (500, 446, 7), (350, 430, 6), (474, 424, 5)))
    return svg(park(430) + mud(400, 536, 196, 44) + sh(150, 90) + grp(me(BOY, lambda: on_knees(BOY, (150, -74), (140, -84), 36, 'open', 'open', 10, hangs=(62, 60), long=(60, 58))), 'translate(160 552) scale(1.36)') + pie + el(322, 300, 9, 6, M) + icon('bucket', 536, 486, 96))
def muddy2():
    M = '#7A5230'
    def draw():
        b = Body((300, 420), 0, 41); C = BLUE; H = b.at(b.n + 58)
        return b.neck() + b.shirt(C) + head(*H, .98, 0, 0, 'short', 'o', 'wide', 0, 'up') + el(330, 270, 11, 7, M) + el(268, 254, 8, 6, M) + ''.join(el(x, y, r, r * .7, M) for x, y, r in ((286, 360, 12), (318, 384, 15), (300, 340, 7))) + reach(b.at(104, -35), (212, 284), C, -1, l1=62, l2=60, hang=-106, flip=-1) + reach(b.at(104, 35), (388, 284), C, 1, l1=62, l2=60, hang=-74)
    hands = lambda x, m: grp(person('brown', lambda: '') + grp(tint_hand(), f'scale({m} 1)'), f'translate({x} 258)')
    return svg(park(470) + grp(person('brown', draw) + muddy_hand(212, 284, -106, -1) + muddy_hand(388, 284, -74, 1), 'translate(-180 -66) scale(1.6)'))
def muddy_hand(x, y, a, f): return tinted(lambda: hand(x + 3 * math.cos(math.radians(a)), y + 3 * math.sin(math.radians(a)), a, 'open', f), {'#F0C3A0': '#7A5230'})
def muddy3():
    from doing import wash_hands
    h = other['hair']; other['hair'] = 'short'; k = actions_look('brown', wash_hands); other['hair'] = h; return k
def actions_look(name, draw):
    """One of the old pictures, with the boy of the stories in it."""
    import kid
    old = dict(kid.NEXT_LOOK); kid.NEXT_LOOK.update({k: name for k in old})
    try: return draw()
    finally: kid.NEXT_LOOK.update(old)

# 8. good night
PJ = ('#8FA8DC', '#6A84BE', '#4A6296')
def night1():
    import actions
    b = dict(actions.__dict__); keep = actions.PURPLE; actions.PURPLE = PJ; other_ = other['hair']; other['hair'] = 'short'
    try: return actions_look('brown', actions.brush_teeth)
    finally: actions.PURPLE = keep; other['hair'] = other_
def room_(): return FLOOR_('#CBD5EA', 470) + rc(406, 50, 150, 150, 6, '#fff') + rc(416, 60, 130, 130, 0, grad([(0, '#1D2B57'), (1, '#3A4C85')])) + icon('crescent-moon', 484, 124, 74) + ''.join(el(x, y, 3, 3, '#FFE9A8') for x, y in ((434, 84), (530, 88), (438, 168)))
def night2():
    """Side by side in bed, and the book in front of both."""
    w = WOOD(); o = room_() + rc(40, 232, 400, 300, 22, w) + rc(24, 212, 30, 380, 12, w) + rc(426, 212, 30, 380, 12, w)
    o += ''.join(p(spl([(x - 92, 300), (x - 70, 276), (x, 268), (x + 70, 276), (x + 92, 300), (x + 88, 400), (x - 88, 400)]), '#fff', 'stroke="#D3DCEB" stroke-width="3"') for x in (146, 326))
    B, M = Body((158, 470), 3, 38), Body((314, 470), -3, 42, 138); Hb, Hm = B.at(B.n + 56, 2), M.at(M.n + 56, -2)
    boy = me(BOY, lambda: B.neck() + B.shirt(PJ) + head(*Hb, .95, 9, .35, 'short', 'smile', 'open'))
    mom = me(MOM, lambda: M.neck() + M.shirt(PURPLE) + head(*Hm, .94, -7, -.3, 'long', 'open', 'down'))
    cover = p(spl([(24, 430, 'c'), (130, 418), (240, 428), (350, 418), (456, 430, 'c'), (466, 610, 'c'), (14, 610, 'c')]), grad([(0, '#5C9C8C'), (1, '#33705F')])) + p(spl([(24, 418, 'c'), (130, 406), (240, 416), (350, 406), (456, 418, 'c'), (458, 452, 'c'), (240, 446), (22, 452, 'c')]), '#fff', 'stroke="#DCE3EE" stroke-width="2"') + ''.join(ln(f'M30 {y}Q130 {y - 12} 240 {y - 2}T452 {y}', '#A9D3C5', 7, .5) for y in (500, 548))
    book = grp(p(poly((-96, -56), (0, -40), (96, -56), (96, 50), (0, 66), (-96, 50)), '#D9564B') + p(poly((-87, -56), (0, -42), (87, -56), (87, 41), (0, 56), (-87, 41)), '#FBF6E8') + ln('M0 -42V56', '#C9BFA6', 3) + grp(art(nouns.dog), 'translate(-82 -42) scale(.125)') + icon('sun', 44, -10, 50), 'translate(240 412)')
    hold = lambda w_, b, x, m, C: me(w_, lambda: bare_arm(b.at(b.n - 19, m * 34), (x + m * 11, 428), C, -m, 58, 54, over=True) + ''.join(grip(x, 418, -m * 6, m, 1)))
    return svg(o + boy + mom + cover + book + hold(BOY, B, 146, -1, PJ) + hold(MOM, M, 334, 1, PURPLE))
def night3():
    import actions
    h = other['hair']; other['hair'] = 'short'; keep = actions.YELLOW; actions.YELLOW = PJ
    try: return actions_look('brown', actions.sleep)
    finally: other['hair'] = h; actions.YELLOW = keep

# 9. the cat in the tree
def big_tree(): return GRASS(490) + p(spl([(404, 560, 'c'), (424, 420), (416, 250), (504, 240), (498, 420), (524, 560, 'c')]), grad([(0, '#9A6E45'), (1, '#68452A')], 0, 0, 1, 0)) + ln('M430 312Q350 316 282 298', '#7E5735', 22) + crown([(590, 186, 76), (430, 190, 66), (512, 210, 74), (360, 130, 58), (594, 70, 72), (400, 60, 62), (500, 34, 74), (480, 120, 92)], 6, 64)
def cat_(x, y, s=.3): return grp(art(nouns.cat), f'translate({x - 300 * s} {y - 548 * s}) scale({s})')
def ladder_(x, y, x2, y2, n=8):
    o = ''; w = 46
    for i in range(n): t = (i + .5) / n; X, Y = x + (x2 - x) * t, y + (y2 - y) * t; o += ln(f'M{X} {Y}H{X + w}', '#C98F55', 10)
    return ln(f'M{x} {y}L{x2} {y2}M{x + w} {y}L{x2 + w} {y2}', '#A06C3B', 12) + o
def cat1(): return svg(big_tree() + sh(140, 80) + cat_(330, 300, .3) + fig(138, 550, **GIRL, s=.96, legs='step', yaw=.5, rot=-10, mouth='o', brow='up', R=(88, -356), kinds=('rest', 'point'), hangs=(None, -30)))
def cat2():
    """She carries the ladder at her side, one hand behind and one in front."""
    x, y, s = 168, 550, .96; r = lambda u: 362 - (u + 24) * .052; near, far = (140, r(140)), (246, r(246)); g, f = (lambda i: me(GIRL, lambda: grip(*near, 88, 1, 1)[i])), (lambda i: me(GIRL, lambda: grip(*far, 88, 1, .95)[i].replace(SK, SD)))
    return svg(big_tree() + sh(x, 80) + cat_(352, 300, .3) + fig(x, y, **GIRL, s=s, legs='walk', yaw=.6, mouth='smile', L=False, R=((far[0] - x) / s, (far[1] - 14 - y) / s), kinds=('none', 'none'), long=(62, 60)) + f(0) + g(0) + grp(ladder_flat(), 'translate(-24 362) rotate(-3)') + f(1) + g(1) + me(GIRL, lambda: bare_arm((x - 16, y - 321 * s), (near[0], near[1] - 13), GIRL['C'], 1, 54, 52)))
def ladder_flat(): return ln('M0 0H330M0 44H330', '#A06C3B', 11) + ''.join(ln(f'M{x} 0V44', '#C98F55', 9) for x in range(24, 330, 40))
def cat3():
    x, y, s = 196, 700, 1.34; b = Body((0, -217), 0, 41)
    def arms_(i): return around(b, GIRL['C'], ((-8, -262), (26, -286)), 62, 58, 36, .95)[i]
    put = lambda f: grp(f, f'translate({x} {y}) scale({s})')
    return svg(big_tree() + ladder_(356, 560, 384, 270) + fig(x, y, **GIRL, s=s, mouth='smile', eyes='happy', rot=6, L=False, R=False) + put(me(GIRL, lambda: arms_(0))) + put(grp(tail_free_cat(), 'translate(-66 -372) scale(.27)')) + put(me(GIRL, lambda: arms_(1))))
def tail_free_cat(): return art(nouns.cat)
# 10. the fall
def path_(): return GRASS(470) + p('M0 520Q300 504 600 520V580Q300 566 0 580Z', '#E4D3B0')
def bike1():
    import actions
    h = other['hair']; other['hair'] = 'short'; keep = actions.YELLOW; actions.YELLOW = BLUE
    try: return actions_look('brown', lambda: actions.ride(True))
    finally: other['hair'] = h; actions.YELLOW = keep
def on_ground(mouth, eyes, brow='', near=(84, -74), far=(92, -84), hang=50):
    """Sits on the ground with one knee up, and holds it. Measured from the floor under the hips."""
    C = BOY['C']; b = Body((0, -34), -4, 36)
    o = reach(b.at(103, 18), far, C, 1, 'rest', 62, 58, back=True, hang=60) + leg(b.at(2, 10), 8, 6, NAVY, SHOE, -84, l1=86, l2=84, shorts=True, back=True) + b.neck() + b.hips(NAVY) + b.shirt(C) + head(*b.at(b.n + 56, 4), .95, 8, .5, 'short', mouth, eyes, 0, brow)
    hip = b.at(0, 2); a = aim(hip, (108, -22), -1, 92, 90); o += leg(hip, *a, NAVY, SHOE, 0, l1=92, l2=90, shorts=True)
    return o, reach(b.at(103, -16), near, C, 1, 'rest', 64, 60, hang=hang), step(hip, 92, a[0])
def scrape(x, y): return p(spl([(x - 11, y - 4), (x, y - 9), (x + 11, y - 3), (x + 8, y + 7), (x - 5, y + 8)]), '#D9473A') + ''.join(ln(f'M{x + u} {y + 10}v{v}', '#D9473A', 3) for u, v in ((-3, 6), (4, 9)))
def bike2():
    o = path_() + grp(art(nouns.bicycle), 'translate(318 246) rotate(20) scale(.56)') + shadow(230, 562, 170, 10)
    return svg(o + grp(me(BOY, lambda: (lambda q: q[0] + scrape(q[2][0] + 8, q[2][1] + 4) + q[1])(on_ground('cry', 'cry'))), 'translate(150 556) scale(1.3)'))
def bike3():
    """Mother puts a plaster on the knee."""
    o = path_() + grp(art(nouns.bicycle), 'translate(330 176) scale(.44)') + shadow(210, 562, 150, 10) + shadow(440, 562, 90, 9); k = on_ground('smile', 'open')[2]; u, v = 120 + k[0] * 1.2, 556 + k[1] * 1.2
    return svg(o + grp(me(BOY, lambda: on_ground('smile', 'open')[0]), 'translate(120 556) scale(1.2)') + icon('adhesive-bandage', u + 4, v + 2, 60, 30, colors={'#e0e1e0': '#5FA8DC', '#bdbdbd': '#2F6FAE'}) + kneel(424, 558, MOM, ((u + 36 - 424) / 1.16, (v - 2 - 558) / 1.16), ((u + 30 - 424) / 1.16, (v + 16 - 558) / 1.16), 1.16) + grp(me(BOY, lambda: on_ground('smile', 'open', near=(-30, -26), hang=96)[1]), 'translate(120 556) scale(1.2)'))
def kneel(x, y, w, R, L, s=1.06, mouth='smile'):
    """Kneels, facing left. The wrists are measured from the knees."""
    def draw():
        b = Body((0, -96), 14, 38); P = w['P']
        o = p(tube([(-4, -96, 30), (34, -44, 27), (44, -16, 22)]), P[1]) + p(tube([(44, -16, 20), (-10, -12, 18), (-64, -12, 14)]), P[1]) + side_shoe((-78, -14), 200, SHOE, -1)
        return o + p(tube([(-10, -98, 30), (38, -62, 27), (52, -22, 22)]), P[0]) + b.hips(P) + b.neck() + b.shirt(w['C']) + head(*b.at(b.n + 54, 4), .84, 12, .6, w['hair'], mouth, 'down') + reach(b.at(104, 18), (-R[0], R[1]), w['C'], 1, 'fist', 68, 64, back=True) + reach(b.at(103, -16), (-L[0], L[1]), w['C'], 1, 'fist', 72, 68)
    return grp(person(w['look'], draw), f'translate({x} {y}) scale({-s} {s})')

# 11. where is the bear?
def nursery(): return FLOOR_('#E9E3F3', 430) + rc(420, 50, 140, 120, 6, '#fff') + rc(430, 60, 120, 100, 0, '#BFE0F1') + icon('cloud', 490, 108, 80)
def low_bed():
    w = WOOD(); return rc(238, 250, 24, 280, 8, w) + rc(560, 300, 24, 230, 8, w) + rc(250, 388, 322, 26, 6, w) + rc(256, 340, 308, 52, 14, '#EDF1F7') + p(spl([(264, 318), (310, 290), (352, 300), (354, 350), (270, 356)]), '#fff', 'stroke="#D3DCEB" stroke-width="3"') + p(spl([(330, 348, 'c'), (440, 336), (566, 346, 'c'), (566, 404, 'c'), (330, 404, 'c')]), grad([(0, '#F2B84B'), (1, '#D9932F')]))
def lost1():
    """A hand over the eyes: she looks for something."""
    q = ''.join(f'<text x="{x}" y="{y}" font-family="Arial, sans-serif" font-size="{z}" font-weight="700" fill="#F08A3C">?</text>' for x, y, z in ((256, 150, 92), (320, 204, 60)))
    b = Body((0, -217), 0, 37); x, y, s = 150, 552, .98
    hand_ = grp(me(GIRL, lambda: bare_arm(b.at(103, 27), (62, -404), RED, 1, 56, 52) + grp(hand(0, 0, 0, 'rest', 1).replace(SK, SK), 'translate(62 -407) rotate(188) scale(1.12 -1.12)')), f'translate({x} {y}) scale({s})')
    return svg(nursery() + low_bed() + sh(x, 80) + q + fig(x, y, **GIRL, s=s, yaw=.5, legs='step', mouth='flat', brow='up', R=False) + hand_)
def under_bed():
    w = WOOD(); return grp(rc(250, 150, 26, 408, 8, w) + rc(566, 250, 26, 308, 8, w) + rc(262, 340, 318, 28, 6, w) + rc(268, 288, 306, 56, 14, '#EDF1F7') + p(spl([(276, 262), (322, 234), (364, 244), (366, 298), (282, 304)]), '#fff', 'stroke="#D3DCEB" stroke-width="3"') + p(spl([(342, 296, 'c'), (452, 284), (578, 294, 'c'), (578, 356, 'c'), (342, 356, 'c')]), grad([(0, '#F2B84B'), (1, '#D9932F')])), 'translate(60 0)')
def lost2():
    """On hands and knees, and the bear is right there."""
    def girl_():
        b = Body((84, 438), 72, 35); C, P = RED, TEAL; H = b.at(b.n + 50, 8); far = (316, 484)
        o = bare_arm(b.at(102, 12), far, C, 1, 76, 74, far=True) + grp(hand(0, 0, 0, 'rest', 1).replace(SK, SD), f'translate({far[0] + 2} {far[1]}) rotate(6) scale(1.1)')
        o += leg(b.at(-2, 10), 84, 180, P, SHOE, 96, l1=90, l2=84, back=True) + b.neck() + leg(b.at(-2, -4), 90, 182, P, SHOE, 96, l1=92, l2=84) + b.hips(P) + b.shirt(C) + profile(*H, .95, 10, 'pony', 'open', 'open', brow='up')
        return o + bare_arm(b.at(101, -6), (194, 514), C, -1, 60, 58) + grp(hand(0, 0, 0, 'rest', 1), 'translate(195 517) rotate(48) scale(1.05)')
    return svg(nursery() + under_bed() + shadow(160, 552, 130, 9) + shadow(470, 540, 90, 8) + bear(466, 536, .4) + me(GIRL, girl_))
def lost3():
    x, y, s = 190, 700, 1.34; b = Body((0, -217), 0, 41); put = lambda f: grp(f, f'translate({x} {y}) scale({s})')
    arms_ = lambda i: me(GIRL, lambda: around(b, RED, ((-12, -268), (20, -282)), 62, 58, 36, .95)[i])
    return svg(nursery() + low_bed() + fig(x, y, **GIRL, s=s, mouth='smile', eyes='happy', rot=6, L=False, R=False) + put(arms_(0)) + put(teddy(4, -196, .43, ground=False)) + put(arms_(1)) + ''.join(icon('red-heart', u, v, z, a) for u, v, z, a in ((320, 140, 54, 10), (366, 84, 38, -8))))
TALES = ('icecream', 'fell', 'seed', 'tower', 'rain', 'party', 'muddy', 'night', 'cat', 'bike', 'lost')
GRID = {f't_{t}_{i}': globals()[f'{t}{i}'] for t in TALES for i in (1, 2, 3)}
# noto: soft-ice-cream ice-cream bucket seedling sunflower sun cloud balloon crescent-moon adhesive-bandage red-heart
