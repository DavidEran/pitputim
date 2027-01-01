"""More pairs of opposites. Where it helps, both are in the picture, and the other one is faded."""
import nouns
from people import *
from sentences import BOY, GIRL, house_art

def balloons(n):
    pts = [(300, 210), (420, 300), (190, 320), (310, 380), (110, 190), (492, 170), (210, 130), (390, 110), (500, 420), (100, 440), (420, 470), (220, 490)][:n] if n > 3 else [(220, 260), (390, 330)]
    C = ['#f44336', '#4C93DB', '#FFD34A', '#63B365', '#A76BD6', '#F7892B']
    return svg(SKY() + ''.join(icon('balloon', x, y, 170, colors={'#f44336': C[i % 6], '#c62828': '#00000040', '#ff847a': '#fff'}) for i, (x, y) in enumerate(pts)))
def many(): return balloons(12)
def few(): return balloons(2)

def dish(): return el(0, 8, 176, 176, '#B9C7D2') + el(0, 0, 176, 176, '#fff', 'stroke="#C9D3DB" stroke-width="3"') + el(0, 0, 150, 150, 'none', 'stroke="#3E7DB8" stroke-width="13"') + el(0, 0, 104, 104, '#F1F5F8', 'stroke="#DCE3EA" stroke-width="3"')
def whole(): return svg(shadow(300, 500, 150, 14) + grp(dish(), 'translate(300 300)'))
def broken():
    parts = ((poly((-200, -200), (-30, -200), (-14, -60), (-46, 10), (-200, 40)), -46, -26, -9), (poly((-30, -200), (200, -200), (200, -40), (30, -20), (-14, -60)), 34, -40, 8), (poly((200, -40), (200, 200), (40, 200), (20, 70), (30, -20)), 48, 30, 10), (poly((-200, 40), (-46, 10), (30, -20), (20, 70), (40, 200), (-200, 200)), -28, 46, -6))
    return svg(shadow(300, 516, 190, 14) + ''.join(grp(inside(d, dish()), f'translate({300 + x} {296 + y}) rotate({a})') for d, x, y, a in parts) + ''.join(p(poly((x, y), (x + 26, y - 8), (x + 16, y + 18)), '#fff', 'stroke="#B9C7D2" stroke-width="2.5"') for x, y in ((120, 500), (462, 520), (304, 540), (520, 430), (76, 420))))

def books(thick):
    """Two books that lie flat and differ only in how thick they are."""
    def one(y, h, off):
        # The cover from above, the pages on the long side, and the spine on the left.
        X, Y, W, dx, dy = 96, y, 352, 62, 74
        cover = poly((X, Y), (X + W, Y), (X + W + dx, Y - dy), (X + dx, Y - dy))
        o = shadow(X + W / 2 + 22, Y + h + 8, 220, 12) + p(poly((X + W, Y + 8), (X + W + dx, Y - dy + 8), (X + W + dx, Y - dy + h - 6), (X + W, Y + h - 8)), '#EADFC4') + rc(X + 10, Y + 6, W - 14, h - 12, 2, '#FBF6E8')
        o += ''.join(ln(f'M{X + 16} {Y + 14 + i * 9:.0f}H{X + W - 4}L{X + W + dx - 4} {Y + 14 + i * 9 - dy:.0f}', '#D2C4A0', 1.8, .8) for i in range(max(0, int((h - 22) / 9) + 1)) if h > 26)
        o += p(poly((X, Y + h - 9), (X + W, Y + h - 9), (X + W + dx, Y + h - 9 - dy), (X + W + dx, Y + h - dy), (X + W, Y + h), (X, Y + h)), '#235C9C') + rc(X - 6, Y, 20, h, 6, '#235C9C')
        o += p(cover, grad([(0, '#5FA4E6'), (1, '#3A7CC4')])) + p(poly((X, Y), (X + W, Y), (X + W + dx, Y - dy), (X + W + dx, Y - dy + 8), (X + W, Y + 8), (X, Y + 8)), '#235C9C') + grp(icon('star', 0, 0, 104), f'translate({X + W / 2 + dx / 2} {Y - dy / 2}) scale(1 .52) skewX(-34)')
        return faded(o, off)
    return svg(one(176, 176, not thick) + one(498, 22, thick))
def thick(): return books(True)
def thin(): return books(False)

def distance(close):
    x = 262 if close else 520
    return svg(GRASS(470) + shadow(170, 546, 80, 9) + shadow(x + (40 if close else 0), 548, 44, 8) + fig(166, 550, **BOY, s=.94, yaw=.5, legs='step', L=(84, -250), kinds=('point', 'open'), hangs=(24, None)) + grp(nouns.ball_art(), f'translate({x - 14 if close else x - 54} {442}) scale(.18)') + ('' if close else ln('M236 520H452', '#F08A3C', 7, .8).replace('stroke-linecap="round"', 'stroke-dasharray="2 22" stroke-linecap="round"')))
def near(): return distance(True)
def far(): return distance(False)

def day(): return svg(GRASS(470) + icon('sun', 478, 112, 150) + icon('cloud', 128, 120, 130) + grp(house_art(), 'translate(66 88) scale(.78)') + icon('bird', 70, 300, 60))
def night():
    h = tinted(house_art, {'#FBEBCB': '#6E78A3', '#BFE0F1': '#FFE08A', '#D9564B': '#5C3A5E', '#A0342C': '#3E2744', '#B23E36': '#4B3050', '#9A6B3C': '#4A3A4E'})
    return svg(NIGHT() + p('M0 470Q300 450 600 470V600H0Z', '#2C4A43') + icon('crescent-moon', 478, 110, 120) + ''.join(icon('star', x, y, z) for x, y, z in ((90, 90, 44), (190, 50, 30), (350, 70, 34), (60, 230, 30), (540, 250, 32))) + grp(h, 'translate(66 88) scale(.78)'))

def tree_scene(high):
    t = rc(268, 300, 64, 240, 14, grad([(0, '#9A6E45'), (1, '#68452A')], 0, 0, 1, 0)) + el(300, 210, 190, 150, grad([(0, '#77B255'), (1, '#4C8E3E')])) + ''.join(el(x, y, 46, 34, '#8CC463', 'opacity=".6"') for x, y in ((220, 160), (350, 140), (400, 230), (250, 260)))
    return svg(GRASS(500) + shadow(300, 540, 120, 10) + t + faded(icon('bird', 300, 66, 124), not high) + faded(icon('bird', 470, 494, 124), high))
def up(): return tree_scene(True)
def down(): return tree_scene(False)

def cage(in_):
    from sentences import box_
    o = FLOOR_('#F1F3EA', 440) + shadow(240, 536, 150, 11)
    inner = grp(p(poly((176, 356), (424, 356), (452, 300), (148, 300)), '#6B4A28') + p(poly((176, 356), (148, 300), (84, 340), (104, 392)), '#C2935B') + p(poly((424, 356), (452, 300), (516, 340), (496, 392)), '#C2935B'), 'translate(-66 0)')
    return svg(o + inner + (icon('cat', 234, 320, 230) if in_ else '') + grp(box_(), 'translate(-66 0)') + ('' if in_ else shadow(486, 552, 70, 8) + icon('cat', 486, 458, 200)))
def inside_(): return cage(True)
def outside(): return cage(False)

def noisy():
    w = ''.join(ln(f'M{300 + m * (176 + i * 44)} {236 - i * 26}Q{300 + m * (206 + i * 50)} 300 {300 + m * (176 + i * 44)} {364 + i * 26}', '#E0665A', 11, .9) for m in (-1, 1) for i in (0, 1, 2)[:2])
    return svg(shadow(300, 500, 130, 12) + w + icon('drum', 300, 312, 310), '#FDF0E4')
def quiet():
    finger = el(116, 126, 13, 12.5, SK) + ''.join(ln(f'M{106 + i * 7} 131q3 6 7 1', SO, 1.4, .55) for i in range(3)) + p(limb([(112, 122, 6.4), (112, 102, 5.6), (112, 79, 4.8)]), SK) + ln('M106.500 118V80Q112 72 117.500 80V118', SO, 1.3, .5)
    return face(TEAL, '#E3EAF1', 'long', 'fair', 'o', 'open', R=(126, 138), kinds=('fist', 'fist'), hangs=(None, -130), bend=(1, 1), extra=finger, brow='up')
def socks(same):
    a = lambda: art(nouns.sock)
    return svg(grp(a(), 'translate(-40 66) scale(.78)') + grp(a() if same else tinted(a, SOCK2), 'translate(196 66) scale(.78)') + (ln('M262 540H338M262 566H338', '#3A7D44', 12) if same else ln('M262 540H338M262 566H338', '#B93C2B', 12) + ln('M324 522L276 584', '#B93C2B', 10)))
SOCK2 = {'#D0483E': '#3E9C5A', '#3E6A9C': '#8E55C8', '#2C4F78': '#5B3391'}
def same(): return socks(True)
def different(): return socks(False)
# noto: balloon sun cloud bird star crescent-moon cat drum
