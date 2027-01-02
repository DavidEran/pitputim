import type { GoalId, Settings, SignId, Start, StartAnswers } from '../db/types'
import { isSentence } from '../engine/shown'
import { findings, formOf, goalOf, inScene, stateOf, type Book, type Lesson, type StartWord } from '../engine/start'
import { SCENES, type Scene } from '../library/scenes'
import { wordItself } from '../ui/ask'

/** The words of "where do we start?" (spec §10.6). Nothing here says "he" or "she": the app doesn't ask. */

export const SIGNS: Record<SignId, string> = {
  lost: 'היו מילים או יכולות, והן נעלמו',
  noReply: 'כמעט אין תגובה כשמדברים',
  noContact: 'כמעט אין ניסיון לתקשר, גם לא בהצבעה',
  family: 'גם המשפחה לא מבינה הרבה ממה שנאמר',
  meaning: 'קושי להבין מה שאחרים אומרים',
  strangers: 'זרים לא מבינים הרבה מהדיבור, או שהמשפחה מבינה פחות מחצי',
  bond: 'קשר לא עקבי עם אחרים',
  story: 'קושי לספר מה קרה, לפי הסדר',
  instructions: 'קושי לזכור הוראות ולעשות אותן',
  listening: 'קושי להבין סיפור שמקריאים',
  conversation: 'הרבה דיבור, אבל קושי לנהל שיחה',
  worry: 'משהו אחר מדאיג אותי, למשל גמגום',
}

export const HEARS: { value: NonNullable<StartAnswers['hears']>; text: string }[] = [
  { value: 'yes', text: 'כמעט תמיד' },
  { value: 'sometimes', text: 'לפעמים' },
  { value: 'no', text: 'כמעט לא' },
]

export const LONGEST: { value: NonNullable<StartAnswers['longest']>; text: string; example: string }[] = [
  { value: 0, text: 'עוד אין מילים', example: 'הצבעה, או קולות' },
  { value: 1, text: 'מילה אחת', example: '"מים!"' },
  { value: 2, text: 'שתי מילים', example: '"רוצה מים"' },
  { value: 3, text: 'שלוש מילים', example: '"אבא בוא הנה"' },
  { value: 4, text: 'ארבע ויותר', example: '"אני רוצה ללכת לגינה"' },
]

const textOf = <T>(list: { value: T; text: string }[], value: T | undefined): string => list.find((x) => x.value === value)?.text ?? 'לא נענה'

/** What the answers say, as a list for a doctor or a therapist. */
export function findingTexts(answers: StartAnswers): string[] {
  const { requests, short, signs } = findings(answers)
  return [
    ...(requests ? ['בקשות פשוטות כמעט לא מובנות'] : []),
    ...(short ? [answers.longest ? `המשפט הכי ארוך השבוע: ${textOf(LONGEST, answers.longest)}` : 'עוד אין מילים'] : []),
    ...signs.map((s) => SIGNS[s]),
  ]
}

export const GOALS: Record<GoalId, string> = { understand: 'להבין מילים', say: 'לומר מילים', join: 'לחבר מילים', tell: 'לספר' }

export const whyGoal = (answers: StartAnswers): string =>
  ({
    understand: 'כי בקשות פשוטות עוד כמעט לא מובנות.',
    say: answers.longest ? 'כי המשפט הכי ארוך השבוע היה של מילה אחת.' : 'כי עוד אין מילים.',
    join: 'כי כבר יש משפטים של שתיים או שלוש מילים.',
    tell: 'כי כבר יש משפטים של ארבע מילים ויותר.',
  })[goalOf(answers)]

const scenesOf = ({ scenes }: Pick<StartAnswers, 'scenes'>): Scene[] => scenes.flatMap((id) => SCENES.find((s) => s.id === id) ?? [])

/** "אוכלים", "אוכלים ובגינה". */
export const sceneName = (answers: Pick<StartAnswers, 'scenes'>): string =>
  answers.scenes.map((id) => SCENES.find((s) => s.id === id)?.name ?? 'הכרטיסיות שלכם').join(' + ')

/** One thing to do at home with the words of the plan, by the goal. */
export function atHome(goal: GoalId, answers: Pick<StartAnswers, 'scenes'>, fresh: StartWord[], forms: Settings['verbForms']): string {
  const scenes = scenesOf(answers)
  const names = fresh.map(inScene)
  const label = (w: StartWord) => wordItself(w.info.word)
  const of = (category: string) => fresh.filter((w) => w.info.word.category === category)
  if (goal === 'understand') {
    const word = of('noun')[0] ?? fresh[0]
    return word ? `אומרים, מראים ומחכים: "${label(word)}!" ואז נותנים ביד, או עושים יחד.` : ''
  }
  if (goal === 'tell') return `שואלים בערב: "${scenes[0]?.ask ?? 'מה קרה היום?'}" ואחר כך: "ומה קרה אז?"`
  if (goal === 'join') {
    const all = scenes.flatMap((s) => s.longer)
    const found = all.find(([w]) => names.includes(w)) ?? all[0]
    if (!found) return 'מוסיפים מילה אחת למה שנאמר. שומעים "כלב"? עונים "כלב גדול".'
    const [, said, m, f] = found
    return `מוסיפים מילה אחת למה שנאמר. שומעים "${said}"? עונים "${formOf(forms) === 'f' ? f : m}".`
  }
  const all = scenes.flatMap((s) => s.choices)
  const choice = all.find(([a, b]) => names.includes(a) && names.includes(b)) ?? all.find(([a, b]) => names.includes(a) || names.includes(b)) ?? all[0]
  const two = of('noun').length > 1 ? of('noun') : of('verb')
  const text = choice?.[2] ?? (two.length > 1 ? `${label(two[0])} או ${label(two[1])}?` : 'תפוח או בננה?')
  return `נותנים לבחור ומחכים כמה שניות: "${text}"`
}

/** Three of the new words, other ones every day. */
export function wordsForToday(cards: StartWord[], now: number): string {
  const words = cards.filter((w) => !isSentence(w.info.word))
  const fresh = words.length ? words : cards
  const day = Math.floor((now - new Date(now).getTimezoneOffset() * 60_000) / 86_400_000)
  const n = Math.min(3, fresh.length)
  return Array.from({ length: n }, (_, i) => fresh[(day * 3 + i) % fresh.length].info.word.label).join(', ')
}

/** How to use the story of the plan, for the two goals that are about more than single words. */
export const STORY_TIPS: Partial<Record<GoalId, string>> = {
  join: 'משחקים "סיפור" פעם או פעמיים בשבוע. שומעים ומסדרים יחד, ועל כל תמונה מספיק משפט אחד, גם של שתי מילים.',
  tell: 'זה החלק החשוב ביותר במטרה הזאת. אותו סיפור בכל יום משחק, עד שהוא מסופר לבד פעמיים. אחר כך סיפור חדש, ובהמשך סיפור משלכם, משלוש תמונות.',
}

export const LESSONS: Record<Lesson, { title: string; text: string }> = {
  next: { title: 'עובד. עוברים לסצנה חדשה.', text: 'מה שלא נלמד עובר איתכם, ומה שנלמד חוזר כמילים המוכרות של הסט הבא.' },
  same: { title: 'באמצע הדרך. נשארים באותה סצנה.', text: 'מה שלא נלמד נשאר, ובמקום מה שנלמד נכנסות מילים חדשות.' },
  fewer: { title: 'לא מוסיפים מילים.', text: 'ממשיכים רק עם 5, חוזרים ל"הכרות", ועובדים יותר עם הדבר האמיתי בבית. זה קורה, ומעט מילים בחודש זה לא כישלון.' },
}

const date = (ts: number) => new Date(ts).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: 'numeric' })

/** One page for the therapist: what was answered, what the child showed, and what came of it. */
export function sheetOf({ answers, plan, checks }: Start, book: Book, days: number, now: number): [title: string, text: string][] {
  const label = (k: string) => book.get(k)?.info.word.label ?? ''
  const list = (keys: string[]) => keys.map(label).filter(Boolean).join(', ') || 'אין'
  const asked = Object.keys(answers.showed)
  const marked = (k: string) => answers.marks[k] === 'understood' || answers.marks[k] === 'said'
  const over = asked.filter((k) => marked(k) && !answers.showed[k])
  const said = [...book.values()].filter((w) => stateOf(w, answers) === 'said').map((w) => w.key)
  const rows: ([string, string] | false | undefined)[] = [
    ['תאריך', date(now)],
    ['גיל', answers.age === 5 ? '5 ומעלה' : answers.age ? String(answers.age) : 'לא נענה'],
    ['בקשות פשוטות, בלי שמצביעים', `מובנות ${textOf(HEARS, answers.hears)}`],
    ['המשפט הכי ארוך השבוע', textOf(LONGEST, answers.longest)],
    !answers.therapist && ['סימנים שסומנו', findingTexts(answers).join('. ') || 'אין'],
    ['נאמרות, לפי ההורים', list(said)],
    asked.length > 0 && ['זוהו בבדיקה, פעמיים מתוך 4 תמונות', list(asked.filter((k) => answers.showed[k]))],
    asked.length > 0 && ['לא זוהו בבדיקה', list(asked.filter((k) => !answers.showed[k]))],
    over.length > 0 && ['ההורים חשבו שמובנות, ולא זוהו', list(over)],
    plan && ['המטרה עכשיו', GOALS[plan.goal]],
    plan && [`המילים שמתרגלים, מאז ${date(plan.madeAt)}`, `${list(plan.fresh)} (${days} ימי משחק)`],
    ...checks.map((c): [string, string] => [
      `בדיקה ב-${date(c.ts)}`,
      `נלמדו ${c.learned.length} מתוך ${c.fresh.length} אחרי ${c.days} ימי משחק. נלמדו: ${list(c.learned)}. נאמרו בלי עזרה: ${list(c.said)}.`,
    ]),
  ]
  return rows.filter((r): r is [string, string] => Boolean(r))
}
