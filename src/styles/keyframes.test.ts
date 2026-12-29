import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

/** The names are global: a second one with the same name silently replaces the first, in another screen. */
test('no two animations share a name', () => {
  const files = readdirSync(import.meta.dirname).filter((f) => f.endsWith('.css'))
  const css = files.map((f) => readFileSync(`${import.meta.dirname}/${f}`, 'utf8')).join('\n')
  const names = [...css.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1])
  expect(names.length).toBeGreaterThan(10)
  expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([])
})
