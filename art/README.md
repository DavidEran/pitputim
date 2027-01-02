# Pictures

The pictures of the ready-made cards, and those of the sticker album. They ship with the app.

The style: a picture has to be understood at a glance. One object or one action, natural proportions, and a plain background. The children have natural proportions and simple faces.

Before a drawing is done, look at it alone and large, and then as small as in a game. Do arms and legs leave the body where they should, and bend where they can? Does the hand hold the thing, and how would a real child do it? Is anything floating, cut off, upside down for whoever uses it, or in front of a face? Is there anything that isn't needed? Most of the first tries fail this, so draw it again.

## Where they come from

- People, actions, feelings, opposites, sentences and stories are original drawings, made for this project and covered by the repository's MIT license.
- Most of the things, animals, food and vehicles are based on [Noto Emoji](https://github.com/googlefonts/noto-emoji) by Google, licensed under the Apache License 2.0. They were resized, recolored and combined with our backgrounds. `public/NOTICE.txt` has the notice and the license, and ships with the app.

`noto.json` holds only the drawings that are in use. After a new name appears in the code, `python3 art/pick.py <icons.json>` copies it there from the npm package `@iconify-json/noto`.

The stickers in `stickers/` are drawings from Noto as they are. The same script copies them, by the names in `places.json`.

## The list

`cards.json` has one line per card. An id is never removed or used again: the app stores it with every card.

- `label`, `category`, `kind`, `opposite`: what the card says and what it is.
- `verb`, `form`: a verb or a feeling has two cards, for "he" and for "she". `label` says who it is about ("ילד ישן"), and `word` is the verb or the feeling by itself.
- `shows`: other cards that are clearly in the picture too, so that the games keep them apart.
- `ask`: what to ask about this picture, if "what is this?" doesn't fit.
- `parts`: what a sentence is made of. Two sentences that differ in one part make a good question.
- `picture`: a sentence that uses the drawing of a verb.
- `story`: a picture of a story. The stories are in `src/library/stories.ts`.

## Drawing

`python3 art/draw.py` writes every picture to `art/cards/` and the places of the album to `art/places/`. `python3 art/draw.py cat dog city` writes only the ones named. It stops if a card that says "ילד" shows a girl, or the other way around.

- `lib.py`: shapes and shading. `noto.py`: a drawing from Noto, whole or in part, in other colors.
- `things.py`: a table with one line per thing, and the things that are drawn here. `nouns.py`, `body.py`: older ones.
- `kid.py`: a child, posed by joint angles. `head` is seen from the front or turned a little, and `profile` from the side, for what goes in or out of a mouth. `bone` and `bones` make arms and legs, `hand` has a few hands, and `grip` is a hand that closes around something: one part of it is behind the thing, and the fingers are in front.
- `doing.py`, `actions.py`, `people.py`: verbs and feelings. `folk.py`: the family and people at work. `beasts.py`: animals of our own. `adjectives.py`, `contrasts.py`: opposites. `props.py`: the broom and the pile of dirt.
- `sentences.py`: grids of sentences. `stories.py`: the stories, with the same boy, girl and mother in all of them.

## The sticker album

Each page of the album is a place. `places.py` draws them: wide pictures with much free room, and with a few things to stick on, under, next to and in. `places.json` lists them:

- `stickers`: the pictures that belong to a place, more than a page takes. `racers`: the app's own racers that do. Without any, the child's own ones come.
- `floor`: where things stand, from the back to the front. Only stickers from before there were pages are placed by it.
- `ask`: what a parent can ask while a sticker looks for its place.
- `world`: the children who like this world start here.
- `sizes`: how wide a sticker is, in hundredths of the page. 10 if it isn't there. `icons`: the name of a picture in Noto, if it is another one.

The names of places and stickers are stored with the child, so they are never removed or used again.
