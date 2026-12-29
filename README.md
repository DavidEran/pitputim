# פטפוטים

אפליקציה לאייפד לתרגול מילים בעברית, לילדים בגיל 3 עד 6 שעובדים עם קלינאי/ת תקשורת. בוחרים או מצלמים כרטיסיות, מקליטים את המילים בקול שלכם, ומשחקים יחד בשבעה משחקים קצרים.

הכול נשמר רק באייפד: אין חשבון, אין פרסומות, ושום דבר לא נשלח לאף אחד. אחרי הפתיחה הראשונה האפליקציה עובדת גם בלי אינטרנט.

## התקנה באייפד

1. פותחים את https://davideran.github.io/pitputim/ בדפדפן **Safari** באייפד.
2. מקישים על כפתור השיתוף (ריבוע עם חץ למעלה), ובוחרים "הוספה למסך הבית".
3. פותחים את פטפוטים **מהאייקון החדש**, ולא מ-Safari. ב-Safari המידע נשמר בנפרד.

## מתחילים

1. בוחרים בן או בת. השם לא חובה.
2. בוחרים 5 עד 10 ציורים מתוך 60, או מצלמים כרטיסיות שיש לכם.
3. מסמנים מילים שכבר מוכרות. מ-3 מילים מוכרות נפתחים גם "נכון / לא נכון" ו"מה חסר?".
4. מקליטים כל מילה: מחזיקים את הכפתור, אומרים, ומשחררים. בפעם הראשונה האייפד מבקש רשות למיקרופון. אפשר לדלג, ואז אתם אומרים את המילה במשחק.

## משחקים יחד

- יושבים ליד הילד או הילדה. האפליקציה אומרת רק את המילים, ואתם אומרים את כל השאר.
- כשהכרטיסייה גדלה, שואלים "מה זה?" או "מה עושים פה?" ומחכים. לא עונים במקומם: אחרי כמה שניות המילה נשמעת לבד.
- הכפתור הקטן בפינה עוצר את המשחק בכל רגע.
- כדי שלא יֵצאו מהאפליקציה בטעות, אפשר להפעיל "גישה מונחית" בהגדרות הנגישות של האייפד.

## חשוב: גיבוי

**מחיקת האייקון ממסך הבית עלולה למחוק את כל הכרטיסיות, ההקלטות וההתקדמות.** פעם בשבוע פותחים את אזור ההורים, "גיבוי ושחזור", ושומרים את הקובץ ב"קבצים" או שולחים אותו לעצמכם. כדי לעבור לאייפד אחר, מתקינים בו את האפליקציה ובוחרים "יש לי קובץ גיבוי" במסך הראשון.

משהו לא עובד? בהגדרות יש "העתקת דוח תקלות". הדוח לא כולל שמות, מילים או תמונות.

הכללים שלפיהם מילה נחשבת מוכרת הם כללי אצבע ולא אבחון.

---

## In English

A Hebrew picture-card vocabulary app for iPad, for children of about 3 to 6 who work with a speech-language pathologist. Parents pick from 60 drawings or photograph their own cards, record the words in their own voice, and play seven short mini-games together with the child. It is a home-screen web app with no account and no analytics: all data stays on the iPad, and it works offline.

The design is in [docs/SPEC.md](docs/SPEC.md).

```sh
npm ci
npm run dev        # the app at http://localhost:5173/pitputim/
npm test
npm run typecheck
npm run build
```

Every push to `main` is tested and deployed to GitHub Pages. This repository is public: never commit names, photos, recordings or backup files.

License: [MIT](LICENSE).
