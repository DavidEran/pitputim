"""Draws the card pictures and the pages of the album: python3 art/draw.py [name ...] writes one SVG per card to art/cards/, and one per place to art/places/."""
import json, os, re, sys
import actions, adjectives, beasts, body, contrasts, doing, folk, kid, nouns, people, places, sentences, stories, things
import noto
from noto import thing

HERE = os.path.dirname(os.path.abspath(__file__))
# The hair of the second child of a verb or a feeling: a pony tail, unless it is here.
GIRL_HAIR = {'opening': 'pigtails', 'closing': 'pigtails', 'fall': 'pigtails', 'catch': 'pigtails', 'sleep': 'long', 'laugh': 'long', 'dress': 'bunches', 'stand': 'pigtails', 'jump': 'pigtails', 'build': 'pigtails', 'shower': 'pigtails',
             'write': 'long', 'slide': 'long', 'pet': 'pigtails', 'hide': 'pigtails', 'play_music': 'long', 'wake': 'long', 'listen': 'long', 'carry': 'pigtails', 'angry': 'pigtails', 'tired': 'long', 'sick': 'long'}

def find(name):
    """What draws the card `name`: a line of the table, a story, a sentence, or a function that may end in _."""
    if name in things.NOTO: return lambda: thing(things.NOTO[name][0], **things.NOTO[name][1])
    for grid in (sentences.GRID, stories.GRID):
        if name in grid: return grid[name]
    for m in (things, contrasts, doing, folk, beasts, people, nouns, body, adjectives, actions):
        for f in (name + '_', name):
            if getattr(getattr(m, f, None), '__module__', '') == m.__name__: return getattr(m, f)

def save(folder, name, svg):
    # A hundredth of a unit is far less than a pixel on any screen.
    svg = re.sub(r' d="[^"]*"', lambda m: re.sub(r'(\.\d\d)\d+', r'\1', m[0]), svg)
    with open(os.path.join(HERE, folder, name + '.svg'), 'w') as f: f.write(svg)

if __name__ == '__main__':
    only = set(sys.argv[1:])
    for card in json.load(open(os.path.join(HERE, 'cards.json'), encoding='utf8')):
        name = card['id']
        # A sentence can use the picture of a verb.
        if (only and name not in only) or 'picture' in card: continue
        # One function draws both forms of a verb. The second form has its own card, such as eat_m.
        base = card.get('verb', name)
        kid.other['hair'] = None if base == name else 'short' if card['form'] == 'm' else GIRL_HAIR.get(base, 'pony')
        draw = find(base)
        noto.used = people._n = 0  # The names inside a picture don't depend on what was drawn before it.
        if not draw: print('not drawn yet:', name); continue
        kid.drawn.clear()
        save('cards', name, draw())
        # The name says "ילד" or "ילדה", so the picture has to show one.
        if 'form' in card and ({'short'} == set(kid.drawn)) != (card['form'] == 'm'): sys.exit(f'{name} shows the wrong child: {kid.drawn}')
    for place in places.ALL:
        if not only or place.__name__ in only: save('places', place.__name__, place())
