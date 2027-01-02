"""More pairs of opposites. Where it helps, both are in the picture, and the other one is faded."""
import nouns
from people import *
from sentences import BOY
from nouns import house_art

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
        o += p(cover, grad([(0, '#5FA4E6'), (1, '#3A7CC4')])) + p(poly((X, Y), (X + W, Y), (X + W + dx, Y - dy), (X + W + dx, Y - dy + 8), (X + W, Y + 8), (X, Y + 8)), '#235C9C') + grp(icon('star', 0, 0, 120), f'matrix(1 0 {-dx / dy * .5:.2f} .5 {X + W / 2 + dx / 2} {Y - dy / 2})')
        return faded(o, off)
    return svg(one(176, 176, not thick) + one(498, 22, thick))
def thick(): return books(True)
def thin(): return books(False)

def distance(close):
    """The same ball next to the feet and at the other end of the field, and an arrow that is as long as the way."""
    ball = lambda x: shadow(x, 546, 46, 8) + grp(nouns.ball_art(), f'translate({x - 54} 438) scale(.18)')
    way = lambda x: ln(f'M214 572H{x}M228 560L214 572L228 584M{x - 14} 560L{x} 572L{x - 14} 584', '#F08A3C', 8)
    return svg(GRASS(450) + shadow(130, 546, 84, 9) + fig(128, 550, **BOY, s=.98, yaw=.5, legs='step', rot=6) + faded(ball(240), not close) + faded(ball(534), close) + (way(262) if close else way(556)).replace('M214', 'M186').replace('L214', 'L186').replace('M228', 'M200').replace('L228', 'L200'))
def near(): return distance(True)
def far(): return distance(False)

def day(): return svg(GRASS(486) + icon('sun', 486, 104, 150) + icon('cloud', 110, 110, 140) + grp(house_art(), 'translate(70 116) scale(.78)') + icon('bird', 62, 300, 64))
def night():
    dark = {'#FFF4DC': '#7A84B0', '#EED9B2': '#5C6694', '#D3614A': '#6B4468', '#A9402E': '#4B3050', '#7E2C1E': '#2E1C36', '#A95B43': '#4B3050', '#8A4534': '#3A2440', '#9CC9E2': '#FFE08A', '#D4EAF3': '#FFF1B8', '#8A5A34': '#4A3A4E', '#9F6D43': '#5E4C66', '#D9C49A': '#8890B4', '#A98F62': '#2F3858'}
    return svg(NIGHT() + p('M0 486Q300 466 600 486V600H0Z', '#2C4A43') + icon('crescent-moon', 486, 104, 124) + ''.join(icon('star', x, y, z) for x, y, z in ((84, 90, 44), (190, 44, 30), (352, 52, 34), (50, 250, 30), (552, 252, 32))) + grp(tinted(house_art, dark), 'translate(70 116) scale(.78)'))

def tree_scene(high):
    """The bird sits on top of the tree, or stands under it."""
    trunk = p(spl([(262, 548, 'c'), (276, 470), (272, 330), (328, 330), (324, 470), (340, 548, 'c'), (300, 540)]), grad([(0, '#9A6E45'), (1, '#68452A')], 0, 0, 1, 0))
    t = trunk + crown([(196, 318, 74), (404, 318, 74), (300, 340, 80), (160, 250, 66), (440, 250, 66), (232, 200, 74), (368, 200, 74), (300, 252, 96), (300, 172, 66)], 3, 60)
    return svg(GRASS(500) + shadow(300, 548, 130, 10) + t + faded(icon('bird', 300, 62, 130), not high) + faded(icon('bird', 498, 490, 130), high))
def up(): return tree_scene(True)
def down(): return tree_scene(False)

def cage(in_):
    """Our cat, in the box and next to it."""
    from sentences import box_
    inner = grp(p(poly((176, 356), (424, 356), (452, 300), (148, 300)), '#6B4A28') + p(poly((176, 356), (148, 300), (84, 340), (104, 392)), '#C2935B') + p(poly((424, 356), (452, 300), (516, 340), (496, 392)), '#C2935B'), 'translate(-100 0)')
    sits = lambda x, y, s: grp(art(nouns.cat), f'translate({x} {y}) scale({s})')
    o = shadow(210, 536, 170, 11) + inner + (inside('M0 0H298V362H0Z', sits(50, 120, .56)) if in_ else '') + grp(box_(), 'translate(-100 0)') + ('' if in_ else shadow(476, 552, 90, 9) + sits(312, 240, .55))
    return svg(FLOOR_('#F1F3EA', 450) + grp(o, 'translate(30 70) scale(.9)'))
def inside_(): return cage(True)
def outside(): return cage(False)

def noisy():
    w = ''.join(ln(f'M{300 + m * (176 + i * 44)} {236 - i * 26}Q{300 + m * (206 + i * 50)} 300 {300 + m * (176 + i * 44)} {364 + i * 26}', '#E0665A', 11, .9) for m in (-1, 1) for i in (0, 1, 2)[:2])
    return svg(shadow(300, 500, 130, 12) + w + icon('drum', 300, 312, 310), '#FDF0E4')
def quiet():
    """A finger on the lips."""
    b = Body((112, 232), 0, 40); H = b.at(b.n + 60); C = TEAL; x, y = H[0], H[1] + 46
    o = b.neck() + b.shirt(C) + arm(b.at(104, -34), 100, 94, C)[0] + head(*H, 1, 0, 0, 'long', 'smile', 'open', brow='up') + bare_arm(b.at(103, 34), (x + 18, y + 46), C, -1, 54, 56, over=True)
    finger = lambda c, w: p(limb([(x + 5, y + 22, 6 + w), (x + 1, y + 2, 5.6 + w), (x, y - 19, 4.9 + w)]), c)
    return svg(look('fair', closeup(o + finger(SD, 1.5) + fist(x + 9, y + 31, 8, 1, .86) + finger(SK, 0) + ln(f'M{x - 2.4} {y - 15}Q{x} {y - 20} {x + 2.4} {y - 15}', SO, 1.1, .5), '#E3EAF1')))
def tiles(a, b):
    """Two cards on a table, as in the memory game."""
    one = lambda name, x, r: grp(rc(-122, -150, 244, 300, 26, '#3b2f25', 'opacity=".14" transform="translate(6 10)"') + rc(-122, -150, 244, 300, 26, '#fff', 'stroke="#D8DEE4" stroke-width="5"') + icon(name, 0, 0, 190), f'translate({x} 300) rotate({r})')
    return svg(rc(0, 0, 600, 600, 0, '#CFE3DF') + one(a, 160, -3) + one(b, 440, 3))
def same(): return tiles('red-apple', 'red-apple')
def different(): return tiles('red-apple', 'banana')
# noto: balloon sun cloud bird star crescent-moon drum red-apple banana
