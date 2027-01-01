"""Copies the pictures that are in use from the npm package @iconify-json/noto: python3 art/pick.py <icons.json>"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
names = set()
for f in ('things.py', 'people.py', 'stories.py', 'sentences.py', 'feelings.py', 'contrasts.py', 'actions.py'):
    if os.path.exists(os.path.join(HERE, f)):
        s = open(os.path.join(HERE, f), encoding='utf8').read()
        names |= set(re.findall(r"(?:icon|thing)\('([a-z0-9-]+)'", s)) | set(re.findall(r"': \('([a-z0-9-]+)', ", s)) | set(re.findall(r"# noto: (.*)", s) and ' '.join(re.findall(r"# noto: (.*)", s)).split())
icons = json.load(open(sys.argv[1]))['icons']
lost = sorted(n for n in names if n not in icons)
if lost: print('not in Noto:', *lost)
json.dump({n: icons[n]['body'] for n in sorted(names) if n in icons}, open(os.path.join(HERE, 'noto.json'), 'w'), ensure_ascii=False, separators=(',', ':'), indent=0)
print(len(names) - len(lost), 'pictures')
