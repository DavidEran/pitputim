"""Copies the pictures that are in use from the npm package @iconify-json/noto: python3 art/pick.py <icons.json>
The ones for the cards go into noto.json, and every sticker of the album into a file of its own."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
names = set()
for f in ('things.py', 'people.py', 'stories.py', 'sentences.py', 'feelings.py', 'contrasts.py', 'actions.py', 'places.py'):
    if os.path.exists(os.path.join(HERE, f)):
        s = open(os.path.join(HERE, f), encoding='utf8').read()
        names |= set(re.findall(r"(?:icon|thing)\('([a-z0-9-]+)'", s)) | set(re.findall(r"': \('([a-z0-9-]+)', ", s)) | set(re.findall(r"# noto: (.*)", s) and ' '.join(re.findall(r"# noto: (.*)", s)).split())
icons = json.load(open(sys.argv[1]))['icons']
lost = sorted(n for n in names if n not in icons)
if lost: print('not in Noto:', *lost)
json.dump({n: icons[n]['body'] for n in sorted(names) if n in icons}, open(os.path.join(HERE, 'noto.json'), 'w'), ensure_ascii=False, separators=(',', ':'), indent=0)
print(len(names) - len(lost), 'pictures')

album = json.load(open(os.path.join(HERE, 'places.json'), encoding='utf8'))
stickers = sorted({s for place in album['places'] for s in place['stickers']})
os.makedirs(os.path.join(HERE, 'stickers'), exist_ok=True)
for s in stickers:
    name = album['icons'].get(s, s)
    if name not in icons: print('not in Noto:', name); continue
    with open(os.path.join(HERE, 'stickers', s + '.svg'), 'w') as f: f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">{icons[name]["body"]}</svg>')
print(len(stickers), 'stickers')
