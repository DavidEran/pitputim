"""Pictures of things from Noto Emoji by Google (Apache License 2.0, see public/NOTICE.txt). noto.json holds only the ones in use."""
import json, os, re
from lib import *

ICONS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'noto.json')))
used = 0
def icon(name, x=300, y=300, size=430, rot=0, flip=1, view='0 0 128 128', colors={}):
    """The picture `name` with its middle on (x, y). `view` shows a part of it, and `colors` swaps some."""
    global used; used += 1; b = ICONS[name]
    for i in re.findall(r'id="([^"]+)"', b): b = re.sub(r'(id="|#)' + re.escape(i) + r'(?=["\)])', rf'\g<1>n{used}{i}', b)
    for a, c in colors.items(): b = b.replace(a, c)
    u, v, w, h = map(float, view.split()); s = size / max(w, h)
    if view != '0 0 128 128': b = inside(f'M{u} {v}h{w}v{h}h{-w}Z', b)
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s * flip:.4f} {s:.4f}) translate({-u - w / 2:g} {-v - h / 2:g})">{b}</g>'

SKY = lambda: rc(0, 0, 600, 600, 0, grad([(0, '#BFE0F1'), (1, '#EEF7FB')]))
NIGHT = lambda: rc(0, 0, 600, 600, 0, grad([(0, '#1D2B57'), (1, '#3F5290')]))
SEA = lambda: rc(0, 0, 600, 600, 0, grad([(0, '#D9EEF7'), (1, '#8FC6DF')]))
ROAD = lambda: rc(0, 0, 600, 600, 0, '#F2F4F2') + rc(0, 470, 600, 130, 0, '#D9D5CC')
GRASS = lambda y=490: rc(0, 0, 600, 600, 0, grad([(0, '#CFE7F2'), (1, '#F4F8F5')])) + p(f'M0 {y}Q300 {y-20} 600 {y}V600H0Z', grad([(0, '#9CC46F'), (1, '#7BAA54')]))
STORM = lambda: rc(0, 0, 600, 600, 0, grad([(0, '#7F9BB3'), (1, '#C3D3DF')]))
PALE = lambda: rc(0, 0, 600, 600, 0, '#DDEDF3')
BACK = {'plain': lambda: '', 'sky': SKY, 'night': NIGHT, 'sea': SEA, 'road': ROAD, 'grass': GRASS, 'pale': PALE, 'storm': STORM}

def thing(name, back='plain', size=430, x=300, y=296, rot=0, ground=True, flip=1, **more):
    """One thing on a plain background, with a soft shadow if it stands on something."""
    if back == 'road': y = 470 + 40 - size * .47
    sh = shadow(x, y + size * .475, size * .36, 12) if ground else ''
    return svg(BACK[back]() + sh + icon(name, x, y, size, rot, flip, **more))
