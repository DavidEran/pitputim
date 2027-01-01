import type { SceneId } from '../db/types'

/**
 * Scenes of the day (spec §10.6). Unlike a topic, a scene has things to do, things,
 * and what they are like, so its words make a sentence. A verb is named without its form.
 */
export interface Scene {
  id: Exclude<SceneId, 'own'>
  name: string
  /** A drawing that stands for it. */
  picture: string
  words: string[]
  /** A choice to offer at home, between two of the words. */
  choices: [a: string, b: string, text: string][]
  /** What the child says, and the same with one more word. Verbs as "he does" and as "she does". */
  longer: [word: string, said: string, m: string, f: string][]
  /** For talking about the day. */
  ask: string
}

export const SCENES: Scene[] = [
  {
    id: 'meal',
    name: 'אוכלים',
    picture: 'eat_m',
    words: ['eat', 'drink', 'sit', 'wash_hands', 'apple', 'banana', 'bread', 'egg', 'cheese', 'cup', 'plate', 'teaspoon', 'table', 'full', 'empty'],
    choices: [
      ['bread', 'egg', 'לחם או ביצה?'],
      ['cheese', 'egg', 'גבינה או ביצה?'],
      ['apple', 'banana', 'תפוח או בננה?'],
      ['cup', 'plate', 'כוס או צלחת?'],
      ['eat', 'drink', 'לאכול או לשתות?'],
    ],
    longer: [
      ['bread', 'לחם', 'אוכל לחם', 'אוכלת לחם'],
      ['egg', 'ביצה', 'אוכל ביצה', 'אוכלת ביצה'],
      ['cheese', 'גבינה', 'אוכל גבינה', 'אוכלת גבינה'],
      ['apple', 'תפוח', 'אוכל תפוח', 'אוכלת תפוח'],
      ['banana', 'בננה', 'אוכל בננה', 'אוכלת בננה'],
      ['drink', 'מים', 'שותה מים', 'שותה מים'],
    ],
    ask: 'מה אכלנו היום בצהריים?',
  },
  {
    id: 'dressing',
    name: 'מתלבשים ומתרחצים',
    picture: 'dress',
    words: ['dress', 'comb', 'shower', 'wash_hands', 'brush_teeth', 'shirt', 'pants', 'shoe', 'sock', 'hat', 'hair', 'clean', 'dirty', 'wet', 'dry'],
    choices: [
      ['shirt', 'pants', 'חולצה או מכנסיים?'],
      ['hat', 'shoe', 'כובע או נעל?'],
      ['sock', 'shoe', 'גרב או נעל?'],
      ['dress', 'shower', 'להתלבש או להתקלח?'],
      ['clean', 'dirty', 'נקי או מלוכלך?'],
    ],
    longer: [
      ['hat', 'כובע', 'כובע רטוב', 'כובע רטוב'],
      ['pants', 'מכנסיים', 'מכנסיים נקיים', 'מכנסיים נקיים'],
      ['shirt', 'חולצה', 'חולצה נקייה', 'חולצה נקייה'],
      ['shoe', 'נעל', 'נעל רטובה', 'נעל רטובה'],
      ['hair', 'שיער', 'שיער יבש', 'שיער יבש'],
    ],
    ask: 'מה לבשנו היום, ולמה?',
  },
  {
    id: 'garden',
    name: 'בגינה',
    picture: 'climb_m',
    words: ['run', 'jump', 'climb', 'throw', 'kick', 'catch', 'fall', 'ball', 'tree', 'flower', 'bird', 'dog', 'big', 'small', 'high', 'low'],
    choices: [
      ['run', 'jump', 'לרוץ או לקפוץ?'],
      ['throw', 'kick', 'לזרוק או לבעוט?'],
      ['throw', 'catch', 'לזרוק או לתפוס?'],
      ['tree', 'flower', 'עץ או פרח?'],
      ['big', 'small', 'גדול או קטן?'],
    ],
    longer: [
      ['throw', 'כדור', 'זורק כדור', 'זורקת כדור'],
      ['kick', 'כדור', 'בועט בכדור', 'בועטת בכדור'],
      ['catch', 'כדור', 'תופס כדור', 'תופסת כדור'],
      ['climb', 'עץ', 'מטפס על עץ', 'מטפסת על עץ'],
      ['ball', 'כדור', 'כדור גדול', 'כדור גדול'],
      ['dog', 'כלב', 'כלב קטן', 'כלב קטן'],
    ],
    ask: 'מה קרה היום בגינה?',
  },
  {
    id: 'home',
    name: 'בבית',
    picture: 'house',
    words: ['opening', 'closing', 'sleep', 'read', 'draw', 'build', 'sweep', 'door', 'bed', 'chair', 'table', 'book', 'house', 'open', 'closed'],
    choices: [
      ['opening', 'closing', 'לפתוח או לסגור?'],
      ['read', 'draw', 'לקרוא או לצייר?'],
      ['draw', 'build', 'לצייר או לבנות?'],
      ['bed', 'chair', 'מיטה או כיסא?'],
      ['open', 'closed', 'פתוח או סגור?'],
    ],
    longer: [
      ['opening', 'דלת', 'פותח דלת', 'פותחת דלת'],
      ['closing', 'דלת', 'סוגר דלת', 'סוגרת דלת'],
      ['read', 'ספר', 'קורא ספר', 'קוראת ספר'],
      ['build', 'בית', 'בונה בית', 'בונה בית'],
      ['draw', 'בית', 'מצייר בית', 'מציירת בית'],
      ['door', 'דלת', 'דלת סגורה', 'דלת סגורה'],
    ],
    ask: 'מה עשינו היום בבית?',
  },
  {
    id: 'street',
    name: 'ברחוב',
    picture: 'garbage',
    words: ['ride', 'push', 'pull', 'walk', 'stand', 'car', 'bus', 'garbage', 'bicycle', 'house', 'tree', 'dog', 'fast', 'slow'],
    choices: [
      ['walk', 'ride', 'ללכת או לרכוב?'],
      ['push', 'pull', 'לדחוף או למשוך?'],
      ['walk', 'stand', 'ללכת או לעמוד?'],
      ['car', 'bus', 'אוטו או אוטובוס?'],
      ['fast', 'slow', 'מהיר או איטי?'],
    ],
    longer: [
      ['ride', 'אופניים', 'רוכב על אופניים', 'רוכבת על אופניים'],
      ['bus', 'אוטובוס', 'אוטובוס מהיר', 'אוטובוס מהיר'],
      ['car', 'אוטו', 'אוטו מהיר', 'אוטו מהיר'],
      ['push', 'עגלה', 'דוחף עגלה', 'דוחפת עגלה'],
      ['garbage', 'משאית', 'משאית זבל גדולה', 'משאית זבל גדולה'],
    ],
    ask: 'מה ראינו היום בדרך?',
  },
  {
    id: 'animals',
    name: 'חיות',
    picture: 'dog',
    words: ['run', 'jump', 'eat', 'drink', 'sleep', 'walk', 'dog', 'cat', 'bird', 'fish', 'cow', 'big', 'small', 'fast', 'slow'],
    choices: [
      ['dog', 'cat', 'כלב או חתול?'],
      ['bird', 'fish', 'ציפור או דג?'],
      ['cow', 'dog', 'פרה או כלב?'],
      ['run', 'jump', 'לרוץ או לקפוץ?'],
      ['big', 'small', 'גדול או קטן?'],
    ],
    longer: [
      ['dog', 'כלב', 'כלב רץ', 'כלב רץ'],
      ['cat', 'חתול', 'חתול ישן', 'חתול ישן'],
      ['cow', 'פרה', 'פרה אוכלת', 'פרה אוכלת'],
      ['bird', 'ציפור', 'ציפור קטנה', 'ציפור קטנה'],
      ['fish', 'דג', 'דג קטן', 'דג קטן'],
      ['run', 'כלב', 'כלב רץ', 'כלב רץ'],
    ],
    ask: 'איזו חיה ראינו, ומה היא עשתה?',
  },
]
