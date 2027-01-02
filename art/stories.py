"""Stories in three pictures, with the same boy and girl, and their mother. The pictures of a story share one place,
so what changes from one to the next is what happens."""
import nouns
from people import *
from sentences import BOY, GIRL, MOM, bear
from doing import air, bare_arm, cake, grip, profile, side, sleeve_arm
from things import PLASTER, WOOD, leafy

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

def seller(x, y): return person('deep', lambda: (lambda b: b.neck() + b.shirt(WHITE) + head(*b.at(b.n + 58), .95, 0, 0, 'short', 'open') + p(spl([(-44, -44, 'c'), (-40, -78), (40, -78), (44, -44, 'c')]), '#fff', f'stroke="#CBD4DA" stroke-width="3" transform="translate({b.at(b.n + 58)[0]:.0f} {b.at(b.n + 58)[1] + 4:.0f})"'))(Body((x, y), 0, 40)))

# 1. ice cream: one thing after another
def icecream1(): return svg(street() + truck(312, 214, .8) + sh(92, 56) + sh(228, 56) + fig(228, 548, **BOY, s=.74, legs='walk', yaw=.6, mouth='open', L=(92, -318), kinds=('point', 'open'), hangs=(-16, None)) + fig(92, 548, **GIRL, s=.74, legs='walk', yaw=.6, mouth='laugh', eyes='happy'))
def icecream2():
    t = grp(truck(0, 0), 'translate(36 74) scale(1.4)')
    s = inside('M260 214H498V312H260Z', rc(256, 208, 250, 120, 0, '#8FC3DE') + grp(seller(0, 0), 'translate(380 414) scale(.94)'))
    return svg(street() + t + s + icon('ice-cream', 298, 276, 62) + icon('soft-ice-cream', 466, 272, 72) + rc(228, 314, 300, 22, 7, '#E98FAE') + fig(176, 640, **BOY, s=.8, yaw=.6, legs='step', L=(104, -392), kinds=('point', 'open'), hangs=(-34, None), mouth='open', rot=-8) + fig(508, 640, **GIRL, s=.8, face=-1, yaw=.5, legs='step', rot=-8, mouth='laugh'))
def cone(x, y, z=92, a=0): return icon('soft-ice-cream', x, y, z, a)
def icecream3(): return svg(park() + sh(196) + sh(404) + fig(196, 548, **BOY, s=.94, R=(70, -326), kinds=('open', 'fist'), hangs=(None, -84), mouth='laugh', eyes='happy', held=cone(70, -368, 120, 6)) + fig(404, 548, **GIRL, s=.94, R=(70, -326), kinds=('open', 'fist'), hangs=(None, -84), mouth='laugh', eyes='happy', held=cone(70, -368, 120, 6)))

# 2. the ice cream fell
def fell1(): return svg(park() + sh(300, 90) + fig(300, 550, **BOY, s=1.06, R=(70, -326), kinds=('open', 'fist'), hangs=(None, -84), mouth='laugh', eyes='happy', held=cone(70, -370, 126, 6)))
def fell2():
    splat = el(414, 548, 62, 15, '#F7E6C8', 'stroke="#E3C998" stroke-width="3"') + icon('soft-ice-cream', 414, 498, 110, 172) + lines('M372 400V446', 'M414 386V430', 'M456 400V446')
    return svg(park() + sh(250, 90) + splat + fig(250, 550, **BOY, s=1.06, mouth='cry', eyes='cry'))
def fell3(): return svg(park() + sh(180) + sh(412) + fig(412, 548, **BOY, s=.96, face=-1, yaw=.5, legs='step', mouth='laugh', eyes='happy', L=(88, -290), hangs=(-50, None)) + fig(180, 548, **GIRL, s=.96, yaw=.5, legs='step', mouth='smile', L=(96, -284), kinds=('fist', 'open'), hangs=(-70, None)) + cone(292, 222, 124, 4))

# 3. a seed
def bed_(): return GRASS(440) + p('M210 540Q216 470 400 466Q584 470 590 540Q400 566 210 540Z', grad([(0, '#8A5F3C'), (1, '#5E3E24')])) + ''.join(el(x, y, 9, 5, '#4A2F1A', 'opacity=".6"') for x, y in ((280, 510), (340, 530), (420, 500), (480, 534), (540, 512), (386, 548)))
def seed1():
    seed = lambda x, y, r: grp(p('M0 -17C11 -10 12 8 0 17C-12 8 -11 -10 0 -17Z', '#4A3626') + ln('M-3 -10Q-6 0 -3 10M3 -10Q6 0 3 10', '#EFE3CB', 2.6), f'translate({x} {y}) rotate({r})')
    return svg(bed_() + sh(180, 80) + el(404, 486, 34, 11, '#3A2414') + seed(398, 404, 14) + seed(420, 440, -20) + seed(396, 470, 30) + lines('M372 366V392', 'M436 388V414', c='#8FA9B8') + fig(186, 552, **GIRL, s=.96, legs='step', yaw=.6, lean=18, rot=12, mouth='smile', L=(190, -206), R=(176, -192), kinds=('open', 'open'), hangs=(58, 74), long=(82, 80)))
def seed2():
    can = grp(p(poly((-40, -34), (40, -34), (34, 40), (-34, 40)), grad([(0, '#5FA8DC'), (1, '#2F6FAE')])) + ln('M34 20L92 -26', '#2F6FAE', 14) + el(96, -30, 10, 17, '#235C9C', 'transform="rotate(40 96 -30)"') + ln('M-36 -20Q-78 0 -36 30', '#235C9C', 9) + el(0, -34, 40, 9, '#235C9C'), 'translate(330 282) rotate(26)')
    return svg(bed_() + sh(170, 80) + icon('seedling', 436, 446, 96) + can + ''.join(el(x, y, 5, 8, '#4F9CC4') for x, y in ((424, 334), (440, 356), (416, 372), (434, 392), (450, 376))) + fig(172, 552, **GIRL, s=.96, legs='step', yaw=.55, L=(116, -272), R=(116, -294), kinds=('fist', 'fist'), long=(64, 62)))
def seed3(): return svg(bed_() + sh(170, 80) + icon('sunflower', 420, 300, 390) + fig(172, 552, **GIRL, s=.96, legs='step', yaw=.5, mouth='laugh', eyes='happy', L=(66, -330), R=(84, -310), hangs=(-50, -40), long=(58, 54)))

# 4. the tower
def block(x, y, c): return rc(x, y, 58, 58, 7, grad([(0, c[0]), (1, c[1])])) + rc(x + 11, y + 11, 36, 36, 5, 'none', f'stroke="{c[2]}" stroke-width="4" opacity=".55"')
def play(): return FLOOR_('#F4EFE4', 430) + rc(40, 60, 150, 120, 6, '#fff') + rc(50, 70, 130, 100, 0, '#BFE0F1') + icon('sun', 146, 104, 54) + p('M30 470H570L600 600H0Z', '#F3D9BE')
CUBES = (BLUE, RED, GREEN, YELLOW, PURPLE, BLUE)
def tower(x, y, n): return ''.join(block(x + (i % 2) * 3, y - 58 * (i + 1), CUBES[i % 6]) for i in range(n))
def on_floor(x, y, w, s=1, face=1, mouth='smile', eyes='open', L=None, R=None, brow='', kinds=('open', 'open'), hangs=(None, None), yaw=.4, rot=0):
    """Sits on the floor with crossed legs. Wrists are measured from the middle of the seat."""
    from actions import crossed
    def draw():
        b = Body((0, -62), 2, 38); C = w['C']
        a = lambda i, t: arm(b.at(104, (-32, 32)[i]), (112, 68)[i], (66, 114)[i], C, flip=(-1, 1)[i])[0] if t is None else reach(b.at(104, (-32, 32)[i]), t, C, -1 if i == 0 and t[1] < -170 else 1, kinds[i], 76, 74, hang=hangs[i])
        return crossed(b, w['P'], SHOE) + b.neck() + b.shirt(C) + head(*b.at(b.n + 58), .95, rot, yaw, w['hair'], mouth, eyes, 0, brow) + a(0, L) + a(1, R)
    return grp(person(w['look'], draw), f'translate({x} {y}) scale({s * face} {s})')
def tower1(): return svg(play() + shadow(190, 556, 150, 12) + shadow(426, 552, 60, 9) + tower(398, 552, 4) + on_floor(190, 544, BOY, 1.06, R=(186, -270), hangs=(None, -10)) + block(394, 552 - 58 * 5 - 6, PURPLE))
def tower2():
    f = ''.join(grp(block(-29, -29, c), f'translate({x} {y}) rotate({a})') for x, y, a, c in ((352, 522, 8, BLUE), (430, 540, -20, RED), (516, 520, 30, GREEN), (466, 458, 50, YELLOW), (392, 420, -34, PURPLE), (548, 430, 14, BLUE)))
    return svg(play() + shadow(190, 556, 150, 12) + f + lines('M420 300Q440 340 436 372', 'M500 310Q520 346 518 376') + on_floor(190, 544, BOY, 1.06, mouth='sad', brow='sad', rot=6))
def tower3(): return svg(play() + shadow(190, 556, 150, 12) + shadow(426, 552, 60, 9) + tower(398, 552, 7) + on_floor(190, 544, BOY, 1.06, mouth='laugh', eyes='happy', L=(-96, -258), R=(104, -258), hangs=(-110, -70)))

# 5. rain
def rainy(): return rc(0, 0, 600, 600, 0, grad([(0, '#8FA9BD'), (1, '#D5E0E6')])) + p('M0 470Q300 454 600 470V600H0Z', grad([(0, '#8DB56C'), (1, '#6E9A4C')])) + icon('cloud', 120, 74, 210) + icon('cloud', 420, 66, 240)
def drops(*holes):
    random.seed(8); o = ''
    for i in range(46):
        x, y = random.uniform(0, 600), random.uniform(110, 480)
        if not any(a < x < c and b < y < d for a, b, c, d in holes): o += ln(f'M{x:.0f} {y:.0f}l-5 22', '#4F86AE', 4.5, .75)
    return o
BOOT = '#F0B429'
def rain1(): return svg(rainy() + drops() + sh(300, 90) + fig(300, 550, **GIRL, s=1.02, shoe=BOOT, mouth='o', eyes='open', brow='up', L=(-84, -312), R=(84, -312), hangs=(-130, -50), bend=(-1, 1), rot=-6))
def umbrella(x, y, n=212, a=0, w=150):
    """Open, and held at (x, y): what is behind somebody, and the pole in front."""
    c = ('#8E7BFF', '#6A55E8', '#4A38B8'); top = -n; d = f'M{-w} {top}C{-w} {top - 74} {-w * .55:.0f} {top - 122} 0 {top - 124}C{w * .55:.0f} {top - 122} {w} {top - 74} {w} {top}' + ''.join(f'Q{w - w * 2 * (i + .5) / 4:.0f} {top - 30} {w - w * 2 * (i + 1) / 4:.0f} {top}' for i in range(4)) + 'Z'
    dome = p(d, grad([(0, c[0]), (1, c[1])])) + p(f'M0 {top - 124}C{-w * .28:.0f} {top - 110} {-w * .5:.0f} {top - 60} {-w * .5:.0f} {top}Q{-w * .25:.0f} {top - 30} 0 {top}Z', c[2], 'opacity=".28"') + p(f'M0 {top - 124}C{w * .3:.0f} {top - 110} {w * .5:.0f} {top - 60} {w * .5:.0f} {top}Q{w * .75:.0f} {top - 30} {w} {top}C{w} {top - 74} {w * .55:.0f} {top - 122} 0 {top - 124}Z', '#fff', 'opacity=".12"') + ln(f'M0 {top - 124}V{top - 140}', '#5B6670', 7)
    pole = ln(f'M0 {top - 16}V26Q0 46 -15 46Q-29 46 -29 32', '#5B6670', 7)
    return grp(dome, f'translate({x} {y}) rotate({a})'), grp(pole, f'translate({x} {y}) rotate({a})')
def rain2():
    dome, pole = umbrella(352, 330, 158, 4, 176)
    return svg(rainy() + drops((170, 60, 536, 480)) + sh(290, 90) + dome + fig(290, 552, **GIRL, s=.92, shoe=BOOT, mouth='open', R=(67, -240), kinds=('open', 'none'), bend=(1, -1), held=grp(pole, 'scale(1.087) translate(-290 -552)'), over=person(GIRL['look'], lambda: ''.join(grip(68, -243, 4, -1, 1)))))
def rain3():
    puddle = el(300, 552, 196, 30, '#7FB4D0') + el(300, 548, 166, 21, '#A9D3E6') + ''.join(ln(q, '#5B9BC0', 8) for q in ('M140 534Q110 504 102 474', 'M180 524Q162 494 162 466', 'M460 534Q490 504 498 474', 'M420 524Q438 494 438 466')) + ''.join(el(x, y, 7, 9, '#5B9BC0') for x, y in ((88, 456), (166, 444), (436, 442), (512, 456), (120, 490), (478, 488)))
    h = (376, 250); dome, pole = umbrella(*h, 100, 10, 160)
    def girl_():
        b = Body((296, 380), 0, 37); C = RED
        o = leg(b.at(-6, -18), 124, 72, TEAL, BOOT, 128, -1, l1=84, l2=78) + leg(b.at(-6, 18), 56, 108, TEAL, BOOT, 52, l1=84, l2=78) + b.neck() + b.hips(TEAL) + b.shirt(C) + head(*b.at(b.n + 56), .92, 0, 0, 'pony', 'laugh', 'happy') + arm(b.at(104, -32), 204, 236, C, flip=-1)[0]
        return o, bare_arm(b.at(104, 32), (h[0] - 8, h[1] + 8), C, 1, 56, 54)
    g = grip(*h, 10, -1, 1)
    return svg(rainy() + drops((170, 40, 560, 470)) + dome + puddle + person(GIRL['look'], lambda: girl_()[0]) + person(GIRL['look'], lambda: girl_()[1] + g[0]) + pole + person(GIRL['look'], lambda: g[1]))

# 6. a birthday
def party(): return rc(0, 0, 600, 600, 0, '#FBEFDC') + ''.join(ln(f'M{x} {y}Q{x + 75} {y + 54} {x + 150} {y}', '#C9A58A', 4) + ''.join(p(poly((x + 18 + i * 42, y + 20 + (i == 1) * 8), (x + 46 + i * 42, y + 20 + (i == 1) * 8), (x + 32 + i * 42, y + 58 + (i == 1) * 8)), c) for i, c in enumerate(cs)) for x, y, cs in ((0, 20, ('#E0665A', '#4C93DB', '#F4C22E')), (150, 20, ('#63B365', '#A76BD6', '#E0665A')), (300, 20, ('#4C93DB', '#F4C22E', '#63B365')), (450, 20, ('#A76BD6', '#E0665A', '#4C93DB')))) + icon('balloon', 84, 190, 130) + icon('balloon', 524, 200, 130, colors={'#f44336': '#4C93DB', '#c62828': '#235C9C', '#ff847a': '#fff'})
def table_(front='', y=430): return rc(-10, y, 620, 200, 0, grad([(0, '#F7FAFC'), (1, '#DCE6EE')])) + ''.join(p(f'M{i * 62 - 10} {y}h62v16a31 22 0 0 1 -62 0Z', '#F48FB1' if i % 2 else '#F8C8D8') for i in range(11)) + front
def hat_(H, s=1): return grp(p(poly((0, -148), (-40, -52), (40, -52)), '#4C93DB') + ''.join(ln(q, '#FFD34A', 7) for q in ('M-27 -84L30 -76', 'M-15 -112L18 -106')) + el(0, -150, 11, 11, '#FFD34A'), f'translate({H[0]:.0f} {H[1]:.0f}) scale({s})')
def girl_up(x, y, s, mouth, eyes='open', rot=0, yaw=0, L=None, R=None, kinds=('open', 'open'), hangs=(None, None), bend_=(1, -1)):
    def draw():
        b = Body((0, 0), 0, 41); H = b.at(b.n + 58); a = lambda i, t: arm(b.at(104, (-35, 35)[i]), (100, 80)[i], (94, 86)[i], RED, flip=(-1, 1)[i])[0] if t is None else reach(b.at(104, (-35, 35)[i]), t, RED, bend_[i], kinds[i], 60, 58, hang=hangs[i])
        return b.neck() + b.shirt(RED) + head(*H, .98, rot, yaw, 'pony', mouth, eyes) + hat_((H[0] + rot * .6, H[1]), .8) + a(0, L) + a(1, R)
    return grp(person(GIRL['look'], draw), f'translate({x} {y}) scale({s})')
def party1(): return svg(party() + girl_up(300, 440, 1.25, 'laugh', 'happy', L=(-82, -170), R=(82, -170), hangs=(-110, -70), bend_=(-1, 1)) + table_(grp(cake(0, 0, False), 'translate(300 522) scale(1.5)')))
def party2():
    def girl_():
        b, H = side(0, 0, RED, 9, more=60)
        return b.neck() + b.shirt(RED) + sleeve_arm(b, (26, 30), RED, 1, 'open', hang=70) + profile(*H, 1, 5, 'pony', 'blow', 'down') + grp(hat_((0, 0), .8), f'translate({H[0] - 8:.0f} {H[1]:.0f}) rotate(-4)') + grp(air(0, 0, '#7FA9C0'), f'translate({H[0] + 60:.0f} {H[1] + 32:.0f})')
    return svg(party() + grp(person(GIRL['look'], girl_), 'translate(128 540) scale(1.5)') + table_(grp(cake(0, 0), 'translate(420 524) scale(1.5)')))
def party3(): return svg(party() + girl_up(300, 440, 1.25, 'laugh', 'open', L=(-72, -40), R=(72, -40), hangs=(-30, -150), bend_=(1, -1)) + table_(rc(210, 350, 180, 110, 8, grad([(0, '#F7B84A'), (1, '#E0862A')])) + rc(286, 350, 28, 110, 0, '#D9473A') + p(poly((200, 350), (400, 350), (388, 322), (212, 322)), '#7A4A1E') + inside('M120 120H480V352H120Z', bear(300, 404, .52)) + rc(200, 346, 200, 18, 6, '#F9CB78') + grp(rc(-70, -14, 150, 28, 8, '#F7B84A') + rc(-8, -14, 26, 28, 0, '#D9473A'), 'translate(470 458) rotate(-14)')))

# 7. muddy hands
def mud(x, y, a, b): return el(x, y, a, b, '#7A5230') + el(x - a * .1, y - b * .15, a * .72, b * .6, '#8F6540')
def muddy1(): return svg(park(430) + mud(360, 540, 200, 44) + on_floor(210, 540, BOY, 1.02, mouth='laugh', eyes='happy', L=(64, -34), R=(122, -36), hangs=(40, 30)) + p(spl([(360, 540), (372, 500), (420, 482), (470, 500), (486, 540)]), '#6B4526') + el(420, 500, 26, 10, '#8F6540') + icon('bucket', 534, 500, 90))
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
    w = WOOD(); bed = rc(30, 190, 26, 350, 10, w) + rc(50, 380, 500, 120, 10, w) + rc(56, 346, 490, 60, 16, '#EDF1F7') + p(spl([(66, 300), (120, 250), (190, 262), (196, 350), (80, 366)]), '#fff', 'stroke="#D3DCEB" stroke-width="3"') + rc(540, 330, 26, 210, 10, w)
    boy = person('brown', lambda: (lambda b: b.neck() + b.shirt(PJ) + head(*b.at(b.n + 58, 4), .95, 4, .6, 'short', 'smile'))(Body((166, 404), 4, 38)))
    cover = p(spl([(110, 380, 'c'), (230, 362), (320, 380), (440, 372), (548, 384, 'c'), (548, 480, 'c'), (104, 480, 'c')]), grad([(0, '#5C9C8C'), (1, '#33705F')]))
    mom = person('brown', lambda: (lambda b: b.neck() + b.shirt(PURPLE) + head(*b.at(b.n + 58, -4), .86, -4, -.6, 'long', 'open', 'down'))(Body((372, 396), -4, 40)))
    book = grp(p(poly((-70, -44), (0, -30), (70, -44), (70, 40), (0, 54), (-70, 40)), '#D9564B') + p(poly((-62, -44), (0, -32), (62, -44), (62, 32), (0, 44), (-62, 32)), '#FBF6E8') + ln('M0 -32V44', '#C9BFA6', 3) + grp(art(nouns.dog), 'translate(-59 -31) scale(.088)') + icon('sun', 32, -8, 36), 'translate(280 356) rotate(-4)')
    arms = person('brown', lambda: reach((340, 296), (342, 372), PURPLE, 1, 'fist', 50, 46) + reach((404, 296), (352, 392), PURPLE, 1, 'fist', 58, 54))
    return svg(room_() + bed + boy + cover + mom + book + arms)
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
def cat1(): return svg(big_tree() + sh(150, 80) + cat_(318, 300, .3) + fig(140, 550, **GIRL, s=.94, legs='step', yaw=.5, rot=-12, mouth='o', brow='up', L=(96, -352), kinds=('point', 'open'), hangs=(-40, None)))
def cat2(): return svg(big_tree() + sh(150, 80) + cat_(318, 300, .3) + fig(150, 550, **GIRL, s=.94, legs='walk', yaw=.6, mouth='smile', L=(38, -232), R=(66, -250), kinds=('none', 'fist'), held=grp(ladder_flat(), 'translate(-126 -270) rotate(-4)'), over=person(GIRL['look'], lambda: ''.join(grip(44, -234, 88, 1, 1)))))
def ladder_flat(): return ln('M0 0H330M0 44H330', '#A06C3B', 11) + ''.join(ln(f'M{x} 0V44', '#C98F55', 9) for x in range(24, 330, 40))
def cat3(): return svg(big_tree() + ladder_(296, 560, 332, 270) + sh(170, 90) + fig(172, 550, **GIRL, s=1, mouth='laugh', eyes='happy', L=(-36, -236), R=(38, -236), hangs=(20, 160), bend=(1, -1), over=cat_(4, -186, .32) + hand(-30, -232, 12, 'open') + hand(32, -232, 168, 'open', -1)))

# 10. the fall
def path_(): return GRASS(470) + p('M0 520Q300 504 600 520V580Q300 566 0 580Z', '#E4D3B0')
def bike1():
    import actions
    h = other['hair']; other['hair'] = 'short'; keep = actions.YELLOW; actions.YELLOW = BLUE
    try: return actions_look('brown', actions.ride)
    finally: other['hair'] = h; actions.YELLOW = keep
def bike2():
    b_ = grp(art(nouns.bicycle), 'translate(330 250) rotate(18) scale(.5)')
    return svg(path_() + b_ + shadow(200, 560, 150, 10) + on_floor(196, 540, BOY, 1.02, mouth='cry', eyes='cry', L=(-22, -58), R=(34, -50), hangs=(40, 130)) + el(236, 508, 11, 8, '#D9473A'))
def bike3():
    return svg(path_() + grp(art(nouns.bicycle), 'translate(-60 210) scale(.42)') + shadow(230, 560, 130, 10) + shadow(450, 560, 90, 9) + on_floor(236, 540, BOY, 1.0, mouth='smile', yaw=.5, L=(-40, -90)) + icon('adhesive-bandage', 284, 506, 50, colors=PLASTER) + kneel(440, 556, MOM, (-118, -58), (-100, -44)))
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
    q = ''.join(f'<text x="{x}" y="{y}" font-family="Arial, sans-serif" font-size="{z}" font-weight="700" fill="#F08A3C">?</text>' for x, y, z in ((206, 128, 84), (262, 176, 58)))
    return svg(nursery() + low_bed() + sh(140, 80) + q + fig(140, 552, **GIRL, s=.92, mouth='sad', brow='sad', L=(-76, -250), R=(76, -250), hangs=(-150, -30), rot=6))
def lost2():
    def draw():
        b = Body((118, 470), 62, 34); C = RED; P = TEAL
        return leg(b.at(0, 8), 84, 176, P, SHOE, 170, l1=62, l2=80, back=True) + b.neck() + leg(b.at(0, -4), 92, 178, P, SHOE, 170, l1=66, l2=84) + b.hips(P) + b.shirt(C) + head(*b.at(b.n + 50, 6), .92, 18, .7, 'pony', 'open', 'open', 0, 'up') + reach(b.at(100, 4), (262, 536), C, 1, l1=70, l2=66, hang=10)
    return svg(nursery() + low_bed() + shadow(150, 552, 130, 9) + shadow(430, 530, 90, 8) + bear(430, 528, .27) + person(GIRL['look'], draw) + ln('M330 470H376', '#F08A3C', 8) + p(poly((376, 458), (398, 470), (376, 482)), '#F08A3C'))
def lost3(): return svg(nursery() + low_bed() + sh(180, 90) + fig(190, 552, **GIRL, s=1.04, mouth='smile', eyes='happy', L=(-34, -226), R=(38, -226), hangs=(20, 160), bend=(1, -1), rot=6, over=bear(2, -172, .46) + hand(-26, -226, 12, 'fist') + hand(30, -226, 168, 'fist', -1)) + ''.join(icon('red-heart', x, y, z, a) for x, y, z, a in ((300, 150, 50, 10), (346, 92, 38, -8))))

TALES = ('icecream', 'fell', 'seed', 'tower', 'rain', 'party', 'muddy', 'night', 'cat', 'bike', 'lost')
GRID = {f't_{t}_{i}': globals()[f'{t}{i}'] for t in TALES for i in (1, 2, 3)}
# noto: soft-ice-cream ice-cream bucket seedling sunflower sun cloud balloon crescent-moon adhesive-bandage red-heart
