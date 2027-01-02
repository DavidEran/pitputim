"""People, in scenes. Each has a look of its own, so two of them can stand in one picture."""
import lib
from kid import *
from noto import *

def person(name, draw):
    """Draws somebody with the skin and hair of LOOKS[name], without touching the others in the picture."""
    keep = lib.defs; lib.defs = ''; body = draw(); new = lib.defs
    for a, b in LOOKS[name].items(): body = body.replace(a, '@' + b[1:]); new = new.replace(a, '@' + b[1:])
    lib.defs = keep + new.replace('@', '#'); return body.replace('@', '#')

import re
_n = 0
def art(draw):
    """What a card shows, without its background, for use in another picture."""
    global _n; _n += 1; keep, g = lib.defs, lib.gid; s = draw(); lib.gid = g
    d, b = re.search(r'</filter></?defs>|</filter>(?!<filter)(.*?)</defs>', s, re.S).group(1) or '', s.split('</defs>', 1)[1].split('/>', 1)[1].rsplit('</svg>', 1)[0]
    f = lambda t: re.sub(r'(id="|#)g(\d+)(?=["\)])', rf'\1q{_n}g\2', t)
    lib.defs = keep + f(d); return f(b)
def tinted(body_, colors):
    """The same picture in other colors, without touching the others."""
    keep = lib.defs; lib.defs = ''; b = body_(); new = lib.defs
    for x, y in colors.items(): b, new = b.replace(x, '@' + y[1:]), new.replace(x, '@' + y[1:])
    lib.defs = keep + new.replace('@', '#'); return b.replace('@', '#')
def faded(b, on=True): return f'<g opacity=".25">{b}</g>' if on else b

# ---------- a figure ----------
SHOE = '#C4483E'
WHITE = ('#FFFFFF', '#E6EBF0', '#B4BECA')
def fig(x, y, look='brown', C=BLUE, P=NAVY, hair='short', s=1, face=1, L=None, R=None, legs='stand', mouth='smile', eyes='open', brow='', yaw=0, rot=0, lean=0, shoe=SHOE, held='', over='', grown=False, kinds=('open', 'open'), hangs=(None, None), bend=(1, 1), long=(58, 54), skirt=None, shorts=False, swing=0, wear='', hat='', boots=None):
    """Somebody who stands on (x, y), 470 high at s=1 and facing right unless `face` is -1. L and R are where the wrists
    go, measured from the feet, and an arm without a place hangs down. `held` is in the hands, and `over` in front of them. `wear` lies on the shirt, and `hat` is measured from the middle of the head."""
    def draw():
        w = 40 - 5 * abs(yaw); b = Body((0, -217), lean, w); h = other['hair']
        if grown: other['hair'] = None
        o = ''
        def one(i):
            t, m = (L, R)[i], (-1, 1)[i]; far = yaw > .3 and i == 1; at = b.at(104, m * (w - 6) * (1 if yaw < .3 else .55))
            # Seen from the side, the far arm swings forward a little. Straight down it would only be a thin line next to the shirt.
            if t is False: return ''  # `over` draws it
            if t is None and legs == 'walk': return arm(at, 62, 34, C, 'rest', -1, back=True)[0] if far else arm(at, 112, 98, C, 'rest')[0]
            if t is None: return arm(at, 66, 54, C, back=True, flip=-1)[0] if far else arm(at, 90 - m * 9, 90 - m * 2, C, flip=-m)[0]
            return reach(at, t, C, bend[i], kinds[i], *long, hang=hangs[i], back=far, flip=m if kinds[i] == 'open' else 1)
        if legs == 'stand':
            for m in (-1, 1): o += (p(limb([(m * 19, -223, 20), (m * 20, -135, 15), (m * 20, -40, 11)]), SK) + p(tube([(m * 19, -223, 25), (m * 20, -150, 23)]), P[0 if m < 0 else 1]) if shorts or skirt else p(tube([(m * 15, -223, 21), (m * 19, -135, 18), (m * 20, -35, 14)]), P[0 if m < 0 else 1])) + front_shoe(m * 21, -15, shoe)
        if legs == 'walk': o += leg(b.at(-6, 10), 64, 82, P, shoe, -10, back=True) + b.neck() + leg(b.at(-6, -8), 108, 128, P, shoe, 42)
        if legs == 'step': o += leg(b.at(-6, 10), 78, 90, P, shoe, 0, back=True) + b.neck() + leg(b.at(-6, -8), 102, 96, P, shoe, 0)
        if boots and legs == 'stand': o += ''.join(boot(m * 21, 0, boots) for m in (-1, 1))
        if yaw > .3: o = one(1) + o
        o += b.hips(P) + b.neck() + b.shirt(C)
        if skirt: d = spl([(*b.at(14, -w * .96), 'c'), (*b.at(14, w * .96), 'c'), (w + 22, -128, 'c'), (0, -120), (-w - 22, -128, 'c')]); o += p(d, grad([(0, skirt[0]), (1, skirt[1])]))
        H, z = b.at(b.n + 58, 4 * yaw), .95 * (.88 if grown else 1)
        o += wear + head(*H, z, rot, yaw, hair, mouth, eyes, swing, brow) + (grp(hat, f'translate({H[0]:.1f} {H[1]:.1f}) rotate({rot}) scale({z:.3f})') if hat else '') + held + one(0) + ('' if yaw > .3 else one(1)) + over
        other['hair'] = h; return o
    return grp(person(NEXT_LOOK[look] if other['hair'] and not grown else look, draw), f'translate({x} {y}) scale({s * face} {s})')

def boot(x, y, c, k=1):
    """A rubber boot from the front."""
    return grp(p(spl([(-17, -74, 'c'), (17, -74, 'c'), (16, -30), (22, -8), (21, 3, 'c'), (-21, 3, 'c'), (-22, -8), (-16, -30)]), c[0]) + rc(-19, -80, 38, 13, 6, c[1]) + rc(-23, -2, 46, 8, 4, c[1]) + ln('M-9 -60V-30', '#fff', 4, .55), f'translate({x} {y}) scale({k} 1)')

def note(x, y, size, rot, color, one=False):
    """Music, in any color."""
    name = 'musical-note' if one else 'musical-notes'; return icon(name, x, y, size, rot, colors={c: color for c in set(re.findall('#[0-9a-fA-F]{6}', ICONS[name]))})
def notes(*Q): return ''.join(note(*q, one=i % 2 == 1) for i, q in enumerate(Q))

# ---------- actions ----------
def face(C, bg, hair, look_, mouth, eyes, extra='', back='', rot=0, yaw=0, brow='', L=None, R=None, kinds=('fist', 'fist'), hangs=(None, None), bend=None, held='', lens=(54, 52)):
    """From the chest up, and large."""
    b = Body((112, 232), 0, 41); H = b.at(b.n + 60, yaw * 4)
    # A hand near the face has its elbow outside, and so has a hand on the hip.
    bend = bend or [(-1, 1)[i] * (1 if (L, R)[i] and (L, R)[i][1] < 130 else -1) for i in (0, 1)]
    a = lambda i: arm(b.at(104, (-34, 34)[i]), *((100, 94), (80, 86))[i], C)[0] if (L, R)[i] is None else reach(b.at(104, (-34, 34)[i]), (L, R)[i], C, bend[i], kinds[i], *lens, hang=hangs[i], flip=1 if i else -1)
    return svg(look(look_, closeup(back + b.neck() + b.shirt(C) + head(*H, 1, rot, yaw, hair, mouth, eyes, 0, brow) + held + a(0) + a(1) + extra, bg)))

def look_():
    b = Body((158, 430), 0, 41, 200); H = b.at(b.n + 60); C = YELLOW; x, y = H[0] + 20, H[1] + 4; h = (x + 43, y + 47); back, front = grip(*h, -42, 1, .95)
    lens = el(x, y, 26, 26, '#DFF1F8') + el(x, y + 2, 12, 14.5, '#2A1810') + el(x + 4, y - 4, 4.2, 4.8, '#fff') + f'<circle cx="{x}" cy="{y}" r="26" fill="none" stroke="#C4483E" stroke-width="7.5"/>' + ln(f'M{x + 20} {y + 21}L{x + 54} {y + 59}', '#8E2E28', 11)
    body = b.neck() + b.shirt(C) + head(*H, 1.04, 0, 0, 'short', 'o', 'open', brow='up') + arm(b.at(b.n - 18, -34), 100, 94, C)[0]
    return svg(look('deep', rc(0, 0, 600, 600, 0, '#EAF1F8') + grp(body + bare_arm(b.at(b.n - 19, 35), (h[0] + 10, h[1] + 8), C, 1, 58, 54, over=True) + back + lens + front, 'scale(1.86) translate(0 -84)')))

def wave_hello():
    o = FLOOR_() + shadow(290, 540, 100, 10) + lines('M420 96Q446 112 452 142', 'M452 76Q484 98 490 138')
    return svg(o + fig(290, 548, 'brown', ORANGE, NAVY, 'short', 1.06, R=(86, -412), mouth='open', hangs=(None, -72)))
def dance():
    b = Body((296, 318), 6, 38); C, P = PINK, TEAL; H = b.at(b.n + 58)
    o = FLOOR_('#F6EAF3') + shadow(300, 548, 110, 10) + notes((92, 130, 110, -10, '#8E55C8'), (498, 110, 96, 12, '#2F7FD6'), (70, 330, 74, 8, '#43A653'), (520, 300, 80, -8, '#F08A3C'))
    return svg(o + person('dark-hair' if not other['hair'] else 'tan', lambda: leg(b.at(-6, 14), 40, 128, P, SHOE, 30, back=True) + b.neck() + leg(b.at(-6, -14), 96, 90, P, SHOE, 180, -1) + b.hips(P) + b.shirt(C) + head(*H, .95, 10, .2, 'long', 'laugh', 'happy') + arm(b.at(104, -32), 228, 262, C, flip=-1)[0] + arm(b.at(104, 32), -12, -66, C)[0]))
def give():
    return svg(FLOOR_() + shadow(180, 542, 90, 9) + shadow(430, 542, 90, 9) + fig(430, 546, 'fair' if not other['hair'] else 'deep', YELLOW, TEAL, 'short', .96, -1, legs='step', yaw=.5, L=(92, -262), R=(84, -280), mouth='open', hangs=(-10, None)) + icon('wrapped-gift', 300, 266, 104) + fig(172, 546, 'dark-hair', RED, NAVY, 'pony', .96, legs='step', yaw=.55, L=(106, -252), R=(96, -272), hangs=(-8, None), long=(64, 60)))
def seated(b, C, P, yaw=.55, hair='pigtails', up=8, down=70, mouth='smile', rot=0, hands=None, l1=60, l2=56):
    """Sits with the legs to the right, on something that is drawn elsewhere."""
    o = leg(b.at(0, 12), up, down, P, SHOE, down - 88, back=True) + (reach(b.at(104, 20), hands[1], C, 1, 'fist', l1, l2, back=True) if hands else '') + b.neck() + leg(b.at(0, 0), up + 6, down + 4, P, SHOE, down - 88) + b.shirt(C) + head(*b.at(b.n + 58, 4), .95, rot, yaw, hair, mouth)
    return o + (reach(b.at(103, -18), hands[0], C, 1, 'fist', l1, l2) if hands else '')
def wake():
    o = rc(0, 0, 600, 600, 0, '#FBF0D6') + rc(396, 40, 166, 166, 6, '#fff') + rc(408, 52, 142, 142, 0, grad([(0, '#BFE0F1'), (1, '#EEF7FB')])) + icon('sun', 480, 122, 104)
    w = WOOD_(); o += rc(60, 150, 330, 290, 26, w) + rc(40, 140, 30, 450, 12, w) + rc(380, 140, 30, 450, 12, w) + rc(70, 300, 310, 300, 20, '#EDF1F7') + p(spl([(92, 270), (226, 250), (358, 270), (364, 350), (226, 372), (88, 350)]), '#fff', 'stroke="#D3DCEB" stroke-width="3"')
    b = Body((225, 456), 0, 44); C = ('#8FA8DC', '#6A84BE', '#4A6296')
    o += person('dark-hair' if not other['hair'] else 'tan', lambda: arm(b.at(106, -36), 214, 244, C, 'fist')[0] + arm(b.at(106, 36), -34, -64, C, 'fist')[0] + b.neck() + b.shirt(C) + head(*b.at(b.n + 58), 1.02, 0, 0, 'short', 'yawn', 'happy'))
    bl = spl([(54, 440, 'c'), (140, 428), (225, 436), (310, 428), (396, 440, 'c'), (402, 610, 'c'), (48, 610, 'c')]); return svg(o + p(bl, grad([(0, '#5C9C8C'), (1, '#33705F')])) + inside(bl, ''.join(ln(spl([(40, y), (140, y - 10), (225, y - 2), (310, y - 10), (410, y)], False), '#A9D3C5', 7, .55) for y in (494, 536, 578))) + p(spl([(54, 428, 'c'), (225, 420), (396, 428, 'c'), (398, 466, 'c'), (225, 462), (52, 466, 'c')]), '#fff', 'stroke="#DCE3EE" stroke-width="2"'))
def play_music():
    o = FLOOR_('#F4EFE4') + shadow(300, 546, 110, 10) + notes((96, 120, 100, -10, '#8E55C8'), (506, 130, 90, 12, '#2F7FD6'), (520, 330, 70, -6, '#43A653'))
    return svg(o + fig(300, 552, 'brown', GREEN, NAVY, 'short', 1.08, mouth='open', eyes='happy', held=icon('guitar', 6, -226, 236, 8), L=(-62, -236), R=(74, -286), kinds=('open', 'fist'), hangs=(20, -60)))

# ---------- feelings ----------
def fist(x, y, ang=0, flip=1, s=1):
    """A closed hand in front of a face or a shirt. Its edge keeps it from melting into the skin behind it."""
    k = ''.join(grip(0, 0, 0, flip, 1, 4, False)); edge = re.sub(r'(fill|stroke)="[^"]*"', lambda m: m[0] if m[1] == 'fill' and 'none' in m[0] else f'{m[1]}="{SD}"', k)
    return grp(''.join(grp(edge, f'translate({u} {v})') for u, v in ((-1.8, 0), (1.8, 0), (0, -1.8), (0, 1.8))) + k, f'translate({x} {y}) rotate({ang}) scale({s})')
def happy(): return face(YELLOW, '#FDF3D3', 'short', 'brown', 'laugh', 'happy', back=''.join(ln(q, '#F4BE2E', 5) for q in ('M10 20L-4 10', 'M4 46L-12 43', 'M214 20L228 10', 'M220 46L236 43')))
def sad():
    return face(BLUE, '#DCE5EE', 'long', 'dark-hair', 'sad', 'open', brow='sad', rot=6, extra=p('M89 74Q80 88 89 95Q99 88 89 74Z', '#6FB7DE', 'stroke="#fff" stroke-width="1.6"'))
def angry():
    puff = ''.join(ln(q, '#C4483E', 5) for q in ('M12 20L-4 8', 'M4 44L-16 40', 'M212 20L228 8', 'M220 44L240 40'))
    return face(RED, '#FBDCD3', 'short', 'fair', 'grit', 'open', brow='angry', back=puff, L=(68, 194), R=(156, 194), hangs=(20, 160))
def scared():
    """Both fists under the chin, and the shoulders drawn up."""
    b = Body((112, 236), 0, 40); H = b.at(b.n + 56); C = GREEN; o = ''.join(ln(q, '#7F93AE', 4.5) for q in ('M8 34Q16 46 8 58Q0 70 8 82', 'M216 34Q208 46 216 58Q224 70 216 82'))
    o += b.neck() + b.shirt(C) + head(*H, 1, 0, 0, 'short', 'grit', 'wide', brow='sad')
    for m in (-1, 1): o += bare_arm(b.at(106, m * 34), (112 + m * 22, H[1] + 84), C, -m, 54, 48, over=True) + fist(112 + m * 14, H[1] + 76, m * 8, m, .92)
    return svg(look('deep', closeup(o, '#D8DEEC')))
def surprised():
    """The hands fly up next to the face."""
    b = Body((112, 232), 0, 40); H = b.at(b.n + 60); C = PURPLE; o = ''.join(ln(q, '#F4BE2E', 5) for q in ('M112 -24V-37', 'M66 -14L58 -26', 'M158 -14L166 -26')) + b.neck() + b.shirt(C)
    for m in (-1, 1): o += bare_arm(b.at(103, m * 34), (112 + m * 78, H[1] + 64), C, m, 56, 54, over=True) + grp(hand(0, 0, 0, 'open', m), f'translate({112 + m * 79} {H[1] + 60}) rotate({-90 + m * 14}) scale(1.2)')
    return svg(look('tan', closeup(o + head(*H, 1, 0, 0, 'long', 'o', 'wide', brow='up'), '#FCEFD9')))
def tired():
    """A yawn, a fist that rubs an eye, and a teddy bear for the night."""
    from adjectives import teddy
    b = Body((112, 232), 0, 40); H = b.at(b.n + 60); C = TEAL; x, y = H[0] + 22, H[1] + 4; w = (100, 222)
    o = b.neck() + b.shirt(C) + head(*H, 1, 5, 0, 'short', 'yawn', 'tired') + teddy(118, 274, .29) + bare_arm(b.at(104, -34), w, C, 1, 54, 52, over=True) + grp(hand(0, 0, 0, 'open', -1), f'translate({w[0]} {w[1]}) rotate(18) scale(1.05)')
    return svg(look('dark-hair', closeup(o + bare_arm(b.at(103, 34), (x + 15, y + 8), C, 1, 56, 56, over=True) + fist(x, y, 24, 1, .92), '#D9DFF0')))
def sick():
    b = Body((250, 560), 0, 56, 160); H = (250, 322); C = ('#9CCBE8', '#6FA3C4', '#4A7A99')
    o = rc(0, 0, 600, 600, 0, '#E4EDF2') + rc(36, 120, 428, 420, 30, WOOD_()) + rc(14, 96, 34, 520, 14, WOOD_()) + rc(452, 96, 34, 520, 14, WOOD_()) + p(spl([(72, 250), (100, 196), (250, 176), (400, 196), (430, 250), (428, 400), (250, 430), (74, 400)]), '#fff', 'stroke="#D3DCEB" stroke-width="3"')
    def kid_():
        cheeks = ''.join(el(H[0] + m * 42, H[1] + 34, 25, 17, '#E0665A', 'opacity=".45"') for m in (-1, 1))
        return b.neck() + b.shirt(C) + head(*H, 1.5, 5, 0, 'short', 'flat', 'tired', 0, 'sad') + cheeks
    o += person('fair' if not other['hair'] else 'brown', kid_)
    o += grp(rc(-6, -5, 104, 13, 6.5, '#fff', 'stroke="#8FA3B0" stroke-width="2.4"') + rc(48, -1.5, 46, 6, 3, '#D9473A'), f'translate({H[0] + 8} {H[1] + 52}) rotate(20)') + grp(rc(-82, -18, 164, 40, 13, '#BFE3F2', 'stroke="#8FC0D6" stroke-width="2"') + ln('M-68 -5H44', '#fff', 7, .7), f'translate({H[0] + 4} {H[1] - 54}) rotate(5)')
    bl = spl([(4, 500, 'c'), (250, 484), (496, 500, 'c'), (504, 620, 'c'), (-4, 620, 'c')])
    return svg(o + p(bl, grad([(0, '#A98BC9'), (1, '#7E5FA6')])) + p(spl([(4, 474, 'c'), (250, 460), (496, 474, 'c'), (498, 524, 'c'), (250, 512), (2, 524, 'c')]), '#fff', 'stroke="#DCE3EE" stroke-width="2"') + rc(506, 440, 130, 190, 8, WOOD_()) + icon('teacup-without-handle', 552, 396, 92))
ORANGE = ('#F2A04E', '#D97F2A', '#9E571A')
PINK = ('#EE8FB2', '#CF6490', '#9A3F66')
def FLOOR_(wall='#F4EFE4', y=490): return rc(0, 0, 600, 600, 0, wall) + rc(0, y, 600, 600 - y, 0, '#D9BC95') + rc(0, y - 2, 600, 4, 0, '#000', 'opacity=".12"')
def WOOD_(): return grad([(0, '#C98F55'), (1, '#A06C3B')])
def lines(*Q, c='#8FA9B8', w=6): return ''.join(ln(q, c, w, .85) for q in Q)
def desk(body, front, s=1.42, y=372, ty=-120):
    t = rc(-60, y, 760, 320, 0, grad([(0, '#E6BB85'), (1, '#CF9A60')])) + rc(-60, y - 2, 760, 5, 0, '#B98352')
    return rc(0, 0, 600, 600, 0, '#F4EFE4') + grp(body + t + front, f'translate({300 - 300 * s} {ty}) scale({s})')
def closeup(body, bg, s=2.1, y=95): return rc(0, 0, 600, 600, 0, bg) + grp(body, f'translate({300 - 112 * s:g} {y}) scale({s})')
# noto: musical-note musical-notes birthday-cake teacup-without-handle
