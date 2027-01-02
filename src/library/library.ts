import list from '../../art/cards.json'
import type { Category, VerbForm, WordKind } from '../db/types'

/** The ready-made drawings that ship with the app (spec §10.1). */
export interface LibraryCard {
  id: string
  label: string
  /** Verbs and feelings: the word without who it is about. It was the whole label until 1.10. */
  word?: string
  category: Category
  /** The id of the opposite adjective. */
  opposite?: string
  /** Verbs and feelings come in two forms, which share `verb`. */
  verb?: string
  form?: VerbForm
  /** Nouns. */
  kind?: WordKind
  /** What to ask about this picture, when the usual question doesn't fit it. */
  ask?: string
  /** Sentences: what each part is about, mostly other cards. Two sentences can differ in only one part. */
  parts?: string[]
  /** Sentences: the card whose drawing it is. */
  picture?: string
  /** A picture of a story (src/library/stories.ts), and not a card to choose. */
  story?: string
  /** Other words of the library that are clearly in the picture too: a ball in "kicks". */
  shows?: string[]
}

const cards = list as LibraryCard[]

/** The cards to choose from: words, and sentences. */
export const LIBRARY = cards.filter((c) => !c.story)

/** The pictures of the ready-made stories, in order. */
export const STORY_CARDS = cards.filter((c) => c.story)

const byId = new Map(cards.map((c) => [c.id, c]))

export const libraryCard = (id: string): LibraryCard | undefined => byId.get(id)

const files = import.meta.glob<string>('../../art/cards/*.svg', { query: '?url', import: 'default', eager: true })

export const libraryUrl = (id: string): string => files[`../../art/cards/${byId.get(id)?.picture ?? id}.svg`]

/** The name of a card in the lists here and in the scenes: a verb or a feeling is named without its form. */
export const baseOf = (card: LibraryCard): string => card.verb ?? card.id

/** A ready-made set. */
export interface Topic {
  name: string
  words: string[]
}

/** Ready-made sets by topic, in groups (spec §10.1). Every card is in at least one of them. */
export const GROUPS: { name: string; topics: Topic[] }[] = [
  {
    name: 'פעולות',
    topics: [
      { name: 'שגרת היום', words: ['wake', 'sleep', 'dress', 'wash_hands', 'brush_teeth', 'comb', 'eat', 'drink', 'shower'] },
      { name: 'בתנועה', words: ['walk', 'run', 'jump', 'climb', 'throw', 'catch', 'kick', 'ride', 'fall', 'swim'] },
      { name: 'בגן', words: ['draw', 'write', 'cut', 'build', 'read', 'listen', 'sit', 'stand'] },
      { name: 'משחקים ומוזיקה', words: ['sing', 'dance', 'play_music', 'hide', 'swing', 'slide', 'blow'] },
      { name: 'עם אחרים', words: ['hug', 'give', 'pet', 'wave_hello', 'phone_call', 'point', 'look', 'laugh', 'cry'] },
      { name: 'עושים בידיים', words: ['opening', 'closing', 'push', 'pull', 'carry', 'pour', 'sweep', 'cook', 'watering', 'pick'] },
    ],
  },
  {
    name: 'איך זה?',
    topics: [
      { name: 'רגשות', words: ['happy', 'sad', 'angry', 'scared', 'surprised', 'tired', 'sick'] },
      { name: 'הפכים: גדול, ארוך, מלא', words: ['big', 'small', 'long', 'short', 'high', 'low', 'full', 'empty', 'open', 'closed'] },
      { name: 'הפכים: נקי, חם, מהיר', words: ['clean', 'dirty', 'wet', 'dry', 'hot', 'cold', 'heavy', 'light', 'fast', 'slow'] },
      { name: 'הפכים: הרבה, עבה, רועש', words: ['many', 'few', 'thick', 'thin', 'broken', 'whole', 'noisy', 'quiet', 'same', 'different'] },
      { name: 'איפה זה?', words: ['up', 'down', 'inside', 'outside', 'near', 'far'] },
      { name: 'צבעים', words: ['red', 'blue', 'yellow', 'green', 'orange_color', 'purple', 'pink', 'brown', 'black', 'white'] },
      { name: 'צורות', words: ['circle', 'square', 'triangle', 'heart', 'star'] },
    ],
  },
  {
    name: 'אוכל',
    topics: [
      { name: 'פירות', words: ['apple', 'banana', 'orange', 'grapes', 'strawberry', 'watermelon', 'melon', 'pear', 'peach', 'lemon'] },
      { name: 'ירקות', words: ['tomato', 'cucumber', 'carrot', 'pepper', 'corn', 'potato', 'lettuce'] },
      { name: 'עוד פירות וירקות', words: ['pineapple', 'mango', 'avocado', 'olives', 'onion', 'eggplant', 'broccoli'] },
      { name: 'ארוחת בוקר', words: ['bread', 'egg', 'cheese', 'butter', 'honey', 'pancakes', 'milk', 'juice', 'water'] },
      { name: 'ארוחת צהריים', words: ['soup', 'rice', 'pasta', 'drumstick', 'salad', 'sandwich', 'water'] },
      { name: 'אוכלים בחוץ', words: ['pizza', 'pita', 'falafel', 'hamburger', 'hotdog', 'fries'] },
      { name: 'מתוקים', words: ['icecream', 'cake', 'cookie', 'chocolate', 'candy', 'donut', 'popcorn'] },
      { name: 'כלי אוכל ומטבח', words: ['cup', 'teaspoon', 'plate', 'fork', 'knife', 'bowl', 'bottle', 'pot', 'pan', 'teapot'] },
    ],
  },
  {
    name: 'חיות',
    topics: [
      { name: 'חיות ליד הבית', words: ['dog', 'cat', 'bird', 'fish', 'rabbit', 'mouse', 'hedgehog', 'turtle', 'parrot'] },
      { name: 'חיות המשק', words: ['cow', 'horse', 'sheep', 'goat', 'pig', 'rooster', 'chick', 'duck'] },
      { name: 'חיות גדולות', words: ['lion', 'tiger', 'elephant', 'giraffe', 'zebra', 'monkey', 'bear', 'hippo', 'kangaroo', 'crocodile'] },
      { name: 'עוד חיות', words: ['fox', 'wolf', 'camel', 'snake', 'frog', 'owl', 'penguin', 'dinosaur'] },
      { name: 'בים', words: ['dolphin', 'whale', 'shark', 'octopus', 'crab', 'fish'] },
      { name: 'קטנטנים', words: ['butterfly', 'bee', 'ant', 'ladybug', 'spider', 'snail', 'worm'] },
    ],
  },
  {
    name: 'הגוף ובגדים',
    topics: [
      { name: 'חלקי הגוף', words: ['hand', 'leg', 'belly', 'eye', 'ear', 'nose', 'mouth', 'hair'] },
      { name: 'עוד חלקי גוף', words: ['finger', 'foot', 'tooth', 'tongue', 'hair'] },
      { name: 'בגדים', words: ['shirt', 'pants', 'gown', 'shoe', 'sock', 'hat', 'coat', 'pajamas'] },
      { name: 'לגשם ולשמש', words: ['coat', 'scarf', 'gloves', 'boots', 'umbrella', 'hat', 'swimsuit', 'flipflops'] },
      { name: 'שמים ולוקחים', words: ['glasses', 'crown', 'ring', 'backpack', 'umbrella'] },
    ],
  },
  {
    name: 'בבית',
    topics: [
      { name: 'בבית', words: ['house', 'door', 'window', 'stairs', 'bed', 'chair', 'table', 'sofa', 'lamp'] },
      { name: 'מכשירים', words: ['fridge', 'washer', 'tv', 'phone', 'computer', 'clock', 'camera', 'flashlight'] },
      { name: 'באמבטיה', words: ['bathtub', 'toilet', 'mirror', 'soap', 'toothbrush', 'towel', 'sponge', 'comb_noun'] },
      { name: 'הולכים לישון', words: ['bed', 'pillow', 'blanket', 'pajamas', 'teddy', 'book', 'lamp', 'moon'] },
      { name: 'חפצים', words: ['key', 'trash', 'bucket', 'basket', 'package', 'candle', 'hammer', 'ladder', 'plaster', 'closet'] },
      { name: 'צעצועים', words: ['ball', 'teddy', 'doll', 'blocks', 'puzzle', 'kite', 'robot', 'bubbles', 'balloon', 'gift'] },
      { name: 'יוצרים ומנגנים', words: ['book', 'pencil', 'crayons', 'paintbrush', 'scissors', 'magnet', 'drum', 'guitar', 'trumpet'] },
    ],
  },
  {
    name: 'בחוץ',
    topics: [
      { name: 'כלי תחבורה', words: ['car', 'bus', 'train', 'plane', 'bicycle', 'motorcycle', 'taxi', 'boat', 'helicopter'] },
      { name: 'רכבי עבודה והצלה', words: ['garbage', 'firetruck', 'ambulance', 'police_car', 'tractor', 'truck', 'helicopter'] },
      { name: 'עוד דברים שנוסעים', words: ['spaceship', 'ship', 'scooter', 'wheelchair', 'wheel', 'traffic_light'] },
      { name: 'מזג האוויר', words: ['sun', 'cloud', 'rain', 'snow', 'lightning', 'rainbow', 'snowman'] },
      { name: 'יום ולילה', words: ['day', 'night', 'sun', 'moon', 'star'] },
      { name: 'צמחים', words: ['tree', 'flower', 'sunflower', 'plant', 'cactus', 'leaves', 'mushroom'] },
      { name: 'מוצאים בטיול', words: ['stone', 'mountain', 'leaves', 'feather', 'nest', 'shell', 'wave', 'fire'] },
      { name: 'בגן השעשועים', words: ['playground', 'playslide', 'swingset', 'swing', 'slide', 'ball', 'tree'] },
    ],
  },
  {
    name: 'אנשים ומקומות',
    topics: [
      { name: 'במשפחה', words: ['baby', 'boy', 'girl', 'grandma', 'grandpa', 'babybottle'] },
      { name: 'מי זה?', words: ['doctor', 'policeman', 'firefighter', 'cook_man', 'teacher', 'builder', 'astronaut', 'princess'] },
      { name: 'לאן הולכים?', words: ['playground', 'school', 'shop', 'hospital', 'sea', 'forest', 'castle', 'tent', 'kitchen', 'bedroom'] },
    ],
  },
  {
    name: 'משפטים',
    topics: [
      { name: 'מי אוכל מה?', words: ['s_boy_eats_apple', 's_boy_eats_banana', 's_girl_eats_apple', 's_girl_eats_banana', 's_boy_eats_icecream', 's_boy_eats_sandwich', 's_girl_eats_icecream', 's_girl_eats_sandwich'] },
      { name: 'מי מחזיק מה?', words: ['s_boy_holds_ball', 's_boy_holds_balloon', 's_girl_holds_ball', 's_girl_holds_balloon', 's_boy_holds_flower', 's_boy_holds_gift', 's_girl_holds_flower', 's_girl_holds_gift'] },
      { name: 'איפה הדובי?', words: ['s_bear_on_chair', 's_bear_under_chair', 's_bear_next_chair', 's_bear_behind_chair', 's_bear_in_box', 's_bear_on_box', 's_bear_next_box', 's_bear_behind_box'] },
      { name: 'איזה צבע?', words: ['s_red_car', 's_blue_car', 's_yellow_car', 's_red_balloon', 's_blue_balloon', 's_yellow_balloon', 's_red_hat', 's_blue_hat', 's_yellow_hat'] },
      { name: 'גדול או קטן?', words: ['s_big_ball', 's_small_ball', 's_big_dog', 's_small_dog', 's_big_house', 's_small_house'] },
      { name: 'מה קורה בחוץ?', words: ['s_ride', 's_kick_m', 's_throw_f', 's_climb_m', 's_pick', 's_watering', 's_pet'] },
      { name: 'מה קורה בבית?', words: ['s_read', 's_draw', 's_drink', 's_brush_teeth', 's_push', 's_build', 's_hug_m'] },
    ],
  },
]

export const TOPICS: Topic[] = GROUPS.flatMap((g) => g.topics)
