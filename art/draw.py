"""Draws the card pictures: python3 art/draw.py [name ...] writes one SVG per word to art/cards/."""
import json, os, sys
import actions, adjectives, body, kid, nouns

HERE = os.path.dirname(os.path.abspath(__file__))
cards = json.load(open(os.path.join(HERE, 'cards.json'), encoding='utf8'))
only = set(sys.argv[1:])
GIRL_HAIR = {'opening': 'pigtails', 'closing': 'pigtails', 'fall': 'pigtails', 'catch': 'bunches', 'sleep': 'long', 'laugh': 'long', 'dress': 'bunches', 'stand': 'pigtails', 'jump': 'pigtails', 'build': 'pigtails', 'shower': 'pigtails'}
for card in cards:
    name = card['id']
    if only and name not in only:
        continue
    # One function draws both forms of a verb. The second form has its own card, such as eat_m.
    base = card.get('verb', name)
    kid.other['hair'] = None if base == name else 'short' if card['form'] == 'm' else GIRL_HAIR.get(base, 'pony')
    draw = next((getattr(m, f) for m in (nouns, body, adjectives, actions) for f in (base + "_", base) if hasattr(m, f)), None)
    if draw is None:
        print('not drawn yet:', name)
        continue
    with open(os.path.join(HERE, 'cards', name + '.svg'), 'w') as f:
        f.write(draw())
