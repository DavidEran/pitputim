import type { SceneId } from '../db/types'

/**
 * Scenes of the day (spec §10.6). Unlike a topic, a scene has things to do, things,
 * and what they are like, so its words make a sentence. Words are named as in the topics.
 */
export interface Scene {
  id: Exclude<SceneId, 'own'>
  name: string
  /** A drawing that stands for it. */
  picture: string
  words: string[]
  /** Sentences for whoever puts words together. The first ones differ from each other in one part. */
  sentences: string[]
  /** Ready-made stories that happen here, the first one to tell first. */
  stories: string[]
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
    words: ['eat', 'drink', 'cook', 'sit', 'wash_hands', 'apple', 'banana', 'bread', 'egg', 'cheese', 'water', 'milk', 'cup', 'plate', 'teaspoon', 'full', 'empty'],
    sentences: ['s_boy_eats_apple', 's_boy_eats_banana', 's_girl_eats_apple', 's_girl_eats_banana', 's_boy_eats_icecream', 's_boy_eats_sandwich', 's_girl_eats_icecream', 's_girl_eats_sandwich', 's_drink'],
    stories: ['icecream', 'fell'],
    choices: [
      ['bread', 'egg', 'לחם או ביצה?'],
      ['cheese', 'egg', 'גבינה או ביצה?'],
      ['apple', 'banana', 'תפוח או בננה?'],
      ['water', 'milk', 'מים או חלב?'],
      ['cup', 'plate', 'כוס או צלחת?'],
      ['eat', 'drink', 'לאכול או לשתות?'],
    ],
    longer: [
      ['bread', 'לחם', 'אוכל לחם', 'אוכלת לחם'],
      ['egg', 'ביצה', 'אוכל ביצה', 'אוכלת ביצה'],
      ['cheese', 'גבינה', 'אוכל גבינה', 'אוכלת גבינה'],
      ['apple', 'תפוח', 'אוכל תפוח', 'אוכלת תפוח'],
      ['banana', 'בננה', 'אוכל בננה', 'אוכלת בננה'],
      ['water', 'מים', 'שותה מים', 'שותה מים'],
      ['milk', 'חלב', 'שותה חלב', 'שותה חלב'],
    ],
    ask: 'מה אכלנו היום בצהריים?',
  },
  {
    id: 'dressing',
    name: 'מתלבשים ומתרחצים',
    picture: 'dress',
    words: ['dress', 'comb', 'shower', 'wash_hands', 'brush_teeth', 'shirt', 'pants', 'shoe', 'sock', 'hat', 'coat', 'towel', 'hair', 'clean', 'dirty', 'wet', 'dry'],
    sentences: ['s_red_hat', 's_blue_hat', 's_yellow_hat', 's_brush_teeth'],
    stories: ['muddy', 'rain'],
    choices: [
      ['shirt', 'pants', 'חולצה או מכנסיים?'],
      ['hat', 'coat', 'כובע או מעיל?'],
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
    id: 'sleep',
    name: 'הולכים לישון',
    picture: 'sleep',
    words: ['sleep', 'wake', 'dress', 'brush_teeth', 'hug', 'read', 'bed', 'pillow', 'blanket', 'pajamas', 'teddy', 'book', 'moon', 'noisy', 'quiet', 'tired', 'scared'],
    sentences: ['s_bear_on_chair', 's_bear_under_chair', 's_bear_next_chair', 's_bear_behind_chair', 's_read', 's_hug_m', 's_brush_teeth'],
    stories: ['night', 'lost'],
    choices: [
      ['pillow', 'blanket', 'כרית או שמיכה?'],
      ['teddy', 'book', 'דובי או ספר?'],
      ['read', 'hug', 'לקרוא או לחבק?'],
      ['sleep', 'wake', 'לישון או להתעורר?'],
      ['brush_teeth', 'dress', 'לצחצח שיניים או ללבוש פיג\'מה?'],
    ],
    longer: [
      ['hug', 'דובי', 'מחבק דובי', 'מחבקת דובי'],
      ['read', 'ספר', 'קורא ספר', 'קוראת ספר'],
      ['book', 'ספר', 'קורא ספר', 'קוראת ספר'],
      ['teddy', 'דובי', 'דובי ישן', 'דובי ישן'],
      ['blanket', 'שמיכה', 'שמיכה חמה', 'שמיכה חמה'],
      ['moon', 'ירח', 'ירח גדול', 'ירח גדול'],
    ],
    ask: 'מה היה הכי כיף היום?',
  },
  {
    id: 'garden',
    name: 'בגינה',
    picture: 'climb_m',
    words: ['run', 'jump', 'climb', 'throw', 'kick', 'catch', 'fall', 'swing', 'slide', 'ball', 'tree', 'flower', 'bird', 'dog', 'big', 'small', 'up', 'down', 'happy', 'sad'],
    sentences: ['s_boy_holds_ball', 's_boy_holds_flower', 's_girl_holds_ball', 's_girl_holds_flower', 's_kick_m', 's_throw_f', 's_climb_m', 's_pick', 's_watering', 's_big_ball', 's_small_ball'],
    stories: ['seed', 'cat', 'bike'],
    choices: [
      ['run', 'jump', 'לרוץ או לקפוץ?'],
      ['throw', 'kick', 'לזרוק או לבעוט?'],
      ['throw', 'catch', 'לזרוק או לתפוס?'],
      ['swing', 'slide', 'להתנדנד או להתגלש?'],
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
    words: ['opening', 'closing', 'sit', 'read', 'sweep', 'phone_call', 'door', 'window', 'bed', 'chair', 'table', 'book', 'lamp', 'phone', 'open', 'closed'],
    sentences: ['s_bear_in_box', 's_bear_on_box', 's_bear_next_box', 's_bear_behind_box', 's_read', 's_push', 's_drink'],
    stories: ['lost', 'tower', 'night'],
    choices: [
      ['opening', 'closing', 'לפתוח או לסגור?'],
      ['door', 'window', 'דלת או חלון?'],
      ['bed', 'chair', 'מיטה או כיסא?'],
      ['read', 'sweep', 'לקרוא או לטאטא?'],
      ['open', 'closed', 'פתוח או סגור?'],
    ],
    longer: [
      ['opening', 'דלת', 'פותח דלת', 'פותחת דלת'],
      ['closing', 'דלת', 'סוגר דלת', 'סוגרת דלת'],
      ['read', 'ספר', 'קורא ספר', 'קוראת ספר'],
      ['sit', 'כיסא', 'יושב על כיסא', 'יושבת על כיסא'],
      ['window', 'חלון', 'חלון פתוח', 'חלון פתוח'],
      ['door', 'דלת', 'דלת סגורה', 'דלת סגורה'],
    ],
    ask: 'מה עשינו היום בבית?',
  },
  {
    id: 'play',
    name: 'משחקים ויוצרים',
    picture: 'build',
    words: ['build', 'draw', 'cut', 'give', 'hide', 'dance', 'sing', 'play_music', 'ball', 'teddy', 'doll', 'blocks', 'puzzle', 'balloon', 'drum', 'many', 'few', 'happy', 'angry'],
    sentences: ['s_boy_holds_balloon', 's_boy_holds_gift', 's_girl_holds_balloon', 's_girl_holds_gift', 's_build', 's_draw', 's_red_balloon', 's_blue_balloon', 's_yellow_balloon'],
    stories: ['party', 'tower', 'lost'],
    choices: [
      ['build', 'draw', 'לבנות או לצייר?'],
      ['blocks', 'puzzle', 'קוביות או פאזל?'],
      ['teddy', 'doll', 'דובי או בובה?'],
      ['dance', 'sing', 'לרקוד או לשיר?'],
      ['ball', 'balloon', 'כדור או בלון?'],
    ],
    longer: [
      ['build', 'מגדל', 'בונה מגדל', 'בונה מגדל'],
      ['draw', 'שמש', 'מצייר שמש', 'מציירת שמש'],
      ['balloon', 'בלון', 'בלון אדום', 'בלון אדום'],
      ['ball', 'כדור', 'זורק כדור', 'זורקת כדור'],
      ['blocks', 'קוביות', 'הרבה קוביות', 'הרבה קוביות'],
      ['give', 'מתנה', 'נותן מתנה', 'נותנת מתנה'],
    ],
    ask: 'במה שיחקנו היום?',
  },
  {
    id: 'street',
    name: 'ברחוב',
    picture: 'garbage',
    words: ['ride', 'push', 'pull', 'walk', 'stand', 'wave_hello', 'car', 'bus', 'garbage', 'bicycle', 'traffic_light', 'house', 'tree', 'dog', 'fast', 'slow', 'near', 'far'],
    sentences: ['s_red_car', 's_blue_car', 's_yellow_car', 's_ride', 's_big_house', 's_small_house', 's_push'],
    stories: ['icecream', 'bike', 'rain'],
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
    words: ['run', 'jump', 'eat', 'drink', 'sleep', 'walk', 'pet', 'dog', 'cat', 'bird', 'fish', 'cow', 'horse', 'rabbit', 'big', 'small', 'fast', 'slow'],
    sentences: ['s_big_dog', 's_small_dog', 's_pet'],
    stories: ['cat', 'lost'],
    choices: [
      ['dog', 'cat', 'כלב או חתול?'],
      ['bird', 'fish', 'ציפור או דג?'],
      ['cow', 'horse', 'פרה או סוס?'],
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
