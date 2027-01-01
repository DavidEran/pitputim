import { expect, test } from 'vitest'
import { inParallel } from './inParallel'

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

test('does everything once, several at a time', async () => {
  const done: number[] = []
  let now = 0
  let most = 0
  const items = Array.from({ length: 30 }, (_, i) => i)
  await inParallel(items, 4, async (i) => {
    most = Math.max(most, ++now)
    await pause(i % 3)
    now--
    done.push(i)
  })
  expect([...done].sort((a, b) => a - b)).toEqual(items)
  expect(most).toBe(4)
  // From the last one: the first ones are taken by whoever goes the other way.
  expect(done.indexOf(29)).toBeLessThan(done.indexOf(0))
})

test('one that fails does not stop the others', async () => {
  const done: number[] = []
  await inParallel([1, 2, 3, 4, 5], 2, async (i) => {
    if (i === 4) throw new Error('offline')
    done.push(i)
  })
  expect(done.sort()).toEqual([1, 2, 3, 5])
})

test('nothing to do is done at once', async () => {
  await expect(inParallel([], 5, () => Promise.reject(new Error('never')))).resolves.toBeUndefined()
})
