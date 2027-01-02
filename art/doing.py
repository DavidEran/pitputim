"""What people do, drawn so that the hands hold what they hold and the mouth does what it does. Many are seen from the side: what goes into a mouth or comes out of it can't be seen from the front."""
from adjectives import teddy
from people import *
from actions import grass, lines
import nouns

WHITE_ = ('#FFFFFF', '#E1E8EE', '#B4BECA')

def view(body, bg, s, x0=0, y0=0): return rc(0, 0, 600, 600, 0, bg) + grp(body, f'scale({s}) translate({-x0} {-y0})')

def side(x, y, C, lean=0, w=33, more=90):
    """A body from the side whose shirt goes on for `more` below (x, y), where the hips would be."""
    t = math.radians(lean); b = Body((x - more * math.sin(t), y + more * math.cos(t)), lean, w, 122 + more); return b, b.at(b.n + 58, 6)

def sleeve_arm(b, to, C, bend=1, kind='fist', far=False, l1=58, l2=54, hang=None, dx=0, flip=1): return reach(b.at(b.n - 19, (8 if far else -3) + dx), to, C, bend, kind, l1, l2, back=far, hang=hang, flip=flip)

def person_(name, draw):
    """Like person(), and with the other looks in the second form of a verb."""
    return person(NEXT_LOOK[name] if other['hair'] else name, draw)

def steam(x, y, s=1, c='#B9C6CF'): return grp(''.join(ln(f'M{i * 16} 0q-9 -12 0 -24t0 -24', c, 4.5, .8) for i in (-1, 0, 1)), f'translate({x} {y}) scale({s})')

def air(x, y, c='#6FAFD6'):
    """What comes out of a mouth that blows: streaks that start at the lips and spread."""
    return ln(f'M{x + 7} {y - 7}C{x + 24} {y - 10} {x + 38} {y - 15} {x + 50} {y - 24}', c, 4.6) + ln(f'M{x + 9} {y}C{x + 26} {y - 2} {x + 40} {y + 2} {x + 58} {y - 3}', c, 4.6) + ln(f'M{x + 7} {y + 7}C{x + 24} {y + 10} {x + 36} {y + 13} {x + 47} {y + 20}', c, 4.6) + ln(f'M{x + 28} {y - 5.500}C{x + 38} {y - 7} {x + 44} {y - 9} {x + 52} {y - 13}', c, 3, .55) + ln(f'M{x + 28} {y + 5}C{x + 38} {y + 6} {x + 44} {y + 7} {x + 53} {y + 9}', c, 3, .55)

def cake(x, y, blown=True):
    """A birthday cake that stands on (x, y). `blown`: the flames bend away from somebody on the left."""
    o = el(x, y + 3, 72, 9, '#fff', 'stroke="#C9D3DB" stroke-width="2"') + rc(x - 56, y - 58, 112, 60, 10, grad([(0, '#F7D9A8'), (1, '#E9B97A')])) + rc(x - 56, y - 30, 112, 7, 0, '#fff', 'opacity=".9"')
    top = spl([(x - 58, y - 62, 'c'), (x + 58, y - 62, 'c'), (x + 58, y - 42), (x + 47, y - 34), (x + 37, y - 44), (x + 25, y - 36), (x + 13, y - 45), (x, y - 35), (x - 14, y - 45), (x - 26, y - 35), (x - 38, y - 44), (x - 48, y - 34), (x - 58, y - 42)])
    o += p(top, grad([(0, '#F7A8C4'), (1, '#EE86AC')])) + el(x, y - 62, 58, 9, '#FBC4D7')
    for i, (c, d) in enumerate((('#5FA8DC', '#fff'), ('#F4C95D', '#fff'), ('#8E55C8', '#fff'))):
        u = x - 30 + i * 30; o += rc(u - 4, y - 98, 8, 36, 2, c) + ''.join(ln(f'M{u - 4} {y - 90 + k * 10}l8 -5', d, 2.4) for k in range(3)) + ln(f'M{u} {y - 98}q1 -4 4 -5', '#3A4048', 2)
        if not blown: o += p(f'M{u} {y - 124}C{u + 9} {y - 113} {u + 7} {y - 100} {u} {y - 99}C{u - 7} {y - 100} {u - 9} {y - 113} {u} {y - 124}Z', '#F7941D') + p(f'M{u} {y - 116}C{u + 5} {y - 109} {u + 4} {y - 101} {u} {y - 100.500}C{u - 4} {y - 101} {u - 5} {y - 109} {u} {y - 116}Z', '#FFE27A'); continue
        o += p(f'M{u + 2} {y - 101}C{u + 4} {y - 112} {u + 16} {y - 118} {u + 30} {y - 117}C{u + 24} {y - 110} {u + 20} {y - 100} {u + 10} {y - 99}Q{u + 4} {y - 98} {u + 2} {y - 101}Z', '#F7941D') + p(f'M{u + 5} {y - 102}C{u + 8} {y - 109} {u + 14} {y - 112} {u + 22} {y - 112}C{u + 18} {y - 107} {u + 15} {y - 101} {u + 9} {y - 100.500}Z', '#FFE27A')
    return o

def eat():
    C = TEAL; b, H = side(104, 336, C, 7, more=0); m = (H[0] + 47, H[1] + 34); T = 268
    chair = rc(38, 196, 13, 220, 5, WOOD_()) + rc(38, 342, 120, 15, 5, WOOD_()) + rc(140, 350, 12, 70, 4, '#A06C3B')
    lap = leg((112, 332), -2, 92, NAVY, '#C4483E', 0, l1=96, l2=90)
    table = p(poly((186, T), (360, T), (360, T + 26), (168, T + 26)), grad([(0, '#EBC592'), (1, '#DDB078')])) + rc(168, T + 26, 192, 13, 2, '#B98352') + rc(182, T + 39, 15, 90, 0, '#A9743F')
    bx, by = 272, T - 30
    bowl = el(bx, T + 14, 40, 6, '#3b2f25', 'opacity=".18"') + p(f'M{bx - 46} {by}Q{bx - 42} {by + 40} {bx - 18} {by + 43}H{bx + 18}Q{bx + 42} {by + 40} {bx + 46} {by}Z', grad([(0, '#5F97D0'), (1, '#33659C')])) + ln(f'M{bx - 42} {by + 16}Q{bx} {by + 26} {bx + 42} {by + 16}', '#fff', 4, .75) + el(bx, by, 46, 10, '#85B5E3') + el(bx, by + 1, 40, 7.5, '#F0A445') + ''.join(el(bx + u, by + v, 4, 2.2, c) for u, v, c in ((-24, 1, '#D9562F'), (-8, -2, '#6FA84F'), (6, 3, '#D9562F'), (22, 0, '#6FA84F'), (-14, 4, '#FBE3B0'), (14, -2, '#FBE3B0')))
    hand_at = (m[0] + 50, m[1] + 20); back, front = grip(*hand_at, -64, -1, .92)
    spoon = ln(f'M{m[0] + 9} {m[1] + 1}L{hand_at[0] + 16} {hand_at[1] + 7}', '#8F979D', 5) + el(m[0] + 1, m[1] - 2, 12, 6, '#C6CCD2', f'transform="rotate(16 {m[0] + 1} {m[1] - 2})" stroke="#8F979D" stroke-width="1.5"') + el(m[0], m[1] - 4, 9, 4.2, '#F0A445')
    far = sleeve_arm(b, (bx - 47, by + 18), C, 1, 'open', True, hang=-30, l1=56, l2=62)
    near = bare_arm(b.at(b.n - 19, -3), (hand_at[0] - 8, hand_at[1] + 9), C, 1, 60, 58)
    body = chair + lap + b.neck() + b.shirt(C) + profile(*H, 1, 4, 'short', 'open', 'open') + table + far + bowl + steam(bx, by - 16) + near + back + spoon + front
    return svg(look('deep', view(body, '#F4EFE4', 1.78, 22, 66)))

def drink():
    C = BLUE; b, H = side(112, 332, C, 2); m = (H[0] + 55, H[1] + 31); gx, gt, gb = 222, 196, 274
    at = lambda y: 27 - (y - gt) / (gb - gt) * 7
    g = lambda y1, y2, q: poly((gx - at(y1) + q, y1), (gx + at(y1) - q, y1), (gx + at(y2) - q, y2), (gx - at(y2) + q, y2))
    st = [(m[0] - 2, m[1]), (m[0] + 20, m[1] - 5), (gx - 2, m[1] + 1), (gx + 2, gb - 10)]; d = f'M{st[0][0]} {st[0][1]}L{st[1][0]} {st[1][1]}Q{st[2][0] - 4} {st[1][1] - 2} {st[2][0]} {st[2][1] + 10}L{st[3][0]} {st[3][1]}'
    straw = ln(d, '#fff', 8.5) + f'<path d="{d}" fill="none" stroke="#D0483E" stroke-width="8.5" stroke-dasharray="7 6"/>'
    sl = (gx + 25, gt - 1); slice_ = el(*sl, 17, 17, '#F08A10') + el(*sl, 14, 14, '#FFE3A8') + ''.join(p(poly(sl, *[(sl[0] + 12.5 * math.cos(a + d_), sl[1] + 12.5 * math.sin(a + d_)) for d_ in (-.32, .32)]), '#FFB030') for a in [i * .785 for i in range(8)])
    glass = p(g(gt, gb, 0), '#E3F2F8', 'fill-opacity=".8"') + straw + p(g(gt + 17, gb - 4, 2.5), grad([(0, '#FFB92E'), (1, '#F28C12')]), 'opacity=".93"') + el(gx, gt + 17, at(gt + 17) - 2.5, 5, '#FFD27A') + ln(f'M{st[2][0] + .5} {gt + 4}L{st[2][0] + 1.2} {gt + 17}', '#D0483E', 8.5, .9) + ln(g(gt, gb, 0), '#7FB0C5', 3) + el(gx, gt, 27, 5.5, 'none', 'stroke="#7FB0C5" stroke-width="3"') + ln(f'M{gx - 17} {gt + 10}L{gx - 13} {gb - 12}', '#fff', 4, .75) + slice_
    back, front = grip(gx - 2, 252, -4, -1, 1.12); near = bare_arm(b.at(b.n - 19, -3), (203, 256), C, 1, 60, 60)
    return svg(look('brown', view(b.neck() + b.shirt(C) + profile(*H, 1, 0, 'short', 'sip', 'down') + near + back + glass + front, '#EAF2EC', 1.95, 22, 64)))

def sing():
    C = RED; b, H = side(104, 330, C, -3); m = (H[0] + 44, H[1] + 37); a = math.radians(38); q = lambda t, n=0: (m[0] + 32 + t * math.cos(a) - n * math.sin(a), m[1] + 2 + t * math.sin(a) + n * math.cos(a))
    hd = p(poly(q(10, -9), q(66, -6), q(66, 6), q(10, 9)), grad([(0, '#4A525B'), (1, '#1F242A')])) + el(*q(66), 6, 6, '#1F242A') + p(poly(q(9, -13), q(17, -12), q(17, 12), q(9, 13)), '#C9A54A') + el(*q(-2), 17, 17, rad([(0, '#D5DADF'), (.6, '#98A1A9'), (1, '#6C757D')]))
    mesh = inside(f'M{q(-2)[0] - 17} {q(-2)[1]}a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z', ''.join(ln(f'M{q(-2)[0] - 24 + i * 7} {q(-2)[1] - 20}l22 42M{q(-2)[0] + 24 - i * 7} {q(-2)[1] - 20}l-22 42', '#5B646C', 1.5, .8) for i in range(8)))
    h = q(44); back, front = grip(*h, -52, -1, 1.02); near = bare_arm(b.at(b.n - 19, -3), (h[0] - 5, h[1] + 9), C, 1, 60, 60)
    N = note
    o = N(268, 104, 50, 8, '#8E55C8') + N(216, 88, 34, -10, '#F08A3C', True) + N(302, 168, 40, 12, '#2F7FD6', True) + N(296, 232, 34, -10, '#43A653', True)
    return svg(look('fair', view(o + b.neck() + b.shirt(C) + profile(*H, 1, -6, 'long', 'open', 'happy') + near + back + hd + mesh + front, '#FBE9F1', 1.86, 8, 62)))

def blow():
    C = PURPLE; b, H = side(92, 336, C, 9); m = (H[0] + 59, H[1] + 31)
    T = 300; table = rc(166, T, 240, 130, 0, '#fff') + rc(166, T, 240, 15, 0, '#8CC4E4') + ''.join(el(178 + i * 24, T + 15, 12, 9, '#8CC4E4') for i in range(9))
    return svg(look('fair', view(b.neck() + b.shirt(C) + sleeve_arm(b, (118, 348), C, 1, 'rest', hang=84) + profile(*H, 1, 5, 'pony', 'blow', 'down') + table + cake(266, T + 4) + air(m[0] + 1, m[1]), '#FDF1DC', 1.78, 6, 62)))

def phone_call():
    C = BLUE; b, H = side(128, 332, C, 0); e = (H[0] - 9, H[1] + 16)
    ph = grp(rc(-19, -42, 38, 82, 8, grad([(0, '#F2A04E'), (1, '#DE7C2B')])) + rc(-19, -42, 38, 82, 8, 'none', 'stroke="#B85F18" stroke-width="2"') + rc(-14, -37, 17, 22, 5, '#3A4048') + el(-5.5, -31, 4, 4, '#7FA9C4') + el(-5.5, -21, 4, 4, '#7FA9C4'), f'translate({e[0]} {e[1]}) rotate(12)')
    hd = (e[0] - 2, e[1] + 22)
    fingers = ''.join(p(limb([(hd[0] - 10, hd[1] - 12 + i * 8, 5), (hd[0] + 6, hd[1] - 15 + i * 8, 5), (hd[0] + 20 - i, hd[1] - 12 + i * 8, 4.6)]), SK) for i in range(4)) + ''.join(ln(f'M{hd[0] + 2} {hd[1] - 10 + i * 8}L{hd[0] + 19} {hd[1] - 7.500 + i * 8}', SO, 1.3, .5) for i in range(3))
    palm = p(limb([(hd[0] - 1, hd[1] + 20, 10.5), (hd[0] - 8, hd[1] + 2, 15), (hd[0] - 8, hd[1] - 6, 12)]), SK) + p(limb([(hd[0] - 14, hd[1] - 4, 5.4), (hd[0] - 19, hd[1] - 18, 5), (hd[0] - 18, hd[1] - 28, 4.2)]), SK)
    near = bare_arm(b.at(b.n - 21, -2), (hd[0] + 1, hd[1] + 24), C, 1, 58, 76, over=True, seam=True)
    m = (H[0] + 56, H[1] + 34); say = ''.join(ln(f'M{m[0] + 10 + i * 13} {m[1] - 9 - i * 6}Q{m[0] + 19 + i * 15} {m[1] + 1} {m[0] + 10 + i * 13} {m[1] + 11 + i * 6}', '#F08A3C', 5) for i in range(3))
    return svg(look('dark-hair', view(b.neck() + b.shirt(C) + profile(*H, 1, 0, 'pigtails', 'open', 'open') + ph + near + palm + fingers + say, '#EEF0F8', 1.9, 0, 64)))

def wash_hands():
    C = BLUE; b, H = side(96, 346, C, 10); R = 244
    tiles = ''.join(ln(f'M{t} 0V460', '#fff', 2.6, .8) for t in range(12, 440, 42)) + ''.join(ln(f'M0 {t}H440', '#fff', 2.6, .8) for t in range(30, 460, 42))
    sink = p(spl([(182, R + 22, 'c'), (186, R + 54), (212, R + 88), (262, R + 104), (360, R + 106, 'c'), (360, R + 20, 'c')]), grad([(0, '#FFFFFF'), (1, '#CFD9E1')])) + rc(174, R + 8, 200, 18, 8, '#fff', 'stroke="#C2CDD6" stroke-width="2.5"') + el(244, R + 13, 50, 6, '#C9DCE6') + rc(252, R + 100, 40, 90, 6, '#DDE5EB')
    X = 246; tap = ln(f'M326 {R + 8}V{R - 46}Q326 {R - 76} 296 {R - 76}H{X + 22}Q{X} {R - 76} {X} {R - 56}', '#7E8992', 17) + ln(f'M323 {R + 8}V{R - 46}Q323 {R - 73} 296 {R - 74}H{X + 22}Q{X + 2} {R - 74} {X + 2} {R - 58}', '#D8DEE3', 6) + rc(314, R - 2, 26, 12, 4, '#8A939C') + rc(304, R - 92, 30, 9, 4.5, '#D0483E') + rc(315, R - 86, 8, 12, 2, '#8A939C')
    water = p(poly((X - 6, R - 54), (X + 6, R - 54), (X + 8, R + 12), (X - 8, R + 12)), grad([(0, '#A9DAF0'), (1, '#6FB7DE')]), 'opacity=".9"') + ln(f'M{X - 1.500} {R - 48}V{R + 4}', '#fff', 2.5, .8)
    h = (X, R - 22); far = sleeve_arm(b, (h[0] - 30, h[1] + 6), C, 1, 'fist', True, 62, 62, hang=8); near = sleeve_arm(b, (h[0] - 34, h[1] + 8), C, 1, 'fist', False, 66, 64, hang=0)
    hands = p(limb([(h[0] - 36, h[1] + 8, 10), (h[0] - 14, h[1] + 2, 13), (h[0] + 10, h[1] + 2, 9.5)]), SD) + p(limb([(h[0] - 34, h[1] + 12, 10), (h[0] - 10, h[1] + 8, 13), (h[0] + 14, h[1] + 9, 9)]), SK) + ''.join(ln(f'M{h[0] - 6 + i} {h[1] + 1 + i * 5.500}L{h[0] + 17 - i * 2} {h[1] + 2.500 + i * 5.500}', SO, 1.3, .5) for i in range(3))
    foam = ''.join(el(h[0] + u, h[1] + v, r, r, '#fff', 'stroke="#BBD9E5" stroke-width="1.3"') for u, v, r in ((-24, -4, 8), (-10, -9, 9), (6, -8, 7), (-30, 8, 6), (20, 2, 6.5), (-4, 17, 7), (-18, 18, 6), (12, 18, 5.5), (-40, -16, 4), (26, -18, 4.5), (38, -4, 3.5), (-52, -30, 3.5)))
    soap = rc(282, R - 30, 24, 36, 6, '#F4A9C4') + rc(289, R - 38, 10, 9, 2, '#fff') + ln(f'M294 {R - 38}v-7h-10', '#C9D3DB', 4)
    return svg(look('deep', view(tiles + b.neck() + far + b.shirt(C) + profile(*H, 1, 10, 'short', 'smile', 'down') + sink + soap + tap + near + water + hands + foam, '#CDE4EA', 1.72, 16, 78)))

def cut():
    """The paper in the far hand, and the scissors in the near one."""
    C = PURPLE; b, H = side(104, 336, C, 3); P, PD = '#F6C445', '#C99414'; X, Y = 214, 258
    px = X + 62; paper = p(poly((px - 30, Y - 62), (px + 44, Y - 58), (px + 42, Y + 60), (px - 32, Y + 56), (px - 30, Y + 4), (px + 2, Y + 1), (px - 30, Y - 3)), P, f'stroke="{PD}" stroke-width="2" stroke-linejoin="round"') + ''.join(ln(f'M{px + 10 + i * 9} {Y + .5}h4', PD, 2.2, .9) for i in range(4))
    blade = lambda f: p(poly((0, 3 * f), (4, 9 * f), (54, 3 * f), (62, -1 * f), (46, -3 * f), (4, -4 * f)), grad([(0, '#E4ECF1'), (1, '#8FA3B0')]), 'stroke="#6E8492" stroke-width="1.2"')
    loop = lambda f: f'<ellipse cx="-38" cy="{15 * f}" rx="19" ry="12.500" fill="none" stroke="#D0483E" stroke-width="7.500" transform="rotate({-14 * f} -38 {15 * f})"/>' + ln(f'M0 0Q-12 {3 * f} -21 {10 * f}', '#D0483E', 7.5)
    T = f'translate({X} {Y}) rotate(-3)'; sc = grp(grp(blade(1), 'rotate(13)') + grp(blade(-1), 'rotate(-13)') + loop(1) + loop(-1) + el(0, 0, 4.2, 4.2, '#F4F7F9', 'stroke="#6E8492" stroke-width="1.5"'), T)
    h = (X - 52, Y + 8); palm = p(limb([(h[0] - 10, h[1] + 8, 10), (h[0] - 2, h[1] + 3, 13.5), (h[0] + 6, h[1], 11)]), SK); thumb = p(limb([(h[0] - 2, h[1] - 8, 6.4), (h[0] + 10, h[1] - 19, 5.6), (h[0] + 23, h[1] - 21, 4.8)]), SK)
    fingers = ''.join(p(limb([(h[0] + 2, h[1] + 4 + i * 6.5, 5.6), (h[0] + 15, h[1] + 9 + i * 5.5, 5.4), (h[0] + 27 - i * 3, h[1] + 7 + i * 6, 4.6)]), SK) + ln(f'M{h[0] + 8} {h[1] + 10.5 + i * 6}L{h[0] + 24 - i * 3} {h[1] + 11.5 + i * 6}', SO, 1.2, .45) for i in range(3))
    far = bare_arm(b.at(b.n - 19, 10), (px - 8, Y + 50), C, 1, 62, 70, far=True); tips = ''.join(p(limb([(px - 2 + i * 9, Y + 58, 5), (px - 1 + i * 9, Y + 46, 4.6)]), SD) for i in range(3))
    bits = ''.join(p(poly((u, v), (u + 15, v - 5), (u + 12, v + 8)), P, f'stroke="{PD}" stroke-width="1"') for u, v in ((196, 340), (232, 352), (262, 336)))
    return svg(look('brown', view(b.neck() + far + b.shirt(C) + profile(*H, 1, 6, 'long', 'smile', 'down') + bare_arm(b.at(b.n - 19, -3), (h[0] - 12, h[1] + 10), C, 1, 60, 52) + palm + paper + tips + sc + thumb + fingers + bits, '#EEF1F6', 1.84, 10, 66)))

def shower():
    """Under the shower, with soap in the hair, behind the lower half of a glass door."""
    b = Body((158, 498), 0, 41, 262); H = b.at(b.n + 58); K = (SK, SD, SO)
    tiles = ''.join(ln(f'M{x} 0V460', '#fff', 2.6, .75) for x in range(-40, 480, 44)) + ''.join(ln(f'M-40 {y}H460', '#fff', 2.6, .75) for y in range(20, 460, 44))
    sh = ln('M340 62H286Q262 62 260 74', '#9AA3AB', 11) + grp(p('M-40 10Q-37 -12 0 -12Q37 -12 40 10Z', grad([(0, '#E3E8EB'), (1, '#8A939C')])) + el(0, 10, 40, 5, '#6F7982'), 'translate(246 88) rotate(18)')
    water = ''.join(ln(f'M{280 - i * 15 - (y - 104) * .22:.0f} {y + i * 5 + (i % 2) * 11}l-4 17', '#4F9CC4', 4, .85) for y in range(108, 330, 34) for i in range(5))
    arms = reach(b.at(b.n - 19, -36), (H[0] - 50, H[1] - 40), K, -1, bare=True, hang=-64, l1=62, l2=92) + reach(b.at(b.n - 19, 36), (H[0] + 50, H[1] - 40), K, 1, bare=True, hang=-116, flip=-1, l1=62, l2=92)
    sh_ = p(spl([(*b.at(b.n, -15), 'c'), b.at(b.n - 6, -33), b.at(b.n - 22, -43), (*b.at(40, -40), 'c'), (*b.at(40, 40), 'c'), b.at(b.n - 22, 43), b.at(b.n - 6, 33), (*b.at(b.n, 15), 'c')]), SK)
    foam = ''.join(el(H[0] + u, H[1] + v, r, r, '#fff', 'stroke="#C5DDE8" stroke-width="1.6"') + el(H[0] + u - r * .3, H[1] + v - r * .3, r * .22, r * .22, '#DCEDF5') for u, v, r in ((-46, -36, 13), (-34, -56, 15), (-16, -69, 16), (4, -74, 17), (24, -67, 16), (40, -52, 14), (48, -34, 12), (-26, -46, 12), (-6, -54, 13), (14, -54, 13), (30, -44, 12), (-58, -18, 7), (58, -14, 7), (-12, -92, 7), (20, -94, 5)))
    glass = rc(-10, 276, 370, 200, 0, '#D9EEF6', 'opacity=".95"') + rc(-10, 270, 370, 9, 0, '#9FB4BF') + ln('M44 296L14 366M68 296L26 400M310 296L268 394', '#fff', 7, .8) + ''.join(el(x, y, r, r * 1.25, '#8CC4E4', 'opacity=".8"') for x, y, r in ((96, 338, 4), (128, 362, 3.4), (196, 344, 4), (228, 372, 3.2), (254, 340, 3), (150, 384, 3.6)))
    return svg(look('dark-hair', view(tiles + sh + arms + b.neck() + sh_ + head(*H, 1, 0, 0, 'short', 'open', 'happy') + foam + water + glass, '#B9DAE4', 1.72, -12, 46)))

def swim():
    """The crawl: the face is above the water, one arm reaches forward over it, and the feet splash behind."""
    wave = lambda y, c, o_, k=0: p(spl([(-20, y)] + [(x, y + (-8 if (i + k) % 2 else 8)) for i, x in enumerate(range(40, 640, 60))] + [(620, y), (620, 620, 'c'), (-20, 620, 'c')]), c, f'opacity="{o_}"')
    wall = rc(0, 0, 600, 600, 0, grad([(0, '#E6F5FB'), (1, '#CBE8F4')])) + ''.join(ln(f'M0 {y}H600', '#fff', 4, .7) for y in (62, 128, 194)) + ''.join(ln(f'M{x} 0V250', '#fff', 4, .7) for x in range(54, 600, 92)) + rc(0, 250, 600, 360, 0, '#9AD5EE')
    rope = ln('M0 262H600', '#fff', 5) + ''.join(el(x, 262, 13, 8, '#E0665A' if i % 2 else '#fff') for i, x in enumerate(range(14, 600, 30)))
    Hx, Hy, S = 346, 276, 1.42; G = grp(rc(6, -12, 38, 23, 10, '#3E93C4', 'stroke="#255C8F" stroke-width="2.5"') + ln('M6 -3L-57 3', '#255C8F', 5.5) + el(20, -5, 6, 3.4, '#BFE3F2', 'transform="rotate(-20 20 -5)"'), f'translate({Hx} {Hy}) rotate(-4) scale({S})')
    def child():
        back = p(limb([(Hx - 30, Hy + 74, 38), (Hx - 120, Hy + 78, 42), (Hx - 200, Hy + 74, 34)]), SK) + p(tube([(Hx - 150, Hy + 77, 41), (Hx - 205, Hy + 74, 36), (Hx - 246, Hy + 70, 28)]), RED[0]) + p(limb([(Hx - 240, Hy + 68, 21), (Hx - 300, Hy + 58, 17), (Hx - 356, Hy + 50, 12)]), SK)
        far = p(limb([(Hx - 6, Hy + 62, 21), (Hx + 76, Hy - 2, 18), (Hx + 152, Hy + 30, 13)]), SK) + grp(hand(0, 0, 24), f'translate({Hx + 160} {Hy + 35}) scale(1.5)')
        return back + far + profile(Hx, Hy, S, -4, 'short', 'open', 'open')
    spl_ = ''.join(el(x, y, r, r, '#fff', 'opacity=".92"') for x, y, r in ((40, 330, 15), (18, 312, 9), (64, 306, 10), (88, 330, 11), (52, 284, 7), (26, 278, 5), (536, 352, 12), (560, 336, 8), (520, 330, 6), (578, 356, 9)))
    return svg(wall + rope + person_('tan', child) + wave(352, '#5FB8DF', .86) + G + spl_ + wave(420, '#3E9CCB', .8, 1) + wave(500, '#2F86B8', .8))

def cook():
    """Stirs a pot on the stove."""
    C = WHITE_; b, H = side(112, 350, C, 4, 36, more=70); S = 244
    stove = rc(190, 308, 220, 220, 6, grad([(0, '#F3F5F7'), (1, '#CDD6DD')])) + rc(182, 296, 236, 16, 4, '#3A4048') + ''.join(el(x, 330, 8, 8, '#59636D') + ln(f'M{x} 330v-6', '#fff', 2.5) for x in (216, 244, 272, 300)) + rc(212, 354, 130, 84, 8, '#3A4048') + rc(224, 366, 106, 60, 5, '#F2A04E', 'opacity=".55"') + rc(216, 346, 122, 6, 3, '#9AA5AE')
    px, py = 272, 296; pot = el(px, py + 1, 50, 5, '#F2A04E') + p(f'M{px - 52} {py - 52}V{py - 14}Q{px - 52} {py} {px - 36} {py}H{px + 36}Q{px + 52} {py} {px + 52} {py - 14}V{py - 52}Z', grad([(0, '#D9564B'), (1, '#A0342C')])) + rc(px - 66, py - 44, 16, 9, 4, '#7E1D17') + rc(px + 50, py - 44, 16, 9, 4, '#7E1D17') + el(px, py - 52, 52, 10, '#7E1D17') + el(px, py - 50, 46, 7.5, '#F0A445') + ''.join(el(px + u, py - 50 + v, 4.5, 2.4, c) for u, v, c in ((-26, 0, '#6FA84F'), (-8, 3, '#FBE3B0'), (12, -2, '#D9562F'), (30, 1, '#6FA84F')))
    h = (px - 24, py - 96); spoon = ln(f'M{h[0] - 5} {h[1] - 14}L{px - 6} {py - 50}', '#B98352', 8); back, front = grip(h[0], h[1], -22, -1, 1)
    hat = grp(p(spl([(-44, -36, 'c'), (-50, -66), (-76, -88), (-62, -122), (-26, -126), (0, -142), (28, -124), (56, -112), (60, -82), (44, -62), (42, -38, 'c')]), '#fff', 'stroke="#CBD4DA" stroke-width="3"') + p(poly((-50, -58), (44, -64), (46, -38), (-50, -30)), '#fff', 'stroke="#CBD4DA" stroke-width="3"'), f'translate({H[0] - 4:.0f} {H[1]:.0f})')
    near = bare_arm(b.at(b.n - 19, -3), (h[0] - 10, h[1] + 9), C, 1, 62, 70)
    return svg(look('brown', view(b.neck() + b.shirt(C) + profile(*H, 1, 3, 'short', 'smile', 'down') + hat + stove + steam(px + 8, py - 68, 1.05) + pot + near + back + spoon + front, '#F7EFE0', 1.6, 12, 22)))

# Hebrew letters as strokes: the width, and the path. 20 high.
STROKES = {'א': (15, 'M0 1L14 20M13 1Q14 7 8 9M1 20Q0 12 6 9'), 'ב': (16, 'M1 1H10Q13 1 13 5V19M0 19.500H16'), 'ג': (12, 'M3 1H7Q9.500 1 9.500 5V13L11.500 20M9.500 13L2 20'), 'ל': (13, 'M1 -7V3H12Q12 11 5 20'), 'ש': (17, 'M0 1Q1 18 8 19.500Q15 18 16 1M8 1V19'), 'ו': (6, 'M1 1H5V20'), 'ם': (14, 'M1 1H13V20H2V2'), 'מ': (15, 'M1 0L4 6M2 20V5Q8 -2 13 2V20H7'), 'י': (6, 'M1 1H5V9'), 'ת': (15, 'M1 1H13V20M3 1V19H0'), 'ר': (13, 'M1 1H8Q12 1 12 5V20')}
def letters(text, c, w=2.6, gap=5):
    """The text as strokes, from right to left, starting at 0. Gives the width too."""
    x = 0; o = ''
    for ch in text:
        if ch == ' ': x -= 9; continue
        n, d = STROKES[ch]; x -= n; o += grp(ln(d, c, w), f'translate({x} 0)'); x -= gap
    return o, -x - gap

def draw():
    """At an easel, so that the picture is the right way up for the child and for whoever looks."""
    C = YELLOW; b, H = side(98, 344, C, 2); X, Y = 262, 176
    leg_ = lambda a, b_, w=9: ln(f'M{a[0]} {a[1]}L{b_[0]} {b_[1]}', '#A06C3B', w) + ln(f'M{a[0] - 1.5} {a[1]}L{b_[0] - 1.5} {b_[1]}', '#C98F55', 3)
    easel = leg_((X, Y - 104), (X - 62, 430)) + leg_((X, Y - 104), (X + 70, 430)) + leg_((X, Y - 110), (X + 4, 430), 8)
    sheet = rc(X - 74, Y - 84, 148, 164, 3, '#fff', 'stroke="#D2CBBB" stroke-width="2.5"') + rc(X - 84, Y + 78, 168, 11, 3, '#B98352')
    art = p(f'M{X - 73} {Y + 50}Q{X - 20} {Y + 38} {X + 73} {Y + 48}V{Y + 78}H{X - 73}Z', '#7DBB5B') + rc(X - 34, Y - 6, 68, 56, 2, '#F6C445') + p(poly((X - 46, Y - 4), (X, Y - 44), (X + 46, Y - 4)), '#D9564B') + rc(X - 9, Y + 20, 18, 30, 2, '#8A5A34') + rc(X - 28, Y + 6, 15, 15, 1, '#9AD5EE', 'stroke="#fff" stroke-width="2"') + rc(X + 13, Y + 6, 15, 15, 1, '#9AD5EE', 'stroke="#fff" stroke-width="2"')
    art += el(X + 44, Y - 54, 13, 13, '#FFC531') + ''.join(ln(f'M{X + 44 + 18 * math.cos(i * .785):.1f} {Y - 54 + 18 * math.sin(i * .785):.1f}L{X + 44 + 25 * math.cos(i * .785):.1f} {Y - 54 + 25 * math.sin(i * .785):.1f}', '#FFC531', 3.4) for i in range(8))
    tip = (X - 46, Y + 2); h = (tip[0] - 44, tip[1] + 30); back, front = grip(*h, 56, -1, .95, n=4)
    d = math.atan2(h[1] - tip[1], h[0] - tip[0]); at = lambda t, n=0: (tip[0] + t * math.cos(d) - n * math.sin(d), tip[1] + t * math.sin(d) + n * math.cos(d))
    brush = ln(f'M{at(18)[0]:.1f} {at(18)[1]:.1f}L{at(82)[0]:.1f} {at(82)[1]:.1f}', '#3C6EA3', 7) + p(poly(at(12, -5), at(24, -4.5), at(24, 4.5), at(12, 5)), '#C9D0D6') + p(spl([(*at(13, -5), 'c'), at(5, -5), at(-3, 0), at(5, 5), (*at(13, 5), 'c')]), '#D9564B')
    pal = grp(p('M-46 4C-46 -22 -18 -30 10 -28C36 -26 50 -12 46 6C43 20 26 16 18 14C8 12 8 22 -4 25C-28 30 -46 22 -46 4Z', '#D9B27C', 'stroke="#A9773F" stroke-width="2"') + ''.join(el(x, y, 7.5, 6, c) for x, y, c in ((-30, -4, '#D9564B'), (-16, -16, '#F6C445'), (4, -18, '#4C8AC9'), (24, -12, '#6DB37C'), (-28, 12, '#8E55C8'))) + p(limb([(13, 17, 6.4), (9, 8, 6), (3, 1, 4.8)]), SD) + ln('M5 -1Q8 0 8.500 4', SO, 1.3, .5), 'translate(146 330) rotate(-8)')
    far = bare_arm(b.at(b.n - 19, 10), (122, 336), C, 1, 56, 54, far=True) + p(limb([(114, 336, 9), (132, 342, 10), (146, 342, 7)]), SD)
    return svg(look('dark-hair', view(easel + sheet + art + b.neck() + far + b.shirt(C) + profile(*H, 1, -2, 'long', 'smile', 'open') + pal + bare_arm(b.at(b.n - 19, -3), (h[0] - 9, h[1] + 8), C, 1, 60, 56) + back + brush + front, '#EEF3F7', 1.76, 8, 62)))

def write():
    """At a desk, bent over a notebook: one hand holds the page, and the other one writes in it. The lines face the child."""
    C = BLUE; b = Body((170, 340), 0, 41); H = b.at(b.n + 54, 1); T = 268
    wall = rc(0, 0, 360, 300, 0, '#F4EFE4') + rc(24, 52, 74, 46, 4, '#3F7A5C', 'stroke="#B98352" stroke-width="5"') + grp(letters('אבג', '#fff', 3)[0], 'translate(87 65)')
    desk_ = p(poly((20, T), (320, T), (356, T + 92), (-16, T + 92)), grad([(0, '#EBC592'), (1, '#D9A96C')])) + rc(-20, T + 92, 380, 15, 2, '#B07A42') + rc(-20, T + 107, 380, 60, 0, '#8F6132')
    q = lambda u, v: (172 + (u) * (70 + v * 24), T + 14 + v * 60)
    page = lambda m: p(poly(q(0, 0), q(m, 0), q(m, 1), q(0, 1)), '#fff', 'stroke="#C9D3DB" stroke-width="2"') + ''.join(ln(f'M{q(m * .1, v)[0]:.1f} {q(0, v)[1]:.1f}L{q(m * .9, v)[0]:.1f} {q(0, v)[1]:.1f}', '#A9CBE4', 1.5) for v in (.16, .34, .52, .7, .88))
    book = p(poly((q(-1.05, -.06)), q(1.05, -.06), q(1.05, 1.08), q(-1.05, 1.08)), '#D9564B') + page(-1) + page(1) + ln(f'M{q(0, 0)[0]} {q(0, 0)[1]}L{q(0, 1)[0]} {q(0, 1)[1]}', '#B9C4CC', 2.5)
    def line(text, u, v, size=.62):
        """A line that ends at (u, v) for us, and begins there for the child: it is turned around, and flat on the desk."""
        o, n = letters(text, '#34506E', 2.7); x, y = q(u, v); return grp(o, f'translate({x:.1f} {y:.1f}) rotate(180) scale({size} {size * .58:.3f})')
    text = line('אמא', -.9, .9, .84) + line('אבא', -.89, .7, .8) + line('שלו', .1, .74, .8)
    tip = q(.52, .69); h = (tip[0] + 21, tip[1] - 22)
    pencil = ln(f'M{tip[0] + 5} {tip[1] - 7}L{tip[0] + 42} {tip[1] - 58}', '#E8A33A', 9) + ln(f'M{tip[0] + 3.5} {tip[1] - 8}L{tip[0] + 40} {tip[1] - 59}', '#F9C866', 3) + p(poly((tip[0], tip[1]), (tip[0] + 2, tip[1] - 10.5), (tip[0] + 9.5, tip[1] - 5)), '#F3D9B1') + p(poly((tip[0], tip[1]), (tip[0] + .8, tip[1] - 4), (tip[0] + 3.6, tip[1] - 2)), '#3A4048') + ln(f'M{tip[0] + 42} {tip[1] - 58}L{tip[0] + 45} {tip[1] - 62}', '#E58F9A', 9)
    R = bare_arm(b.at(104, 36), (h[0] + 17, h[1] + 7), C, -1, 62, 58); palm = p(limb([(h[0] + 20, h[1] + 6, 9.5), (h[0] + 13, h[1] + 8, 13), (h[0] + 6, h[1] + 9, 9)]), SK)
    # The forefinger lies on the pencil, and the others are curled under it.
    at = lambda *Q: [(h[0] + x, h[1] + y, *r) for x, y, *r in Q]; hand_r = ''
    for Q in (((23, 14, 5.6), (14, 20, 5), (6, 23, 4)), ((19, 8, 6), (8, 15, 5.4), (-1, 19.5, 4.2)), ((15, 1, 6), (2, 8, 5.4), (-8, 14, 4.2)), ((13, -7, 5.8), (0, -2, 5.2), (-11, 9, 4))): hand_r += p(limb(at(*Q)), SK)
    hand_r += ''.join(ln('M{:.1f} {:.1f}Q{:.1f} {:.1f} {:.1f} {:.1f}'.format(*(v for x, y in at(*Q) for v in (x, y))), SO, 1.2, .5) for Q in (((13, -1.5), (1, 3), (-6, 10)), ((18, 5.5), (7, 11), (0, 15.5)), ((22, 12), (13, 17), (7, 19.5))))
    l = q(-1.02, .2); L = bare_arm(b.at(104, -36), (l[0] - 8, l[1] - 2), C, 1, 60, 56); hand_l = grp(hand(0, 0, 0, 'rest', -1), f'translate({l[0] - 6} {l[1] - 1}) rotate(14) scale(1.08)')
    return svg(look('tan', view(wall + b.neck() + b.shirt(C) + head(*H, .96, 2, .1, 'short', 'smile', 'down') + desk_ + book + text + L + hand_l + R + palm + pencil + hand_r, '#F4EFE4', 1.74, -2, 40)))

def around(b, C, wrists, l1=84, l2=78, x=38, k=1):
    """Two arms around something: what is behind it, and the forearms in front."""
    back = front = ''
    for i, m in enumerate((-1, 1)):
        s_ = b.at(b.n - 21, m * x); a1, a2 = aim(s_, wrists[i], -m, l1, l2); e = step(s_, l1, a1); cut_ = step(s_, l1 * .66, a1)
        back += p(bone(s_, 14, e, 11 * k), SK) + p(bone(s_, 20, step(s_, l1 * .3, a1), 19) + tube([(*step(s_, l1 * .2, a1), 19.4), (*cut_, 18)]), C[0]) + ln(p_edge(cut_, a1, 18), C[2], 2.4, .5)
        front += p(bone(e, 11 * k, wrists[i], 8.8 * k), SK) + grp(hand(0, 0, 0, 'rest', -m), f'translate({wrists[i][0]:.1f} {wrists[i][1]:.1f}) rotate({a2:.0f}) scale({1.14 * k:.2f})')
    return back, front

def hug():
    """A big bear, held with both arms."""
    C = TEAL; b = Body((166, 430), 0, 43, 200); H = b.at(b.n + 56, -14); bx, by = 182, 446; back, front = around(b, C, ((bx - 18, 356), (bx + 22, 342)))
    hearts = ''.join(grp(p('M0 9C-14 -2 -10 -13 -4 -13C-1 -13 0 -10 0 -9C0 -10 1 -13 4 -13C10 -13 14 -2 0 9Z', '#E0665A'), f'translate({x} {y}) scale({s_}) rotate({r})') for x, y, s_, r in ((38, 132, 1.5, -14), (290, 128, 1.8, 12), (306, 88, 1.1, 6)))
    return svg(look('dark-hair', view(hearts + b.neck() + b.shirt(C) + head(*H, 1.02, 7, .15, 'long', 'smile', 'happy') + back + teddy(bx, by, .58) + front, '#FBEDE6', 1.72, -2, 72)))

def hide():
    """Peeks out from behind a tree."""
    bark = spl([(160, -10, 'c'), (151, 90), (157, 220), (146, 330), (118, 420, 'c'), (360, 420, 'c'), (326, 330), (312, 200), (318, 80), (306, -10, 'c')])
    trunk = p(bark, grad([(0, '#A3774C'), (.5, '#8A613B'), (1, '#68452A')], 0, 0, 1, 0)) + ''.join(ln(q_, '#4E3220', 4, .4) for q_ in ('M206 20Q198 120 208 210Q212 280 200 360', 'M246 0Q254 110 244 230Q240 320 250 400', 'M284 40Q278 160 290 260')) + el(232, 150, 12, 18, '#6B4729') + el(232, 150, 6, 10, '#4E3220')
    leaves = p(spl([(100, -20, 'c'), (110, 26), (150, 34), (176, 22), (208, 40), (246, 28), (280, 42), (318, 26), (350, 36), (380, 10, 'c'), (380, -20, 'c')]), '#4C8E3E') + ''.join(el(x, y, 11, 6, '#8CC463', f'opacity=".7" transform="rotate({a} {x} {y})"') for x, y, a in ((140, 14, 20), (196, 16, -20), (262, 14, 30), (320, 12, -15)))
    b = Body((150, 344), -3, 41); H = (141, 158); C = RED
    def kid_():
        o = leg(b.at(-6, -12), 92, 92, NAVY, '#C4483E', 178, -1) + b.hips(NAVY) + b.neck() + b.shirt(C) + head(*H, 1.06, -7, .25, 'short', 'smile', 'open', brow='up')
        return o
    ground = GRASS(0); g = p('M-20 372Q150 356 360 370V460H-20Z', grad([(0, '#9CC46F'), (1, '#7BAA54')]))
    hands_ = lambda: bare_arm(b.at(103, -32), (154, 264), C, 1, 52, 52) + grp(hand(0, 0, 0, 'open', 1), 'translate(156 264) rotate(4) scale(1.1)')
    return svg(view(rc(-20, 0, 400, 380, 0, grad([(0, '#CFE7F2'), (1, '#F4F8F5')])) + g + person_('tan', kid_) + el(206, 384, 100, 8, '#3b2f25', 'opacity=".14"') + trunk + leaves + person_('tan', hands_), '#CFE7F2', 1.72, 0, 40))

def throw():
    """Both arms up, and the ball is on its way."""
    b = Body((214, 356), 9, 37); C = GREEN; H = b.at(b.n + 58, 5)
    trail = ''.join(el(x, y, r, r, '#fff', 'opacity=".95"') for x, y, r in ((386, 196, 6), (408, 178, 7), (432, 160, 8)))
    o = GRASS(510) + shadow(226, 556, 120, 9) + leg(b.at(-6, -12), 120, 130, NAVY, '#C4483E', 50, back=True) + bare_arm(b.at(102, 20), (346, 206), C, -1, 62, 60, far=True) + grp(hand(0, 0, 0, 'open', -1).replace(SK, SD), 'translate(349 204) rotate(-34) scale(1.05)')
    o += leg(b.at(-6, 14), 62, 92, NAVY, '#C4483E', -2) + b.neck() + b.hips(NAVY) + b.shirt(C) + head(*H, .95, -4, .7, 'short', 'open', 'open')
    return svg(look('brown', o + bare_arm(b.at(98, -10), (332, 234), C, 1, 62, 60) + grp(hand(0, 0, 0), 'translate(335 232) rotate(-26) scale(1.1)') + trail + grp(nouns.ball_art(), 'translate(398 8) scale(.33)')))

def catch_():
    """The ball comes down into both hands. Throwing is the other way around: there it is on its way out."""
    b = Body((226, 358), -2, 38); C = BLUE; H = b.at(b.n + 58, 4); bx, by = 404, 172
    o = GRASS(510) + shadow(232, 556, 110, 9) + ''.join(ln(q_, '#8FA9B8', 7, .85) for q_ in ('M452 104Q486 66 532 42', 'M472 138Q514 108 566 94', 'M424 84Q446 46 480 14'))
    o += leg(b.at(-6, -16), 116, 84, GREY, '#C4483E', 0, back=True) + bare_arm(b.at(102, 20), (bx - 40, by - 4), C, -1, 66, 70, far=True) + grp(hand(0, 0, 0, 'open', -1).replace(SK, SD), f'translate({bx - 38} {by - 6}) rotate(-58) scale(1.15)') + leg(b.at(-6, 16), 62, 100, GREY, '#C4483E', 2)
    o += b.neck() + b.hips(GREY) + b.shirt(C) + head(*H, .95, -6, .6, 'short', 'open', 'open', brow='up') + grp(nouns.ball_art(), f'translate({bx - 300 * .3} {by - 300 * .3}) scale(.3)')
    return svg(look('tan', o + bare_arm(b.at(98, -10), (bx - 32, by + 48), C, 1, 72, 72) + grp(hand(0, 0, 0), f'translate({bx - 30} {by + 47}) rotate(-14) scale(1.15)')))

def room(y=500): return rc(0, 0, 600, 600, 0, '#F4EFE4') + rc(0, y, 600, 600 - y, 0, '#D9BC95') + rc(0, y - 2, 600, 4, 0, '#000', 'opacity=".12"')

def chair_side(x, y, w=170, back=200, h=110):
    """A chair from the side, with a little depth. (x, y) is the back end of the seat, which is `h` above the floor."""
    W, D = '#C98F55', '#9A6636'; o = ''
    post = lambda dx, dy, c: ln(f'M{x + dx} {y + h + dy}L{x + dx} {y + dy}L{x - 16 + dx} {y - back + dy}', c, 15)
    o += post(26, -16, D) + ln(f'M{x + w + 12} {y + h - 16}V{y - 10}', D, 13)
    o += ''.join(p(poly((x - 16 + 16 * t, y - back + back * t), (x + 10 + 16 * t, y - back + back * t - 16), (x + 11 + 16 * t, y - back + back * t + 10), (x - 15 + 16 * t, y - back + back * t + 26)), '#B98352') for t in (.05, .3, .55))
    o += p(poly((x - 8, y), (x + 20, y - 17), (x + w + 22, y - 17), (x + w, y)), '#DDB078') + rc(x - 9, y - 1, w + 11, 17, 5, W) + post(0, 0, W) + ln(f'M{x + w - 8} {y + h}V{y + 12}', W, 14)
    return o

def sit():
    C = PURPLE; X, Y = 178, 424; b = Body((X + 50, Y - 10), 0, 37)
    o = shadow(300, 546, 170, 11) + chair_side(X, Y, 158, 214, 118)
    o += leg(b.at(0, 14), -2, 88, TEAL, '#C4483E', 0, back=True, l1=140, l2=94) + bare_arm(b.at(102, 20), (X + 158, Y - 40), C, 1, 62, 60, far=True) + b.neck() + leg(b.at(-2, 0), 1, 90, TEAL, '#C4483E', 0, l1=142, l2=92) + b.shirt(C) + head(*b.at(b.n + 58, 4), .98, 0, .5, 'pigtails', 'smile')
    return svg(look('dark-hair', room() + grp(o + bare_arm(b.at(102, -14), (X + 134, Y - 40), C, 1, 64, 62) + grp(hand(0, 0, 0, 'rest', 1), f'translate({X + 136} {Y - 38}) rotate(20) scale(1.1)'), 'translate(6 0)')))

def swing():
    A = -16; C = YELLOW; b = Body((250, 408), A, 36)
    near, far = ((398, -10), (288, 428)), ((420, -10), (316, 418)); on = lambda r, y: (r[0][0] + (r[1][0] - r[0][0]) * (y - r[0][1]) / (r[1][1] - r[0][1]), y)
    rope = lambda r, c, w=8: ln(f'M{r[0][0]} {r[0][1]}L{r[1][0]} {r[1][1]}', c, w)
    h1, h2 = on(near, 286), on(far, 250); k1, f1 = grip(*h1, 14, -1, 1.05); k2, f2 = grip(*h2, 14, -1, 1)
    seat = rc(206, 416, 140, 16, 7, '#C4483E', 'transform="rotate(-8 276 424)"')
    def kid_(): return leg(b.at(0, 14), -4, 22, NAVY, '#C4483E', -50, back=True, l1=104) + bare_arm(b.at(103, 18), (h2[0] - 7, h2[1] + 8), C, 1, 62, 62, far=True) + k2.replace(SK, SD) + f2.replace(SK, SD) + b.neck() + seat + leg(b.at(0, 0), 2, 26, NAVY, '#C4483E', -50, l1=104) + b.shirt(C) + head(*b.at(b.n + 58, 4), .96, 4, .6, 'pony', 'laugh', 'open', swing=-16)
    arcs = lines('M70 262Q52 340 78 412', 'M34 286Q22 346 40 400', c='#8FA9B8', w=7)
    return svg(GRASS(520) + shadow(290, 566, 110, 8) + arcs + rope(far, '#79838D') + person_('fair', kid_) + rope(near, '#9AA3AB') + person_('fair', lambda: bare_arm(b.at(103, -14), (h1[0] - 10, h1[1] + 8), C, 1, 62, 60) + k1) + ln(f'M{on(near, 262)[0]} 262L{on(near, 310)[0]} 310', '#9AA3AB', 8) + person_('fair', lambda: f1))

def slide():
    """Sits on the slide, half way down."""
    C = BLUE; b = Body((303, 327), -10, 37)
    bed = p(poly((96, 176), (190, 176), (476, 462), (600, 480), (600, 512), (466, 500), (176, 210), (96, 210)), grad([(0, '#F7B84A'), (1, '#E89A35')])); far = ln('M100 168H194L482 456L600 473', '#C4661B', 10)
    near = p(poly((90, 206), (176, 206), (462, 492), (600, 510), (600, 546), (454, 530), (164, 240), (90, 240)), grad([(0, '#F2A53A'), (1, '#D9771E')])) + ln('M90 206H176L462 492L600 510', '#FBD08A', 5)
    ladder = ''.join(ln(q_, '#3E6A9C', 13) for q_ in ('M102 226V562', 'M164 234V562')) + ''.join(ln(f'M102 {y}H164', '#5C93C8', 11) for y in range(284, 560, 54)) + ''.join(ln(q_, '#3E6A9C', 10) for q_ in ('M102 210V104Q102 90 116 90H126', 'M172 200V118Q172 104 160 104H152'))
    def kid_(): return arm(b.at(103, 26), -40, -66, C, back=True)[0] + leg(b.at(4, 16), 40, 46, TEAL, '#C4483E', -40, back=True, l1=92) + b.neck() + leg(b.at(0, 4), 44, 44, TEAL, '#C4483E', -40, l1=92) + b.shirt(C) + head(*b.at(b.n + 58, 4), .96, 0, .55, 'short', 'laugh') + arm(b.at(103, -24), 222, 250, C, flip=-1)[0]
    return svg(GRASS(520) + shadow(340, 560, 240, 10) + ladder + bed + far + person_('tan', kid_) + near)

def carry():
    """A box that is heavy: held from below, and leaned back against."""
    bx = lambda: p(poly((16, -322), (34, -344), (176, -344), (160, -322)), '#E9C592') + p(poly((160, -322), (176, -344), (176, -226), (160, -202)), '#A97B45') + rc(16, -322, 144, 120, 3, grad([(0, '#D6A96F'), (1, '#BC8C52')])) + rc(76, -322, 24, 120, 0, '#F0E2BF', 'opacity=".9"') + p(poly((76, -322), (92, -344), (116, -344), (100, -322)), '#F7EBCD', 'opacity=".9"')
    drops = ''.join(p(f'M{x} {y}q7 10 0 15q-7 -5 0 -15z', '#6FB7DE') for x, y in ((-76, -452), (-92, -424), (44, -462)))
    hand_ = grp(hand(0, 0, 0, 'fist'), 'translate(64 -198) rotate(2) scale(1.2)') + p(limb([(66, -208, 5.4), (76, -215, 5), (86, -216, 4.2)]), SK)
    kid_ = fig(238, 552, 'tan', PURPLE, TEAL, 'short', 1.08, legs='walk', yaw=.55, lean=-9, mouth='grit', brow='sad', R=(140, -216), L=(60, -199), kinds=('none', 'none'), bend=(1, 1), long=(72, 74), held=bx(), over=hand_ + drops)
    return svg(FLOOR_() + shadow(250, 548, 120, 10) + kid_)

def watering_can(h, c=('#6DB37C', '#3B8450', '#2F6A40'), a=20):
    """A can whose handle is at `h`."""
    t = math.radians(a); return grp(p(poly((-46, -36), (46, -36), (38, 46), (-38, 46)), grad([(0, c[0]), (1, c[1])])) + ln('M38 24L104 -28', c[1], 15) + el(108, -32, 11, 19, c[2], 'transform="rotate(40 108 -32)"') + el(0, -36, 46, 10, c[2]) + el(0, -35, 38, 7, '#8CC4E4') + ln('M-40 30C-92 24 -92 -62 -30 -44', c[2], 10), f'translate({h[0] + 69 * math.cos(t) - 20 * math.sin(t):.1f} {h[1] + 69 * math.sin(t) + 20 * math.cos(t):.1f}) rotate({a})')
def watering():
    h = (312, 262); x, y, s_ = 184, 554, 1.04; g = lambda i: person_('fair', lambda: grip(*h, 14, -1, 1.02)[i])
    drops = ''.join(el(x_, y_, 4.5, 8, '#4F9CC4') for x_, y_ in ((470, 340), (488, 354), (458, 362), (476, 378), (494, 388)))
    soil = p(spl([(386, 556), (410, 528), (470, 516), (536, 526), (564, 556), (474, 568)]), '#7A5536') + ''.join(el(x_, y_, 5, 3, '#5E3F26') for x_, y_ in ((430, 540), (462, 530), (500, 542), (530, 544), (476, 552)))
    return svg(GRASS(500) + shadow(190, 550, 100, 9) + soil + grp(art(nouns.flower), 'translate(372 362) scale(.33)') + drops + fig(x, y, 'fair', YELLOW, BLUE, 'pony', s_, legs='step', yaw=.55, L=False) + person_('fair', lambda: bare_arm((x - 17, y - 321 * s_), (h[0] - 11, h[1] + 7), YELLOW, 1, 74, 72)) + g(0) + watering_can(h) + g(1))

def fall():
    C = GREEN; b = Body((214, 358), 58, 36); H = b.at(b.n + 54, -10)
    stone = p(spl([(84, 540), (96, 508), (130, 496), (160, 512), (172, 540)]), grad([(0, '#A9B0B6'), (1, '#79838D')])) + ln('M106 518q14 -12 30 -10', '#fff', 4, .5)
    o = GRASS(500) + shadow(330, 552, 150, 10) + stone + lines('M150 244Q176 206 222 186', 'M96 330Q104 288 130 258', c='#8FA9B8', w=7)
    o += leg(b.at(-6, 10), 128, 150, NAVY, '#C4483E', 108, back=True) + arm(b.at(102, 22), 36, 20, C, back=True)[0] + b.neck() + leg(b.at(-6, -8), 158, 118, NAVY, '#C4483E', 72) + b.hips(NAVY) + b.shirt(C)
    return svg(look('brown', o + head(*H, .95, 22, .7, 'short', 'o', 'wide', brow='up') + arm(b.at(102, -12), 52, 34, C)[0]))

def listen():
    C = TEAL; b = Body((158, 430), 0, 41, 200); H = b.at(b.n + 60, -6); e = (H[0] + 60, H[1] + 8)
    hand_ = bare_arm(b.at(b.n - 19, 36), (e[0] + 17, e[1] + 44), C, 1, 62, 66) + grp(hand(0, 0, 0, 'open', -1), f'translate({e[0] + 13} {e[1] + 40}) rotate(-96) scale(1.5)')
    waves = ''.join(ln(f'M{x} {H[1] - q}Q{x - q * .5} {H[1] + 8} {x} {H[1] + 16 + q}', '#F08A3C', 6) for x, q in ((e[0] + 62, 16), (e[0] + 84, 28), (e[0] + 106, 40)))
    return svg(look('tan', view(b.neck() + b.shirt(C) + arm(b.at(b.n - 18, -34), 100, 94, C)[0] + hand_ + head(*H, 1.04, 6, -.4, 'short', 'smile', 'open', brow='up') + waves, '#EAF2EC', 1.86, 0, 84)))

def comb():
    C = PURPLE; b = Body((158, 430), 0, 41, 200); H = b.at(b.n + 60); short = other['hair'] == 'short'; c = (H[0] + 47, H[1] - 50) if short else (H[0] + 57, H[1] - 24); r = -30 if short else -9
    cm = grp(rc(-4, -40, 11, 80, 4.5, '#E0665A') + ''.join(rc(-20, -38 + i * 7, 18, 3.2, 1.6, '#E0665A') for i in range(9)) + rc(-2, -37, 3, 72, 1.5, '#fff', 'opacity=".4"'), f'translate({c[0]} {c[1]}) rotate({r})')
    h = (c[0] - 52 * math.sin(math.radians(r)) + 2, c[1] + 52 * math.cos(math.radians(r))); back, front = grip(*h, r, 1, 1)
    return svg(look('tan', view(b.neck() + b.shirt(C) + head(*H, 1.04, -5, 0, 'long', 'smile') + arm(b.at(b.n - 18, -34), 100, 96, C)[0] + bare_arm(b.at(b.n - 19, 35), (h[0] + 9, h[1] + 12), C, 1, 62, 66) + back + cm + front, '#F6EDE3', 1.86, 0, 84)))

def laugh():
    C = RED; b = Body((160, 430), 0, 42, 200); H = b.at(b.n + 58, -4); back, front = around(b, C, ((140, 334), (180, 322)), 66, 62, 36, .98)
    ha = ''.join(ln(q_, '#F4BE2E', 6) for q_ in ('M58 118L36 102', 'M48 152L22 146', 'M264 116L286 100', 'M274 150L300 144'))
    return svg(look('fair', view(ha + b.neck() + b.shirt(C) + head(*H, 1.04, -8, 0, 'short', 'laugh', 'happy') + back + front, '#FCF3DC', 1.86, 0, 84)))

def pet():
    return svg(GRASS(500) + shadow(176, 550, 90, 9) + shadow(410, 556, 120, 9) + grp(art(nouns.dog), 'translate(226 218) scale(.58)') + fig(178, 554, 'deep', RED, NAVY, 'short', 1.04, legs='step', yaw=.6, lean=14, rot=8, L=(146, -254), R=(120, -246), hangs=(16, 20), long=(78, 72), kinds=('rest', 'rest')) + icon('red-heart', 380, 206, 50, -12) + icon('red-heart', 440, 176, 34, 10))

def push():
    C = PURPLE; b = Body((190, 372), 32, 36); H = b.at(b.n + 56, 8); X = 352; w = grad([(0, '#D2A46C'), (1, '#B98850')])
    o = room() + shadow(430, 536, 130, 10) + shadow(150, 540, 110, 9) + lines('M30 300H86', 'M18 350H70', 'M34 400H82', c='#8FA9B8')
    box = p(poly((X, 322), (X + 26, 296), (X + 226, 296), (X + 196, 322)), '#EBCB98') + rc(X, 322, 196, 208, 4, w) + rc(X + 80, 322, 36, 208, 0, '#F0E2BF', 'opacity=".85"') + p(poly((X + 80, 322), (X + 106, 296), (X + 144, 296), (X + 116, 322)), '#F7EBCD', 'opacity=".9"')
    o += bare_arm(b.at(104, 20), (X - 12, 348), C, 1, 62, 62, far=True) + grp(hand(0, 0, 0, 'open', -1).replace(SK, SD), f'translate({X - 9} 346) rotate(-76) scale(1.05)') + leg(b.at(-6, 12), 66, 96, TEAL, '#C4483E', 2, back=True) + b.neck() + leg(b.at(-6, -8), 128, 138, TEAL, '#C4483E', 42) + b.hips(TEAL) + b.shirt(C)
    return svg(look('dark-hair', o + head(*H, .95, 16, .7, 'pony', 'smile', swing=-14) + box + bare_arm(b.at(103, -10), (X - 10, 392), C, 1, 78, 78) + grp(hand(0, 0, 0, 'open', -1), f'translate({X - 7} 389) rotate(-74) scale(1.1)')))

def point():
    o = GRASS(500) + shadow(206, 546, 100, 9) + icon('bird', 482, 190, 150, 0, -1)
    return svg(o + fig(206, 550, 'tan', GREEN, NAVY, 'pony', 1.04, legs='step', yaw=.55, R=(122, -338), kinds=('rest', 'point'), hangs=(None, -8), long=(62, 60), mouth='open', rot=-4))

def climb():
    X = lambda y: 352 + (566 - y) * .24; b = Body((318, 356), 6, 36); C = YELLOW
    t = p(spl([(462, 600, 'c'), (476, 460), (470, 300), (482, 120), (474, 0, 'c'), (600, 0, 'c'), (600, 600, 'c')]), grad([(0, '#9A6E45'), (1, '#68452A')], 0, 0, 1, 0)) + ''.join(ln(q, '#4E3220', 4, .5) for q in ('M512 60Q502 200 510 330', 'M550 180Q558 320 546 470', 'M500 380Q506 470 498 570'))
    t += crown([(600, 20, 76), (520, 14, 62), (440, 6, 56), (370, -10, 44), (560, 66, 50), (482, 52, 42)], 4)
    lad = ln(f'M{X(566) + 46} 556L{X(90) + 46} 80', '#A06C3B', 11) + ''.join(ln(f'M{X(y)} {y}L{X(y) + 46} {y - 8}', '#B98352', 12) for y in range(540, 110, -58)) + ln(f'M{X(566)} 566L{X(90)} 90', '#C98F55', 13)
    lg = lambda h, t_, c, sd, back: leg(h, *aim(h, t_, sd, 92, 86), c, '#C4483E', -6, back=back)
    o = lg(b.at(-6, 12), (X(366) - 2, 342), BLUE, -1, True) + lad + reach(b.at(104, 22), (X(192) + 20, 184), C, 1, 'fist', back=True, l1=64, l2=62) + b.neck() + lg(b.at(-6, -6), (X(482) - 6, 458), BLUE, -1, False) + b.hips(BLUE) + b.shirt(C)
    return svg(look('tan', grass(530) + t + shadow(360, 566, 110, 8) + o + head(*b.at(b.n + 58, 4), .95, -6, .75, 'pony', 'smile') + reach(b.at(103, -18), (X(250) - 4, 248), C, 1, 'fist', l1=64, l2=62)))

def pick():
    tree = p(spl([(520, 600, 'c'), (532, 420), (526, 260), (536, 120), (600, 90, 'c'), (600, 600, 'c')]), grad([(0, '#9A6E45'), (1, '#68452A')], 0, 0, 1, 0)) + ln('M544 156Q470 140 396 104', '#7E5735', 16)
    g = lambda i: person_('fair', lambda: grip(386, 178, 62, -1, 1)[i].replace(SK, SD))
    return svg(GRASS(510) + shadow(236, 552, 100, 9) + tree + crown([(600, 30, 84), (516, 24, 74), (430, 18, 64), (350, 4, 52), (560, 92, 54), (474, 76, 46)], 2, 54) + icon('red-apple', 498, 166, 78) + icon('basket', 92, 496, 130) + icon('red-apple', 78, 462, 50) + icon('red-apple', 112, 462, 50) + fig(262, 556, 'fair', BLUE, NAVY, 'pony', 1, legs='step', yaw=.5, R=(112, -366), kinds=('rest', 'none'), rot=-12, long=(64, 62), mouth='open') + g(0) + icon('red-apple', 394, 148, 82) + g(1))