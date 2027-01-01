import { expect, test } from 'vitest'
import type { Start, StartAnswers } from '../db/types'
import { propose, signsFor, startOf, wordBook } from '../engine/start'
import { NOW, snapshot } from '../engine/testData'
import { SCENES } from '../library/scenes'
import { atHome, findingTexts, sheetOf, SIGNS, wordsForToday } from './startText'

const book = wordBook(snapshot({}))
const start = (over: Partial<StartAnswers>): Start => ({ answers: { ...startOf({}).answers, age: 4, hears: 'yes', longest: 1, ...over }, checks: [] })

test('the sentence for home is made of words of the plan, in every scene and for every goal', () => {
  for (const forms of ['m', 'f'] as const) {
    for (const { id } of SCENES) {
      for (const over of [{ hears: 'no' }, { longest: 1 }, { longest: 2 }, { longest: 4 }] as Partial<StartAnswers>[]) {
        const s = start({ ...over, scenes: [id] })
        const { goal, fresh } = propose(s, book, forms)
        const text = atHome(goal, s.answers, fresh, forms)
        expect(text, `${id} ${goal}`).toMatch(/".+"/)
        expect(text).not.toMatch(/undefined/)
      }
    }
  }
  const s = start({ longest: 2, scenes: ['meal'] })
  expect(atHome('join', s.answers, propose(s, book, 'f').fresh, 'f')).toContain('אוכלת')
})

test('the own cards have a sentence for home too', () => {
  const fresh = ['dog', 'cat'].map((k) => book.get(k)!)
  expect(atHome('say', { scenes: ['own'] }, fresh, 'm')).toContain('כלב או חתול?')
  expect(atHome('join', { scenes: ['own'] }, fresh, 'm')).toContain('כלב גדול')
})

test('every sign has a text, and a short sentence is told without being asked', () => {
  for (const age of [2, 3, 4, 5] as const) for (const sign of signsFor(age)) expect(SIGNS[sign]).toBeTruthy()
  expect(findingTexts(start({ longest: 2, signs: ['worry'] }).answers)).toEqual(['המשפט הכי ארוך השבוע: שתי מילים', SIGNS.worry])
  expect(findingTexts(start({ longest: 4 }).answers)).toEqual([])
})

test('every day has three other words', () => {
  const fresh = ['dog', 'cat', 'cow', 'fish', 'bird', 'egg', 'cup', 'bed'].map((k) => book.get(k)!)
  const [today, tomorrow] = [0, 1].map((d) => wordsForToday(fresh, NOW + d * 86_400_000).split(', '))
  expect(today.length).toBe(3)
  expect(tomorrow.some((w) => today.includes(w))).toBe(false)
})

test('the page for the therapist says where the parent and the check differ', () => {
  const s = start({ marks: { egg: 'understood', cup: 'said' }, showed: { egg: false, bread: true } })
  const rows = Object.fromEntries(sheetOf(s, book, 0, NOW))
  expect(rows['ההורים חשבו שמובנות, ולא זוהו']).toBe('ביצה')
  expect(rows['נאמרות, לפי ההורים']).toBe('כוס')
  expect(rows['לא זוהו בבדיקה']).toBe('ביצה')
  // In treatment already: nobody is sent anywhere.
  expect(sheetOf(start({ therapist: true }), book, 0, NOW).map(([title]) => title)).not.toContain('סימנים שסומנו')
})
