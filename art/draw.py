"""Draws the card pictures: python3 art/draw.py [name ...] writes one SVG per word to art/cards/."""
import json, os, sys
import actions, adjectives, nouns

HERE = os.path.dirname(os.path.abspath(__file__))
cards = json.load(open(os.path.join(HERE, 'cards.json'), encoding='utf8'))
only = set(sys.argv[1:])
for card in cards:
    name = card['id']
    if only and name not in only:
        continue
    draw = next((getattr(m, f) for m in (nouns, adjectives, actions) for f in (name, name + "_") if hasattr(m, f)), None)
    if draw is None:
        print('not drawn yet:', name)
        continue
    with open(os.path.join(HERE, 'cards', name + '.svg'), 'w') as f:
        f.write(draw())
