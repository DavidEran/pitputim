import { afterEach, expect, test, vi } from 'vitest'
import type { Word, WordImage } from '../db/types'
import { soundOf } from '../engine/snapshot'
import { word } from '../engine/testData'
import { libraryCard } from './library'
import { voiceClip, voiceOf } from './voice'

vi.mock('./clips', () => ({ CLIPS: new Map(['dog', 'eat_m', 'eat', 'drink', 'drink_f', 't_tower_1'].map((id) => [id, `/${id}.mp3`])) }))
afterEach(() => vi.unstubAllGlobals())

const drawing = (libraryId: string, role: WordImage['role'] = 'practice'): WordImage => ({ id: libraryId, wordId: 'w', source: 'library', libraryId, role, createdAt: 0 })
const photo: WordImage = { id: 'p', wordId: 'w', source: 'photo', blobId: 'b', role: 'practice', createdAt: 0 }
const labelOf = (id: string) => libraryCard(id)!.label

test('a drawing has the voice of its card, and keeps it when a photo takes its place', () => {
  expect(voiceOf(word('w', { label: labelOf('dog') }), [drawing('dog')])).toBe('dog')
  expect(voiceOf(word('w', { label: labelOf('dog') }), [drawing('dog', 'aside'), photo])).toBe('dog')
  expect(voiceOf(word('w', { label: labelOf('t_tower_1') }), [drawing('t_tower_1')])).toBe('t_tower_1')
  // Nobody has said it yet.
  expect(voiceOf(word('w', { label: labelOf('cat') }), [drawing('cat')])).toBeUndefined()
  // The short name from before 1.10 is still about the same drawing.
  expect(voiceOf(word('w', { label: libraryCard('eat_m')!.word }), [drawing('eat_m')])).toBe('eat_m')
  // With another name it is another word.
  expect(voiceOf(word('w', { label: 'רקסי' }), [drawing('dog')])).toBeUndefined()
})

test('a photo gets the voice of a card with exactly its name, and nothing is guessed', () => {
  expect(voiceOf(word('w', { label: ' כֶּלֶב ' }), [photo])).toBe('dog')
  expect(voiceOf(word('w', { label: labelOf('drink_f') }), [photo])).toBe('drink_f')
  // It may be he or she, or the food and not the eating.
  for (const label of ['שותה', 'אוכל', 'הכלב שלנו', '']) expect(voiceOf(word('w', { label }), [photo]), label).toBeUndefined()
  expect(voiceOf(word('w', { label: 'רקסי', voice: 'dog' }), [photo])).toBe('dog')
  // A voice that a later version doesn't have any more.
  expect(voiceOf(word('w', { label: 'רקסי', voice: 'gone' }), [photo])).toBeUndefined()
})

test('the recording of the family comes first, unless a parent chose otherwise', () => {
  const says = (over: Partial<Word>, readyVoice = true) => soundOf(word('w', { label: 'כלב', ...over }), [photo], { readyVoice }).says
  expect(says({})).toBe('ready')
  expect(says({ audioClipId: 'a' })).toBe('own')
  expect(says({ audioClipId: 'a', prefers: 'ready' })).toBe('ready')
  expect(says({ audioClipId: 'a', prefers: 'own' })).toBe('own')
  // There is nothing of their own to hear yet.
  expect(says({ prefers: 'own' })).toBe('ready')
  expect(says({ label: 'רקסי' })).toBeUndefined()
  expect(says({ label: 'רקסי', audioClipId: 'a', prefers: 'ready' })).toBe('own')
  // The parent says the words, apart from where the voice was chosen.
  expect(says({}, false)).toBeUndefined()
  expect(says({ audioClipId: 'a' }, false)).toBe('own')
  expect(says({ prefers: 'ready' }, false)).toBe('ready')
})

test('a clip is loaded once, and asked for again after it failed', async () => {
  const fetched = vi.fn<(url: string) => Promise<Response>>()
  vi.stubGlobal('fetch', fetched)
  fetched.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(new Response('no', { status: 404 })).mockResolvedValue(new Response('woof'))
  expect(await voiceClip('dog')).toBeUndefined()
  expect(await voiceClip('dog')).toBeUndefined()
  expect(await (await voiceClip('dog'))!.text()).toBe('woof')
  expect(await (await voiceClip('dog'))!.text()).toBe('woof')
  expect(fetched.mock.calls.map(([url]) => url)).toEqual(['/dog.mp3', '/dog.mp3', '/dog.mp3'])
  expect(await voiceClip('cat')).toBeUndefined()
  expect(fetched).toHaveBeenCalledTimes(3)
})
