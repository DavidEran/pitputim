# Card pictures

The pictures of the ready-made cards. They ship with the app.

The style: a picture has to be understood at a glance. One object or one action, natural proportions, and a plain background. The children have natural proportions and simple faces.

## Where they come from

- People, actions, feelings, opposites, sentences and stories are original drawings, made for this project and covered by the repository's MIT license.
- Most of the things, animals, food and vehicles are based on [Noto Emoji](https://github.com/googlefonts/noto-emoji) by Google, licensed under the Apache License 2.0. They were resized, recolored and combined with our backgrounds. `public/NOTICE.txt` has the notice and the license, and ships with the app.

`noto.json` holds only the drawings that are in use. After a new name appears in the code, `python3 art/pick.py <icons.json>` copies it there from the npm package `@iconify-json/noto`.

## The list

`cards.json` has one line per card. An id is never removed or used again: the app stores it with every card.

- `label`, `category`, `kind`, `opposite`: what the card says and what it is.
- `verb`, `form`: a verb or a feeling has two cards, for "he" and for "she".
- `shows`: other cards that are clearly in the picture too, so that the games keep them apart.
- `ask`: what to ask about this picture, if "what is this?" doesn't fit.
- `parts`: what a sentence is made of. Two sentences that differ in one part make a good question.
- `picture`: a sentence that uses the drawing of a verb.
- `story`: a picture of a story. The stories are in `src/library/stories.ts`.

## Drawing

`python3 art/draw.py` writes every picture to `art/cards/`, and `python3 art/draw.py cat dog` only the ones named.

- `lib.py`: shapes and shading. `noto.py`: a drawing from Noto, whole or in part, in other colors.
- `things.py`: a table with one line per thing, and the things that are drawn here. `nouns.py`, `body.py`: older ones.
- `kid.py`: a child, posed by joint angles. The face is always visible, because a strict profile hid it and made the actions hard to read.
- `actions.py`, `people.py`: verbs and feelings. `adjectives.py`, `contrasts.py`: opposites. `props.py`: the broom and the pile of dirt.
- `sentences.py`: grids of sentences. `stories.py`: the stories, with the same boy, girl and mother in all of them.
