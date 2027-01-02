"""Short sentences. Each set is a grid: the same people, things and places come back in every combination, so a
sentence can be told from its neighbours only by listening to all of it. The boy and the girl are those of the stories."""
import nouns
from people import *
from adjectives import teddy
from doing import WOOD_, bare_arm, grip, profile, side, sleeve_arm, view

BOY = dict(look='brown', hair='short', C=BLUE, P=NAVY)
GIRL = dict(look='dark-hair', hair='pony', C=RED, P=TEAL)
MOM = dict(look='brown', hair='long', C=PURPLE, P=NAVY, grown=True)
WHO = {'boy': BOY, 'girl': GIRL}

# ---------- who eats what ----------
# The picture, its size and how it is turned; where its middle is, measured from the mouth; and where the hand holds it.
FOOD = {'apple': ('red-apple', 70, 0, (31, 0), (30, 27), 84), 'banana': ('banana', 118, -58, (48, 10), (62, 20), 26), 'icecream': ('soft-ice-cream', 142, -24, (48, 24), (64, 58), -24), 'sandwich': ('sandwich', 100, 4, (43, 1), (40, 33), 84)}
def eats(who, food):
    """At a table, from the side, so that one sees the bite."""
    w = WHO[who]; n, z, turn, at, hold, a = FOOD[food]; C = w['C']; T = 272
    def draw(part):
        b, H = side(104, 336, C, 7, more=0); m = (H[0] + 47, H[1] + 34); c, h = (m[0] + at[0], m[1] + at[1]), (m[0] + hold[0], m[1] + hold[1]); back, front = grip(*h, a, 1 if a > 60 else -1, .95)
        if part == 0: return leg((112, 332), -2, 92, w['P'], '#C4483E', 0, l1=96, l2=90)
        # The far arm is behind the body, and only its front is seen.
        if part == 1: return bare_arm(b.at(b.n - 19, 8), (246, T - 2), C, 1, 60, 62, far=True) + grp(hand(0, 0, 0, 'rest', 1).replace(SK, SD), f'translate(248 {T - 3}) rotate(4) scale(1.05)')
        return b.neck() + b.shirt(C) + profile(*H, 1, 4, w['hair'], 'open', 'open') + bare_arm(b.at(b.n - 19, -3), (h[0] - 9, h[1] + 12) if a <= 60 else (h[0] - 3, h[1] + 14), C, 1, 60, 60) + back + icon(n, *c, z, turn) + front
    chair = rc(38, 196, 13, 220, 5, WOOD_()) + rc(38, 342, 120, 15, 5, WOOD_()) + rc(140, 350, 12, 70, 4, '#A06C3B')
    table = p(poly((186, T), (360, T), (360, T + 26), (168, T + 26)), grad([(0, '#EBC592'), (1, '#DDB078')])) + rc(168, T + 26, 192, 13, 2, '#B98352') + rc(182, T + 39, 15, 90, 0, '#A9743F')
    plate = el(300, T + 11, 46, 8, '#fff', 'stroke="#C9D3DB" stroke-width="2"') + el(300, T + 10, 30, 4.6, '#EAF0F4')
    return svg(view(chair + person(w['look'], lambda: draw(0)) + table + plate + person(w['look'], lambda: draw(1)) + person(w['look'], lambda: draw(2)), '#F4EFE4', 1.78, 22, 66))

# ---------- who holds what ----------
def holds(who, thing_):
    """From the knees up, so that what is in the hands is large."""
    w = WHO[who]; bg = rc(0, 0, 600, 600, 0, '#EAF2EC'); one = lambda x, **k: fig(x, 742, **w, s=1.5, **k)
    # Both hands below it, at (u, v) and mirrored, with the fingers along its edge.
    both = lambda it, u, v, a: dict(L=(-u, v), R=(u, v), kinds=('none', 'none'), bend=(1, -1), over=it + ''.join(grp(hand(0, 0, 0, 'rest', -m), f'translate({m * u} {v}) rotate({90 + m * (90 - a)}) scale(1.15)') for m in (-1, 1)))
    if thing_ == 'balloon': 
        back, front = grip(86, -276, 12, -1); string = ln('M86 -262Q84 -250 92 -242', '#5FA8DC', 3.4) + ln('M130 -344Q112 -318 86 -270', '#5FA8DC', 3.4)
        return svg(bg + icon('balloon', 404, 136, 262, 8, colors={'#64b5f6': 'none'}) + one(216, R=(78, -268), kinds=('rest', 'none'), over=back + string + front))
    if thing_ == 'flower': 
        back, front = grip(98, -246, 8, -1); return svg(bg + one(230, R=(90, -237), kinds=('rest', 'none'), over=back + grp(art(nouns.flower), 'translate(98 -246) rotate(8) scale(.3) translate(-301 -518)') + front))
    if thing_ == 'ball': return svg(bg + one(300, **both(grp(nouns.ball_art(), 'translate(-87 -343) scale(.29)'), 56, -222, 50)))
    return svg(bg + one(300, **both(icon('wrapped-gift', 0, -250, 156), 60, -203, 24)))

# ---------- where is the bear ----------
def chair_(x, y):
    """A chair from the front, so that on, under, next to and behind look different. It stands on (x, y)."""
    W, D, L = '#C98F55', '#9A6636', '#E2B882'; o = shadow(x, y + 2, 130, 10)
    o += ''.join(rc(x + m * 74 - 8, y - 176, 16, 164, 4, D) for m in (-1, 1)) + ''.join(rc(x + m * 82 - 10, y - 430, 20, 262, 8, W) for m in (-1, 1)) + ''.join(rc(x - 80, y - 412 + i * 66, 160, 32, 7, L) + rc(x - 80, y - 388 + i * 66, 160, 8, 3, D, 'opacity=".35"') for i in range(3))
    return o, p(poly((x - 92, y - 206), (x + 92, y - 206), (x + 112, y - 168), (x - 112, y - 168)), L) + rc(x - 112, y - 168, 224, 20, 5, W) + ''.join(rc(x + m * 97 - 11, y - 152, 22, 152, 5, W) for m in (-1, 1))
def box_(front=True):
    f = rc(176, 356, 248, 176, 8, grad([(0, '#D9A566'), (1, '#B98850')])) + rc(176, 356, 248, 26, 8, '#E8C795') + ln('M176 442H424', '#8A5F33', 3, .4)
    return f
def bear(x, y, s=.46): return teddy(x, y, s)
def where(place, thing_):
    o = FLOOR_('#F1F3EA', 440)
    if thing_ == 'chair':
        x = 218 if place == 'next' else 300; k = .72 if place == 'behind' else .84; back, front = (grp(part, f'translate({x * (1 - k):.1f} {548 * (1 - k):.1f}) scale({k})') for part in chair_(x, 548))
        if place == 'on': return svg(o + back + front + bear(300, 392, .52))
        if place == 'under': return svg(o + back + bear(300, 546, .31) + front)
        if place == 'next': return svg(o + back + front + bear(440, 554, .52))
        return svg(o + bear(300, 456, .96) + back + front)
    if place == 'on': return svg(o + shadow(300, 536, 150, 11) + box_() + bear(300, 366, .62))
    if place == 'next': return svg(o + shadow(220, 536, 150, 11) + grp(box_(), 'translate(-96 0)') + bear(466, 552, .6))
    if place == 'behind': return svg(o + bear(300, 470, .74) + shadow(300, 536, 150, 11) + box_())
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
    if thing_ == 'house': a, b = grp(nouns.house_art(), 'translate(-26 92) scale(.84)'), grp(nouns.house_art(), 'translate(432 398) scale(.28)')
    return svg((GRASS(500) if thing_ == 'house' else '') + faded(a, not big) + faded(b, big))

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
# noto: red-apple banana soft-ice-cream sandwich balloon wrapped-gift
