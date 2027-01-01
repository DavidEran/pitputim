import { STORY_CARDS } from './library'

/** The ready-made stories (spec §9, G12): three pictures, and a sentence for each. */
export interface Story {
  id: string
  name: string
  /** Something goes wrong, somebody feels something about it, and it is solved. In the others one thing simply follows another. */
  problem: boolean
  /** The picture that stands for the story, from 0. */
  cover: 0 | 1 | 2
  /** What to ask about each picture when the child tells the story. */
  ask: [string, string, string]
  /** From the story to the child's own life. */
  ours: string
}

/** The questions for a story of the family, which the app knows nothing about. */
export const OWN_ASK: Pick<Story, 'ask' | 'ours'> = {
  ask: ['מי פה? מה עושים?', 'ומה קרה אחר כך?', 'איך זה נגמר? איך הרגשנו?'],
  ours: 'מה עוד קרה באותו יום?',
}

export const STORIES: Story[] = [
  {
    id: 'icecream',
    name: 'אוטו גלידה',
    problem: false,
    cover: 1,
    ask: ['לאן הילדים הולכים?', 'מה הם עושים ליד האוטו?', 'ומה קרה בסוף?'],
    ours: 'איזו גלידה הכי טעימה לך?',
  },
  {
    id: 'night',
    name: 'לילה טוב',
    problem: false,
    cover: 2,
    ask: ['מה הילד עושה לפני השינה?', 'מה אמא עושה?', 'ומה קרה בסוף?'],
    ours: 'מה עושים אצלנו לפני השינה?',
  },
  {
    id: 'party',
    name: 'יום הולדת',
    problem: false,
    cover: 0,
    ask: ['איזה יום היום?', 'מה הילדה עושה לנרות?', 'מה יש במתנה? איך היא מרגישה?'],
    ours: 'מה היה ביום ההולדת שלך?',
  },
  {
    id: 'seed',
    name: 'הפרח שגדל',
    problem: false,
    cover: 2,
    ask: ['מה הילדה שמה באדמה?', 'מה היא עושה עכשיו?', 'מה קרה לזרע?'],
    ours: 'מה אפשר לשתול אצלנו?',
  },
  {
    id: 'muddy',
    name: 'ידיים בבוץ',
    problem: false,
    cover: 1,
    ask: ['במה הילד משחק?', 'מה קרה לידיים שלו?', 'אז מה הוא עושה?'],
    ours: 'מתי הידיים שלנו מתלכלכות?',
  },
  {
    id: 'rain',
    name: 'יורד גשם',
    problem: false,
    cover: 2,
    ask: ['מה קרה פתאום?', 'מה הילדה פותחת? למה?', 'ומה היא עושה עכשיו?'],
    ours: 'מה עושים אצלנו כשיורד גשם?',
  },
  {
    id: 'fell',
    name: 'הגלידה נפלה',
    problem: true,
    cover: 1,
    ask: ['מה יש לילד ביד?', 'מה קרה? איך הוא מרגיש?', 'מה הילדה עושה? ואיך הוא מרגיש עכשיו?'],
    ours: 'קרה לך פעם שמשהו נפל?',
  },
  {
    id: 'tower',
    name: 'המגדל',
    problem: true,
    cover: 2,
    ask: ['מה הילד בונה?', 'מה קרה למגדל? איך הוא מרגיש?', 'ומה הוא עשה אז?'],
    ours: 'מה עושים כשמשהו לא מצליח?',
  },
  {
    id: 'lost',
    name: 'איפה הדובי?',
    problem: true,
    cover: 1,
    ask: ['מה הילדה מחפשת? איך היא מרגישה?', 'איפה הדובי?', 'מה קרה בסוף? איך היא מרגישה עכשיו?'],
    ours: 'מה הלך לך פעם לאיבוד?',
  },
  {
    id: 'bike',
    name: 'נפילה מהאופניים',
    problem: true,
    cover: 0,
    ask: ['על מה הילד רוכב?', 'מה קרה? איך הוא מרגיש?', 'איך אמא עוזרת לו?'],
    ours: 'מה עוזר לך כשכואב?',
  },
  {
    id: 'cat',
    name: 'החתול על העץ',
    problem: true,
    cover: 0,
    ask: ['איפה החתול?', 'מה הילדה מביאה? למה?', 'מה קרה בסוף?'],
    ours: 'איך עוד אפשר לעזור לחתול?',
  },
]

/** The ids of the three pictures of a story, in order. */
export const picturesOf = (story: string): string[] => STORY_CARDS.filter((c) => c.story === story).map((c) => c.id)
