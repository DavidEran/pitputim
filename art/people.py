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
def fig(x, y, look='brown', C=BLUE, P=NAVY, hair='short', s=1, face=1, L=None, R=None, legs='stand', mouth='smile', eyes='open', brow='', yaw=0, rot=0, lean=0, shoe=SHOE, held='', over='', grown=False, kinds=('open', 'open'), hangs=(None, None), bend=(1, 1), long=(58, 54), skirt=None, shorts=False, swing=0):
    """Somebody who stands on (x, y), 470 high at s=1 and facing right unless `face` is -1. L and R are where the wrists
    go, measured from the feet, and an arm without a place hangs down. `held` is in the hands, and `over` in front of them."""
    def draw():
        w = 40 - 5 * abs(yaw); b = Body((0, -217), lean, w); h = other['hair']
        if grown: other['hair'] = None
        o = ''
        def one(i):
            t, m = (L, R)[i], (-1, 1)[i]; far = yaw > .3 and i == 1; at = b.at(104, m * (w - 6) * (1 if yaw < .3 else .55))
            # Seen from the side, the far arm swings forward a little. Straight down it would only be a thin line next to the shirt.
            if t is None: return arm(at, 64, 50, C, back=True)[0] if far else arm(at, 90 - m * 9, 90 - m * 3, C, flip=m)[0]
            return reach(at, t, C, bend[i], kinds[i], *long, hang=hangs[i], back=far, flip=m if kinds[i] == 'open' else 1)
        if legs == 'stand':
            for m in (-1, 1): o += (p(limb([(m * 19, -223, 20), (m * 20, -135, 15), (m * 20, -40, 11)]), SK) + p(tube([(m * 19, -223, 25), (m * 20, -150, 23)]), P[0 if m < 0 else 1]) if shorts or skirt else p(tube([(m * 15, -223, 21), (m * 19, -135, 18), (m * 20, -35, 14)]), P[0 if m < 0 else 1])) + front_shoe(m * 21, -15, shoe)
        if legs == 'walk': o += leg(b.at(-6, 10), 64, 82, P, shoe, -10, back=True) + b.neck() + leg(b.at(-6, -8), 108, 128, P, shoe, 42)
        if legs == 'step': o += leg(b.at(-6, 10), 78, 90, P, shoe, 0, back=True) + b.neck() + leg(b.at(-6, -8), 102, 96, P, shoe, 0)
        if yaw > .3: o = one(1) + o
        o += b.hips(P) + b.neck() + b.shirt(C)
        if skirt: d = spl([(*b.at(14, -w * .96), 'c'), (*b.at(14, w * .96), 'c'), (w + 22, -128, 'c'), (0, -120), (-w - 22, -128, 'c')]); o += p(d, grad([(0, skirt[0]), (1, skirt[1])]))
        o += head(*b.at(b.n + 58, 4 * yaw), .95 * (.88 if grown else 1), rot, yaw, hair, mouth, eyes, swing, brow) + held + one(0) + ('' if yaw > .3 else one(1)) + over
        other['hair'] = h; return o
    return grp(person(NEXT_LOOK[look] if other['hair'] and not grown else look, draw), f'translate({x} {y}) scale({s * face} {s})')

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
    ex, ey = 131, 55; g = el(ex, ey, 25, 25, '#DFF1F8') + el(ex, ey + 2, 11.5, 14, '#2A1810') + el(ex + 4, ey - 4, 4, 4.6, '#fff') + f'<circle cx="{ex}" cy="{ey}" r="25" fill="none" stroke="#C4483E" stroke-width="7"/>' + ln(f'M{ex + 18} {ey + 19}L{ex + 38} {ey + 42}', '#8E2E28', 10)
    return face(YELLOW, '#EAF1F8', 'short', 'deep', 'o', 'open', R=(178, 116), hangs=(None, -130), held=g, brow='up')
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
def happy(): return face(YELLOW, '#FDF3D3', 'short', 'brown', 'open', 'happy', back=icon('sun', 206, 18, 54))
def sad():
    return face(BLUE, '#DCE5EE', 'long', 'dark-hair', 'sad', 'open', brow='sad', rot=6, extra=p('M88 76Q82 86 88 91Q95 86 88 76Z', '#6FB7DE') + p('M90 98Q83 110 90 116Q98 110 90 98Z', '#6FB7DE'))
def angry():
    puff = ''.join(ln(q, '#C4483E', 5) for q in ('M30 22L16 10', 'M22 42L4 38', 'M196 22L210 10', 'M204 42L222 38'))
    return face(RED, '#FBDCD3', 'short', 'fair', 'grit', 'open', brow='angry', back=puff, L=(68, 194), R=(156, 194), hangs=(20, 160))
def scared():
    return face(GREEN, '#D8DEEC', 'short', 'deep', 'grit', 'wide', brow='sad', L=(95, 146), R=(129, 146), kinds=('fist', 'fist'), hangs=(-64, -116), lens=(56, 66), back=''.join(ln(q, '#7F93AE', 4.5) for q in ('M28 30Q36 42 28 54Q20 66 28 78', 'M198 30Q190 42 198 54Q206 66 198 78')))
def surprised():
    return face(PURPLE, '#FCEFD9', 'pigtails', 'tan', 'o', 'wide', brow='up', L=(70, 98), R=(154, 98), kinds=('open', 'open'), hangs=(-80, -100), lens=(54, 80), back=''.join(ln(q, '#F4BE2E', 5) for q in ('M112 -34V-50', 'M58 -18L46 -32', 'M166 -18L178 -32')))
def tired():
    return face(TEAL, '#D9DFF0', 'short', 'dark-hair', 'yawn', 'tired', rot=8, R=(154, 100), kinds=('fist', 'open'), hangs=(None, -112), lens=(54, 78), back=icon('zzz', 200, 20, 60))
def sick():
    b = Body((225, 470), 0, 44); C = ('#9CCBE8', '#6FA3C4', '#4A7A99')
    o = rc(0, 0, 600, 600, 0, '#E4EDF2') + rc(70, 250, 310, 350, 20, '#EDF1F7') + p(spl([(72, 236), (226, 206), (378, 236), (390, 330), (226, 372), (62, 330)]), '#fff', 'stroke="#D3DCEB" stroke-width="3"')
    o += person('fair' if not other['hair'] else 'brown', lambda: b.neck() + b.shirt(C) + head(*b.at(b.n + 56, 2), 1.16, 6, 0, 'short', 'flat', 'tired', 0, 'sad') + el(190, 322, 22, 15, '#E0665A', 'opacity=".45"') + el(262, 328, 22, 15, '#E0665A', 'opacity=".45"'))
    o += grp(rc(-5, -4, 84, 10, 5, '#fff', 'stroke="#AEBBC4" stroke-width="2"') + rc(40, -1, 36, 4, 2, '#D9473A'), 'translate(238 346) rotate(18)') + grp(rc(-66, -14, 132, 30, 10, '#BFE3F2') + ln('M-56 -4H40', '#fff', 5, .7), 'translate(228 240) rotate(6)')
    bl = spl([(40, 460, 'c'), (225, 446), (410, 460, 'c'), (420, 610, 'c'), (30, 610, 'c')]); return svg(o + p(bl, grad([(0, '#A98BC9'), (1, '#7E5FA6')])) + p(spl([(40, 444, 'c'), (225, 432), (410, 444, 'c'), (412, 486, 'c'), (225, 476), (38, 486, 'c')]), '#fff', 'stroke="#DCE3EE" stroke-width="2"') + rc(440, 410, 150, 190, 8, WOOD_()) + icon('teacup-without-handle', 480, 372, 84) + icon('pill', 552, 388, 54) + icon('thermometer', 520, 280, 0.1))

ORANGE = ('#F2A04E', '#D97F2A', '#9E571A')
PINK = ('#EE8FB2', '#CF6490', '#9A3F66')
def FLOOR_(wall='#F4EFE4', y=490): return rc(0, 0, 600, 600, 0, wall) + rc(0, y, 600, 600 - y, 0, '#D9BC95') + rc(0, y - 2, 600, 4, 0, '#000', 'opacity=".12"')
def WOOD_(): return grad([(0, '#C98F55'), (1, '#A06C3B')])
def lines(*Q, c='#8FA9B8', w=6): return ''.join(ln(q, c, w, .85) for q in Q)
def desk(body, front, s=1.42, y=372, ty=-120):
    t = rc(-60, y, 760, 320, 0, grad([(0, '#E6BB85'), (1, '#CF9A60')])) + rc(-60, y - 2, 760, 5, 0, '#B98352')
    return rc(0, 0, 600, 600, 0, '#F4EFE4') + grp(body + t + front, f'translate({300 - 300 * s} {ty}) scale({s})')
def closeup(body, bg, s=2.1, y=95): return rc(0, 0, 600, 600, 0, bg) + grp(body, f'translate({300 - 112 * s:g} {y}) scale({s})')
# noto: musical-note musical-notes birthday-cake zzz teacup-without-handle pill thermometer
