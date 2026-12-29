# Card pictures

Original drawings for the ready-made card library, made for this project and covered by the repository's MIT license. They ship with the app.

The style: a picture has to be understood at a glance. One object or one action, natural proportions, and a plain background. The children have natural proportions and simple faces.

`cards.json` lists the words, with their labels and categories. `shows` names other words that are clearly in the picture, so that the games keep them apart. `python3 art/draw.py` writes every picture to `art/cards/`, and `python3 art/draw.py cat dog` only the ones named.

- `lib.py`: shapes and shading.
- `kid.py`: a child, posed by joint angles. The face is always visible, because a strict profile hid it and made the actions hard to read.
- `nouns.py`, `body.py`, `adjectives.py`, `actions.py`: one function per picture. `props.py`: the broom and the pile of dirt.
