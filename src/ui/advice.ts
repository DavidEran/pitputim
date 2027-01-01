import type { Shortage } from '../engine/menu'
import { FEWEST } from '../engine/sort'

const STORIES = 'כל הסיפורים כבויים. באזור ההורים, תחת "סיפורים", מחזירים סיפור למשחק.'
const KINDS = 'לתמונות שצילמתם בוחרים במסך של המילה לאן היא שייכת.'

/** Why a game can't be played at all: there would be nothing to ask. */
export const shortageText = (short: Shortage): string =>
  short.need === 'baskets'
    ? `במשחק הזה ממיינים לשני סלים, ולכן צריך כרטיסיות משני סוגים, למשל חיות ובגדים. ${KINDS}`
    : short.need === 'stories'
      ? STORIES
      : `במשחק הזה צריך לפחות ${short.count} מילים שונות, ויש עכשיו ${short.have}.`

/** What is better for a game, and why. The parent decides. */
export function adviceText(advice: Shortage): string {
  switch (advice.need) {
    case 'words':
      return `מומלץ לשחק עם ${advice.count} מילים שונות לפחות, ויש עכשיו ${advice.have}. עם פחות מילים קל יותר לנחש, והמשחק חוזר על עצמו.`
    case 'known':
      return `מומלץ לשחק כש-${advice.count} מילים כבר מוכרות, ויש עכשיו ${advice.have}. קל יותר להיזכר במילה שכבר מוכרת. מילה נחשבת מוכרת כשמסמנים אותה, או אחרי שזוהתה נכון פעמיים ברצף במשחקים.`
    case 'sure':
      return `מומלץ לשחק כש-${advice.count} מילים כבר מוכרות היטב, ויש עכשיו ${advice.have}. במשחק הזה נשמעים גם שמות לא נכונים, ובמילה חדשה השם הלא נכון עלול להיקלט. מילה נחשבת מוכרת היטב כשמסמנים אותה, או אחרי שזוהתה נכון 3 פעמים ברצף, ביותר מיום אחד.`
    case 'baskets':
      return `מומלץ לשחק עם ${FEWEST} מילים לפחות לכל סל, משני סוגים שקל להבדיל ביניהם, למשל ${FEWEST} חיות ו-${FEWEST} בגדים. אחרת המשחק קצר, או שכרטיסייה מתאימה לשני הסלים. ${KINDS}`
    case 'stories':
      return STORIES
  }
}
