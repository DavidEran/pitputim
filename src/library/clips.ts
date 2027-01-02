/** Where the clips of the ready-made voice are (voice/README.md), by the id of the card. Apart from src/library/voice.ts, so that a test can have its own. */
const files = import.meta.glob<string>('../../voice/clips/*.mp3', { eager: true, query: '?url', import: 'default' })

export const CLIPS = new Map(Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.mp3'.length), url]))
