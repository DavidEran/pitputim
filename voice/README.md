# The ready-made voice

The app never speaks with a robot's voice (spec §4.1). Whoever doesn't record the cards at home hears a person: one voice, recorded once for all the cards. This folder is how it is made. The app uses whatever is in `clips/` (`src/library/voice.ts`), so a card without a clip is silent until the family records it.

1. **The booth** (`booth/`) is a private page on claude.ai, for the person who records: a big picture, a big button, and the next card. It keeps every recording as the browser made it, in the page's own database. Nothing of it is public, and the app knows nothing about it. `node voice/booth/build.mjs <folder> <address of the page>` puts it together from the cards as they are now.
2. **The voice** is made from those recordings: `node voice/make.mjs <documents>` takes what is in the database under `clips`, cleans it a little, and trims and levels it with the same code as a family's own recordings. It writes an mp3 for each card to `clips/`, by the id of the card, and a table of what may need another try. It needs ffmpeg.

Whoever records has to agree that the voice becomes public, and that it can't really be taken back. The originals stay out of the repository.
