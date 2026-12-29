# Card pictures

Original drawings for the ready-made card library, made for this project and covered by the repository's MIT license. They are not part of the app yet.

The style: a picture has to be understood at a glance. One object or one action, natural proportions, a plain background, and no cartoon faces.

`cards.json` lists the words, with their labels and categories. `python3 art/draw.py` writes every picture to `art/cards/`, and `python3 art/draw.py cat dog` only the ones named.

- `lib.py`: shapes, shading, and a child's head in profile.
- `people.py`: a whole child, posed by where the hands and feet are.
- `nouns.py`, `adjectives.py`, `verbs.py`: one function per picture.
