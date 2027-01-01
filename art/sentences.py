"""Short sentences. Each set is a grid: the same people, things and places come back in every combination, so a
sentence can be told from its neighbours only by listening to all of it. The boy and the girl are those of the stories."""
import nouns
from people import *
from adjectives import teddy

BOY = dict(look='brown', hair='short', C=BLUE, P=NAVY)
GIRL = dict(look='dark-hair', hair='pony', C=RED, P=TEAL)
MOM = dict(look='brown', hair='long', C=PURPLE, P=NAVY, grown=True)
WHO = {'boy': BOY, 'girl': GIRL}

# ---------- who eats what ----------
FOOD = {'apple': ('red-apple', 58, 30, 8, 0), 'banana': ('banana', 88, 34, 12, 34), 'icecream': ('soft-ice-cream', 112, 42, 26, 14), 'sandwich': ('sandwich', 74, 36, 10, 0)}
def bite(w, food, y0=390, mouth='open'):
    """Somebody behind a table with food at the mouth: what is behind the table, and what is in front."""
    n, z, dx, dy, a = FOOD[food]; b = Body((300, y0), 0, 41); C = w['C']; H = b.at(b.n + 58); m = (H[0], H[1] + 36)
    c = (m[0] + dx, m[1] + dy); g = {'apple': (18, 14), 'banana': (18, 26), 'icecream': (6, 34), 'sandwich': (22, 14)}[food]; h = (c[0] + g[0], c[1] + g[1])
    who = lambda f: person(w['look'], f)
    fingers = ''.join(p(limb([(h[0] + 8, h[1] - 9 + i * 7, 4.6), (h[0] - 8, h[1] - 10 + i * 7, 4.4)]), SK) + ln(f'M{h[0] + 4} {h[1] - 5.6 + i * 7}H{h[0] - 9}', SO, 1.2, .5) for i in range(3))
    return who(lambda: b.neck() + b.shirt(C) + head(*H, .95, 0, 0, w['hair'], mouth)), who(lambda: reach(b.at(104, -36), (214, 400), C, 1, l1=62, l2=60) + reach(b.at(104, 36), (h[0] + 10, h[1] + 10), C, 1, 'fist', 58, 58, hang=-130)) + icon(n, *c, z, a) + who(lambda: fingers)
def eats(who, food):
    back, front = bite(WHO[who], food); pl = el(300, 398, 74, 15, '#fff', 'stroke="#C9D3DB" stroke-width="2.5"') + el(300, 397, 50, 9, '#EAF0F4')
    return svg(desk(back, pl + front))

# ---------- who holds what ----------
def holds(who, thing_):
    w = WHO[who]; x, y = 300, 552; o = FLOOR_('#EAF2EC') + shadow(x, 546, 110, 10)
    if thing_ == 'balloon': return svg(o + ln('M374 262Q394 216 410 164', '#5FA8DC', 4) + icon('balloon', 394, 112, 190) + fig(x, y, **w, s=1.04, R=(70, -284), kinds=('open', 'fist'), hangs=(None, -80)))
    if thing_ == 'flower': return svg(o + fig(x, y, **w, s=1.04, R=(60, -262), kinds=('open', 'fist'), hangs=(None, -60), held=icon('tulip', 72, -318, 128, 8)))
    if thing_ == 'ball': return svg(o + fig(x, y, **w, s=1.04, L=(-62, -232), R=(62, -232), hangs=(30, 150), bend=(1, -1), held=grp(nouns.ball_art(), 'translate(-76 -324) scale(.253)')))
    return svg(o + fig(x, y, **w, s=1.04, L=(-58, -216), R=(58, -216), kinds=('fist', 'fist'), hangs=(20, 160), bend=(1, -1), held=icon('wrapped-gift', 0, -250, 130)))

# ---------- where is the bear ----------
def chair_(): return grp(art(nouns.chair), 'translate(64 92) scale(.86)')
def box_(front=True):
    f = rc(176, 356, 248, 176, 8, grad([(0, '#D9A566'), (1, '#B98850')])) + rc(176, 356, 248, 26, 8, '#E8C795') + ln('M176 442H424', '#8A5F33', 3, .4)
    return f
def bear(x, y, s=.46): return teddy(x, y, s)
def where(place, thing_):
    o = FLOOR_('#F1F3EA', 440)
    if thing_ == 'chair':
        X = 320 if place == 'next' else 300; c = grp(art(nouns.chair), f'translate({X - 268} 62) scale(.9)')
        if place == 'on': return svg(o + c + bear(304, 352, .46))
        if place == 'under': return svg(o + c + bear(312, 540, .34))
        if place == 'next': return svg(o + grp(art(nouns.chair), 'translate(-52 62) scale(.9)') + bear(462, 556, .5))
        return svg(o + shadow(300, 500, 100, 9) + bear(304, 420, .74) + c)
    if place == 'on': return svg(o + shadow(300, 536, 150, 11) + box_() + bear(300, 366, .62))
    if place == 'next': return svg(o + shadow(220, 536, 150, 11) + grp(box_(), 'translate(-96 0)') + bear(466, 552, .6))
    if place == 'behind': return svg(o + bear(300, 470, .86) + shadow(300, 536, 150, 11) + box_())
    inner = p(poly((176, 356), (424, 356), (452, 300), (148, 300)), '#6B4A28') + p(poly((176, 356), (148, 300), (84, 340), (104, 392)), '#C2935B') + p(poly((424, 356), (452, 300), (516, 340), (496, 392)), '#C2935B')
    return svg(o + shadow(300, 536, 150, 11) + inner + bear(300, 486, .62) + box_())

# ---------- which color ----------
TINTS = {'red': ('#E4574A', '#AE2D25'), 'blue': ('#4C93DB', '#235C9C'), 'yellow': ('#FFD34A', '#D99F12')}
def colored(thing_, color):
    c, d = TINTS[color]
    if thing_ == 'balloon': return svg(SKY() + icon('balloon', 300, 296, 450, colors={'#f44336': c, '#c62828': d, '#ff847a': '#fff'}))
    if thing_ == 'car': return svg(tinted(lambda: art(nouns.car), {'#E4574A': c, '#AE2D25': d, '#5E120D': d, '#F5A29A': '#ffffff', '#7E1D17': d, '#3A0C09': '#2b2b2d'}), '#F2F4F2')
    return svg(tinted(lambda: art(nouns.hat), {'#E0564A': c, '#B0332B': d, '#C93F35': c, '#8E2620': d, '#6E1812': d, '#F0A098': '#ffffff'}))

# ---------- how big ----------
SIZES = {'ball': (lambda: shadow(304, 512, 150, 14) + nouns.ball_art(), None), 'house': (lambda: art(nouns.house), None), 'dog': (lambda: art(nouns.dog), None)}
def sized(thing_, big):
    draw = SIZES[thing_][0]; y = {'ball': 32, 'house': -14, 'dog': 40}[thing_]
    a = grp(draw(), f'translate(-26 {y}) scale(.84)'); b = grp(draw(), 'translate(404 392) scale(.3)')
    if thing_ == 'house': a, b = grp(house_art(), 'translate(-20 40) scale(.8)'), grp(house_art(), 'translate(424 372) scale(.28)')
    return svg((GRASS(500) if thing_ == 'house' else '') + faded(a, not big) + faded(b, big))
def house_art():
    return rc(150, 300, 300, 236, 0, '#FBEBCB') + p(poly((300, 90), (492, 306), (108, 306)), grad([(0, '#D9564B'), (1, '#A0342C')])) + rc(386, 130, 46, 90, 0, '#B23E36') + rc(258, 400, 84, 136, 4, '#9A6B3C') + el(326, 470, 6, 6, '#F0D28A') + ''.join(rc(x, 346, 66, 66, 4, '#BFE0F1', 'stroke="#fff" stroke-width="8"') for x in (172, 362))

GRID = {}
for w_ in WHO:
    for f_ in FOOD: GRID[f's_{w_}_eats_{f_}'] = lambda w_=w_, f_=f_: eats(w_, f_)
    for t_ in ('balloon', 'flower', 'ball', 'gift'): GRID[f's_{w_}_holds_{t_}'] = lambda w_=w_, t_=t_: holds(w_, t_)
for t_, places in (('chair', ('on', 'under', 'next', 'behind')), ('box', ('on', 'in', 'next', 'behind'))):
    for p_ in places: GRID[f's_bear_{p_}_{t_}'] = lambda p_=p_, t_=t_: where(p_, t_)
for t_ in ('car', 'balloon', 'hat'):
    for c_ in TINTS: GRID[f's_{c_}_{t_}'] = lambda t_=t_, c_=c_: colored(t_, c_)
for t_ in SIZES:
    for b_ in (1, 0): GRID[f's_{"big" if b_ else "small"}_{t_}'] = lambda t_=t_, b_=b_: sized(t_, b_)
# noto: red-apple banana soft-ice-cream sandwich tulip balloon wrapped-gift
