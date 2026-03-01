import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

const DEFAULT_TRIVIA = [
  { question: "מהי הפלנטה הגדולה ביותר במערכת השמש?", options: ["מאדים", "צדק", "שבתאי", "נפטון"], answer: "צדק", difficulty: "קל", category: "🔬 מדע" },
  { question: "כמה רגליים לתמנון?", options: ["6", "8", "10", "12"], answer: "8", difficulty: "קל", category: "🐾 חיות" },
  { question: "מהי בירת צרפת?", options: ["לונדון", "ברלין", "פריז", "מדריד"], answer: "פריז", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "כמה צבעים יש בקשת?", options: ["5", "6", "7", "8"], answer: "7", difficulty: "קל", category: "🔬 מדע" },
  { question: "מהי החיה המהירה ביותר בעולם?", options: ["אריה", "ברדלס", "נשר", "סוס"], answer: "ברדלס", difficulty: "קל", category: "🐾 חיות" },
  { question: "כמה יבשות יש בעולם?", options: ["5", "6", "7", "8"], answer: "7", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מהו האיבר הגדול ביותר בגוף האדם?", options: ["הלב", "הכבד", "העור", "המוח"], answer: "העור", difficulty: "בינוני", category: "🔬 מדע" },
  { question: "באיזו מדינה נמצא מגדל אייפל?", options: ["איטליה", "צרפת", "ספרד", "גרמניה"], answer: "צרפת", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מהו היסוד הכימי של מים?", options: ["H2O", "CO2", "O2", "NaCl"], answer: "H2O", difficulty: "בינוני", category: "🔬 מדע" },
  { question: "כמה שיניים יש לאדם בוגר?", options: ["28", "30", "32", "34"], answer: "32", difficulty: "בינוני", category: "🔬 מדע" },
  { question: "מי המציא את הטלפון?", options: ["אדיסון", "בל", "טסלה", "מרקוני"], answer: "בל", difficulty: "בינוני", category: "📚 היסטוריה" },
  { question: "מהו האוקיינוס הגדול ביותר?", options: ["האטלנטי", "השקט", "ההודי", "הצפוני"], answer: "השקט", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "כמה עצמות יש בגוף האדם הבוגר?", options: ["186", "206", "226", "256"], answer: "206", difficulty: "קשה", category: "🔬 מדע" },
  { question: "מהי המדינה הגדולה ביותר בעולם?", options: ["סין", "ארה״ב", "קנדה", "רוסיה"], answer: "רוסיה", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "באיזה כוכב לכת יש טבעות?", options: ["צדק", "שבתאי", "נפטון", "כולם"], answer: "כולם", difficulty: "קשה", category: "🔬 מדע" },
  { question: "מהי השפה הנפוצה ביותר בעולם?", options: ["אנגלית", "ספרדית", "סינית", "הינדי"], answer: "סינית", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "כמה לבבות לתמנון?", options: ["1", "2", "3", "4"], answer: "3", difficulty: "קשה", category: "🐾 חיות" },
  { question: "מהו ההר הגבוה ביותר בעולם?", options: ["קילימנג׳רו", "אוורסט", "מון בלאן", "K2"], answer: "אוורסט", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מי צייר את המונה ליזה?", options: ["פיקאסו", "ואן גוך", "דה וינצ׳י", "מיכלאנג׳לו"], answer: "דה וינצ׳י", difficulty: "בינוני", category: "📚 היסטוריה" },
  { question: "מהי החיה הגדולה ביותר שחיה אי פעם?", options: ["דינוזאור", "לוויתן כחול", "כריש מגלודון", "פיל"], answer: "לוויתן כחול", difficulty: "בינוני", category: "🐾 חיות" },
  { question: "כמה דקות יש ביום?", options: ["1,240", "1,340", "1,440", "1,540"], answer: "1,440", difficulty: "בינוני", category: "🧠 ידע כללי" },
  { question: "מהי בירת יפן?", options: ["אוסקה", "טוקיו", "קיוטו", "הירושימה"], answer: "טוקיו", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מאיזה חומר עשוי יהלום?", options: ["זכוכית", "מתכת", "פחמן", "סיליקון"], answer: "פחמן", difficulty: "בינוני", category: "🔬 מדע" },
  { question: "מי היה הנשיא הראשון של ארצות הברית?", options: ["לינקולן", "וושינגטון", "ג׳פרסון", "אדמס"], answer: "וושינגטון", difficulty: "בינוני", category: "📚 היסטוריה" },
  { question: "כמה צלעות יש בגוף האדם?", options: ["20", "22", "24", "26"], answer: "24", difficulty: "קשה", category: "🔬 מדע" },
  { question: "מהו הנהר הארוך ביותר בעולם?", options: ["הנילוס", "האמזונס", "המיסיסיפי", "היאנגצה"], answer: "הנילוס", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "לאיזו חיה יש את השינה הארוכה ביותר?", options: ["חתול", "דב", "שבלול", "עטלף"], answer: "שבלול", difficulty: "קשה", category: "🐾 חיות" },
  { question: "כמה שחקנים יש בקבוצת כדורגל?", options: ["9", "10", "11", "12"], answer: "11", difficulty: "קל", category: "🧠 ידע כללי" },
  { question: "מאיזו מדינה מגיעה הפיצה?", options: ["צרפת", "ספרד", "איטליה", "יוון"], answer: "איטליה", difficulty: "קל", category: "🧠 ידע כללי" },
  { question: "מהו הכוכב הקרוב ביותר לכדור הארץ?", options: ["נוגה", "מאדים", "כוכב חמה", "השמש"], answer: "השמש", difficulty: "קל", category: "🔬 מדע" },
  { question: "באיזו שנה הומצא האינטרנט?", options: ["1969", "1983", "1991", "2000"], answer: "1983", difficulty: "קשה", category: "📚 היסטוריה" },
  { question: "מהי החיה הכי רעילה בעולם?", options: ["נחש קוברה", "מדוזת קופסה", "עקרב", "עכביש"], answer: "מדוזת קופסה", difficulty: "קשה", category: "🐾 חיות" },
  { question: "כמה אוקיינוסים יש בעולם?", options: ["3", "4", "5", "6"], answer: "5", difficulty: "קל", category: "🌍 גיאוגרפיה" },
  { question: "מהו המתכת היקרה ביותר?", options: ["זהב", "כסף", "פלטינה", "רודיום"], answer: "רודיום", difficulty: "קשה", category: "🔬 מדע" },
  { question: "כמה כרומוזומים יש לאדם?", options: ["23", "44", "46", "48"], answer: "46", difficulty: "קשה", category: "🔬 מדע" },
  { question: "מהו הפרח הגדול ביותר בעולם?", options: ["חמנייה", "רפלזיה", "לוטוס", "שושנה"], answer: "רפלזיה", difficulty: "קשה", category: "🔬 מדע" },
  { question: "באיזו מדינה הומצא השוקולד?", options: ["שווייץ", "בלגיה", "מקסיקו", "צרפת"], answer: "מקסיקו", difficulty: "בינוני", category: "📚 היסטוריה" },
  { question: "מי כתב את הארי פוטר?", options: ["ג׳יי קיי רולינג", "רואלד דאל", "סי אס לואיס", "טולקין"], answer: "ג׳יי קיי רולינג", difficulty: "קל", category: "🧠 ידע כללי" },
  { question: "כמה כוכבי לכת יש במערכת השמש?", options: ["7", "8", "9", "10"], answer: "8", difficulty: "קל", category: "🔬 מדע" },
  { question: "מהי העיר הגדולה ביותר בעולם?", options: ["ניו יורק", "טוקיו", "שנחאי", "מקסיקו סיטי"], answer: "טוקיו", difficulty: "בינוני", category: "🌍 גיאוגרפיה" },
  { question: "כמה גרם יש בקילוגרם?", options: ["10", "100", "1000", "10000"], answer: "1000", difficulty: "קל", category: "🧠 ידע כללי" },
  { question: "מהי החיה האיטית ביותר בעולם?", options: ["צב", "עצלן", "שבלול", "חמור"], answer: "עצלן", difficulty: "בינוני", category: "🐾 חיות" },
];

const DEFAULT_TRUE_FALSE = [
  { statement: "לדולפינים יש שמות", isTrue: true, explanation: "דולפינים משתמשים בצלילים ייחודיים כדי לקרוא זה לזה" },
  { statement: "השמש היא כוכב", isTrue: true, explanation: "השמש היא כוכב ננסי צהוב" },
  { statement: "לעכבישים יש 6 רגליים", isTrue: false, explanation: "לעכבישים יש 8 רגליים" },
  { statement: "החומה הסינית נראית מהחלל", isTrue: false, explanation: "החומה צרה מדי כדי להיראות מהחלל בעין רגילה" },
  { statement: "בננות הן פירות של עשב", isTrue: true, explanation: "צמח הבננה הוא למעשה עשב ענק" },
  { statement: "יהלומים עשויים מפחמן", isTrue: true, explanation: "יהלומים הם צורה גבישית של פחמן" },
  { statement: "לתמנון יש 3 לבבות", isTrue: true, explanation: "שני לבבות מזרימים דם לזימים ואחד לשאר הגוף" },
  { statement: "הירח מאיר באור עצמי", isTrue: false, explanation: "הירח מחזיר את אור השמש" },
  { statement: "עצם הירך היא העצם הארוכה ביותר בגוף", isTrue: true, explanation: "עצם הירך היא העצם הארוכה והחזקה ביותר" },
  { statement: "לדבש יש תאריך תפוגה", isTrue: false, explanation: "דבש יכול להישמר אלפי שנים בלי להתקלקל" },
  { statement: "כוכב הלכת הגדול ביותר הוא צדק", isTrue: true, explanation: "צדק הוא כוכב הלכת הגדול במערכת השמש" },
  { statement: "לפינגווינים יש ברכיים", isTrue: true, explanation: "הברכיים שלהם מוסתרות בתוך הגוף" },
  { statement: "המים חמים קופאים מהר יותר ממים קרים", isTrue: true, explanation: "תופעה זו נקראת אפקט מפמבה" },
  { statement: "יש יותר כוכבים ביקום מגרגירי חול על כדור הארץ", isTrue: true, explanation: "ההערכה היא שיש כ-200 ביליון טריליון כוכבים" },
  { statement: "ברקים לא פוגעים באותו מקום פעמיים", isTrue: false, explanation: "ברקים יכולים לפגוע באותו מקום הרבה פעמים" },
  { statement: "לג׳ירפה יש אותו מספר חוליות צוואר כמו לאדם", isTrue: true, explanation: "לשניהם 7 חוליות צוואר" },
  { statement: "נמלים יכולות לשאת פי 50 ממשקלן", isTrue: true, explanation: "השרירים שלהן חזקים מאוד ביחס לגודלן" },
  { statement: "שבלולים ישנים 3 שנים ברציפות", isTrue: true, explanation: "שבלולים יכולים לישון עד 3 שנים בתנאים קיצוניים" },
  { statement: "העין האנושית יכולה להבחין במיליון צבעים", isTrue: true, explanation: "העין מבחינה בכ-10 מיליון גוונים שונים" },
  { statement: "קנגורו לא יכול ללכת אחורה", isTrue: true, explanation: "המבנה של הרגליים והזנב מונע הליכה לאחור" },
  { statement: "מוח האדם לא מרגיש כאב", isTrue: true, explanation: "למוח עצמו אין קולטני כאב" },
  { statement: "שיער אדם גדל מהר יותר בחורף", isTrue: false, explanation: "שיער גדל מהר יותר בקיץ" },
  { statement: "חתולים יכולים לטעום מתוק", isTrue: false, explanation: "לחתולים אין קולטנים למתוק" },
  { statement: "עפרון ממוצע יכול לצייר קו באורך 56 ק״מ", isTrue: true, explanation: "עפרון מכיל מספיק גרפיט לקו ארוך מאוד" },
  { statement: "ציפורניים גדלות באותה מהירות", isTrue: false, explanation: "ציפורני הידיים גדלות מהר יותר מציפורני הרגליים" },
  { statement: "לכל אדם טביעת לשון ייחודית", isTrue: true, explanation: "טביעת הלשון ייחודית כמו טביעת אצבע" },
  { statement: "סוסים יכולים לישון בעמידה", isTrue: true, explanation: "לסוסים יש מנגנון נעילת רגליים" },
  { statement: "המדבר הגדול ביותר בעולם הוא סהרה", isTrue: false, explanation: "אנטארקטיקה היא המדבר הגדול ביותר" },
  { statement: "לתות שדה יש זרעים מבחוץ", isTrue: true, explanation: "תות שדה הוא הפרי היחיד עם זרעים מבחוץ" },
  { statement: "הכוכב הקרוב ביותר לשמש הוא מאדים", isTrue: false, explanation: "כוכב חמה הוא הקרוב ביותר לשמש" },
  { statement: "תנינים לא יכולים להוציא לשון", isTrue: true, explanation: "הלשון שלהם מחוברת לרצפת הפה" },
  { statement: "לזברה פסים שחורים על רקע לבן", isTrue: false, explanation: "לזברה פסים לבנים על רקע שחור" },
];

const DEFAULT_EMOJI_QUIZ = [
  { emojis: "🦁👑", answer: "מלך האריות", options: ["מלך האריות", "ספר הג׳ונגל", "מדגסקר", "הקרקס"] },
  { emojis: "❄️👸", answer: "מלכת השלג", options: ["מלכת השלג", "שלגיה", "מוצאת חן", "פרוזן"] },
  { emojis: "🐠🔍", answer: "נמו", options: ["נמו", "הסנפיר הקטן", "בת הים", "צב הים"] },
  { emojis: "🧙‍♂️💍", answer: "שר הטבעות", options: ["שר הטבעות", "הארי פוטר", "נרניה", "המכשף"] },
  { emojis: "🕷️🦸", answer: "ספיידרמן", options: ["ספיידרמן", "באטמן", "סופרמן", "האלק"] },
  { emojis: "🧛‍♂️🏰", answer: "דרקולה", options: ["דרקולה", "פרנקנשטיין", "האריה", "שרק"] },
  { emojis: "🐭👨‍🍳", answer: "רטטוי", options: ["רטטוי", "רמי", "העכבר הקטן", "הטבח"] },
  { emojis: "🏴‍☠️🦜", answer: "שודדי הקאריביים", options: ["שודדי הקאריביים", "פיטר פן", "אי המטמון", "הספינה"] },
  { emojis: "🤖❤️🌱", answer: "וול-אי", options: ["וול-אי", "רובוטים", "הברזל הענק", "טרנספורמרס"] },
  { emojis: "🐉🔥", answer: "איך לאלף דרקון", options: ["איך לאלף דרקון", "הדרקון האחרון", "הובביט", "שרק"] },
  { emojis: "🧸🍯", answer: "פו הדב", options: ["פו הדב", "פדינגטון", "הדב יוגי", "ברניקו"] },
  { emojis: "🦇🌃", answer: "באטמן", options: ["באטמן", "ספיידרמן", "זורו", "הצל"] },
  { emojis: "👸🐸", answer: "הנסיכה והצפרדע", options: ["הנסיכה והצפרדע", "שלגיה", "שושנה", "סינדרלה"] },
  { emojis: "🚗⚡", answer: "מכוניות", options: ["מכוניות", "מירוץ מטורף", "מהיר ועצבני", "הנוסעים"] },
  { emojis: "👨‍🚀🌕", answer: "נחיתה על הירח", options: ["נחיתה על הירח", "מלחמת הכוכבים", "אפולו", "החלל"] },
  { emojis: "🐒🍌👑", answer: "מלך הקופים", options: ["מלך הקופים", "טרזן", "ספר הג׳ונגל", "קינג קונג"] },
  { emojis: "🧜‍♀️🌊", answer: "בת הים הקטנה", options: ["בת הים הקטנה", "מואנה", "אטלנטיס", "ים של אהבה"] },
  { emojis: "🏠⬆️🎈", answer: "UP - למעלה", options: ["UP - למעלה", "הבית המעופף", "בלונים", "פיטר פן"] },
  { emojis: "🐘👶", answer: "דמבו", options: ["דמבו", "הפיל הקטן", "בבר", "הג׳ונגל"] },
  { emojis: "⭐🤠", answer: "צעצוע של סיפור", options: ["צעצוע של סיפור", "הקאובוי", "וודי", "באז"] },
  { emojis: "🦈🔱", answer: "אקוומן", options: ["אקוומן", "נמו", "כריש", "פוסידון"] },
  { emojis: "👧🌈☁️", answer: "הקוסם מארץ עוץ", options: ["הקוסם מארץ עוץ", "הקשת", "פיטר פן", "אליס בארץ הפלאות"] },
  { emojis: "🎃👻", answer: "הלואין", options: ["הלואין", "קספר", "שדים", "הרפתקה"] },
  { emojis: "🐱🥾", answer: "החתול במגפיים", options: ["החתול במגפיים", "שרק", "גארפילד", "חתול בסתיו"] },
  { emojis: "🧊⛵🌊", answer: "טיטאניק", options: ["טיטאניק", "הקרחון", "מואנה", "הספינה"] },
  { emojis: "🏹🍎👸", answer: "שלגיה", options: ["שלגיה", "אמיצה", "רובין הוד", "הנסיכה"] },
  { emojis: "🐷🐷🐷🏠", answer: "שלושת החזרזירים", options: ["שלושת החזרזירים", "חוות החיות", "שרלוט", "בייב"] },
  { emojis: "🧞‍♂️🪔", answer: "אלאדין", options: ["אלאדין", "עלי באבא", "הנסיך", "סינדבד"] },
  { emojis: "🐝🍯🌸", answer: "סרט הדבורים", options: ["סרט הדבורים", "פו הדב", "מאיה הדבורה", "האביב"] },
];

const DEFAULT_WORD_GUESS = [
  { word: "שמש", hint: "מאירה ביום" },
  { word: "ירח", hint: "מאיר בלילה" },
  { word: "כוכב", hint: "נוצץ בשמיים" },
  { word: "פרח", hint: "גדל בגינה" },
  { word: "דג", hint: "חי במים" },
  { word: "חתול", hint: "חיית מחמד שמיילת" },
  { word: "כלב", hint: "החבר הכי טוב של האדם" },
  { word: "ספר", hint: "קוראים אותו" },
  { word: "בית", hint: "גרים בו" },
  { word: "עץ", hint: "גדל מזרע" },
  { word: "גשם", hint: "יורד מהשמיים" },
  { word: "שלג", hint: "לבן וקר" },
  { word: "ים", hint: "מלא מים מלוחים" },
  { word: "ציפור", hint: "עפה בשמיים" },
  { word: "פרפר", hint: "חרק יפה עם כנפיים" },
  { word: "תפוח", hint: "פרי אדום או ירוק" },
  { word: "לב", hint: "דופק בתוכנו" },
  { word: "אריה", hint: "מלך החיות" },
  { word: "פיל", hint: "החיה הכי גדולה ביבשה" },
  { word: "קשת", hint: "צבעונית אחרי הגשם" },
];

const DEFAULT_ODD_ONE_OUT = [
  { category: "פירות", items: [{ emoji: "🍎", label: "תפוח" }, { emoji: "🍌", label: "בננה" }, { emoji: "🍊", label: "תפוז" }], odd: { emoji: "🚗", label: "מכונית" }, explanation: "מכונית אינה פרי" },
  { category: "בעלי חיים", items: [{ emoji: "🐕", label: "כלב" }, { emoji: "🐈", label: "חתול" }, { emoji: "🐰", label: "ארנב" }], odd: { emoji: "📚", label: "ספר" }, explanation: "ספר אינו בעל חיים" },
  { category: "כלי רכב", items: [{ emoji: "🚗", label: "מכונית" }, { emoji: "🚌", label: "אוטובוס" }, { emoji: "✈️", label: "מטוס" }], odd: { emoji: "🌸", label: "פרח" }, explanation: "פרח אינו כלי רכב" },
  { category: "כלי נגינה", items: [{ emoji: "🎸", label: "גיטרה" }, { emoji: "🎹", label: "פסנתר" }, { emoji: "🥁", label: "תוף" }], odd: { emoji: "🐟", label: "דג" }, explanation: "דג אינו כלי נגינה" },
  { category: "חלקי גוף", items: [{ emoji: "👁️", label: "עין" }, { emoji: "👂", label: "אוזן" }, { emoji: "👃", label: "אף" }], odd: { emoji: "🌳", label: "עץ" }, explanation: "עץ אינו חלק מהגוף" },
  { category: "ציוד לימודי", items: [{ emoji: "✏️", label: "עיפרון" }, { emoji: "📏", label: "סרגל" }, { emoji: "📓", label: "מחברת" }], odd: { emoji: "🍕", label: "פיצה" }, explanation: "פיצה אינה ציוד לימודי" },
  { category: "מזג אוויר", items: [{ emoji: "☀️", label: "שמש" }, { emoji: "🌧️", label: "גשם" }, { emoji: "❄️", label: "שלג" }], odd: { emoji: "🪑", label: "כיסא" }, explanation: "כיסא אינו תופעת מזג אוויר" },
  { category: "ביגוד", items: [{ emoji: "👕", label: "חולצה" }, { emoji: "👖", label: "מכנסיים" }, { emoji: "🧦", label: "גרביים" }], odd: { emoji: "🏀", label: "כדור" }, explanation: "כדור אינו בגד" },
  { category: "מזון מהיר", items: [{ emoji: "🍕", label: "פיצה" }, { emoji: "🍔", label: "המבורגר" }, { emoji: "🌭", label: "נקניקייה" }], odd: { emoji: "🎈", label: "בלון" }, explanation: "בלון אינו מזון" },
  { category: "ספורט", items: [{ emoji: "⚽", label: "כדורגל" }, { emoji: "🏀", label: "כדורסל" }, { emoji: "🎾", label: "טניס" }], odd: { emoji: "📱", label: "טלפון" }, explanation: "טלפון אינו ענף ספורט" },
  { category: "יצורי ים", items: [{ emoji: "🐟", label: "דג" }, { emoji: "🐙", label: "תמנון" }, { emoji: "🦀", label: "סרטן" }], odd: { emoji: "🎩", label: "כובע" }, explanation: "כובע אינו יצור ים" },
  { category: "רהיטים", items: [{ emoji: "🪑", label: "כיסא" }, { emoji: "🛋️", label: "ספה" }, { emoji: "🛏️", label: "מיטה" }], odd: { emoji: "🌈", label: "קשת" }, explanation: "קשת אינה רהיט" },
  { category: "צמחים", items: [{ emoji: "🌳", label: "עץ" }, { emoji: "🌸", label: "פרח" }, { emoji: "🌿", label: "עשב" }], odd: { emoji: "🎵", label: "מוזיקה" }, explanation: "מוזיקה אינה צמח" },
  { category: "משקאות", items: [{ emoji: "🥛", label: "חלב" }, { emoji: "☕", label: "קפה" }, { emoji: "🧃", label: "מיץ" }], odd: { emoji: "🎒", label: "תיק" }, explanation: "תיק אינו משקה" },
  { category: "קינוחים", items: [{ emoji: "🍰", label: "עוגה" }, { emoji: "🍦", label: "גלידה" }, { emoji: "🍫", label: "שוקולד" }], odd: { emoji: "🚲", label: "אופניים" }, explanation: "אופניים אינם קינוח" },
  { category: "מבנים", items: [{ emoji: "🏠", label: "בית" }, { emoji: "🏫", label: "בית ספר" }, { emoji: "🏥", label: "בית חולים" }], odd: { emoji: "🌙", label: "ירח" }, explanation: "ירח אינו מבנה" },
  { category: "עונות השנה", items: [{ emoji: "🌸", label: "אביב" }, { emoji: "☀️", label: "קיץ" }, { emoji: "🍂", label: "סתיו" }], odd: { emoji: "🎭", label: "תיאטרון" }, explanation: "תיאטרון אינו עונה" },
  { category: "ירקות", items: [{ emoji: "🥕", label: "גזר" }, { emoji: "🥒", label: "מלפפון" }, { emoji: "🍅", label: "עגבנייה" }], odd: { emoji: "🎯", label: "מטרה" }, explanation: "מטרה אינה ירק" },
  { category: "חרקים", items: [{ emoji: "🐝", label: "דבורה" }, { emoji: "🦋", label: "פרפר" }, { emoji: "🐛", label: "זחל" }], odd: { emoji: "🎨", label: "צבע" }, explanation: "צבע אינו חרק" },
  { category: "ציפורים", items: [{ emoji: "🦜", label: "תוכי" }, { emoji: "🦅", label: "נשר" }, { emoji: "🐧", label: "פינגווין" }], odd: { emoji: "🎪", label: "קרקס" }, explanation: "קרקס אינו ציפור" },
  { category: "מקצועות", items: [{ emoji: "👨‍⚕️", label: "רופא" }, { emoji: "👨‍🏫", label: "מורה" }, { emoji: "👨‍🍳", label: "טבח" }], odd: { emoji: "🏔️", label: "הר" }, explanation: "הר אינו מקצוע" },
  { category: "רגשות", items: [{ emoji: "😀", label: "שמח" }, { emoji: "😢", label: "עצוב" }, { emoji: "😡", label: "כועס" }], odd: { emoji: "🏠", label: "בית" }, explanation: "בית אינו רגש" },
  { category: "כלי מטבח", items: [{ emoji: "🍽️", label: "צלחת" }, { emoji: "🥄", label: "כפית" }, { emoji: "🔪", label: "סכין" }], odd: { emoji: "🎸", label: "גיטרה" }, explanation: "גיטרה אינה כלי מטבח" },
  { category: "צורות", items: [{ emoji: "⭐", label: "כוכב" }, { emoji: "🔵", label: "עיגול" }, { emoji: "🔺", label: "משולש" }], odd: { emoji: "🐕", label: "כלב" }, explanation: "כלב אינו צורה" },
  { category: "חגים", items: [{ emoji: "🕯️", label: "חנוכה" }, { emoji: "🍎", label: "ראש השנה" }, { emoji: "🌿", label: "סוכות" }], odd: { emoji: "🚀", label: "טיל" }, explanation: "טיל אינו חג" },
  { category: "כוכבי לכת", items: [{ emoji: "🪐", label: "שבתאי" }, { emoji: "🔴", label: "מאדים" }, { emoji: "🟤", label: "צדק" }], odd: { emoji: "🍌", label: "בננה" }, explanation: "בננה אינה כוכב לכת" },
];

const DEFAULTS: Record<string, unknown[]> = {
  trivia: DEFAULT_TRIVIA,
  "true-or-false": DEFAULT_TRUE_FALSE,
  "emoji-quiz": DEFAULT_EMOJI_QUIZ,
  "word-guess": DEFAULT_WORD_GUESS,
  "odd-one-out": DEFAULT_ODD_ONE_OUT,
};

const DEFAULT_COUNTS: Record<string, number> = {
  trivia: 15,
  "true-or-false": 15,
  "emoji-quiz": 15,
  "word-guess": 20,
  "odd-one-out": 12,
};

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "אין הרשאת מנהל" }, { status: 403 });
  }

  try {
    const { gameType } = await request.json();

    if (!gameType || !DEFAULTS[gameType]) {
      return NextResponse.json({ error: "סוג משחק לא תקין" }, { status: 400 });
    }

    const existing = await prisma.question.count({ where: { gameType } });
    if (existing > 0) {
      return NextResponse.json({
        error: "כבר יש שאלות למשחק זה. מחק אותן קודם או הוסף ידנית.",
      }, { status: 400 });
    }

    const items = DEFAULTS[gameType];
    await prisma.question.createMany({
      data: items.map((item) => ({
        gameType,
        data: JSON.stringify(item),
      })),
    });

    await prisma.gameConfig.upsert({
      where: { gameType },
      update: {},
      create: { gameType, questionCount: DEFAULT_COUNTS[gameType] || 15 },
    });

    return NextResponse.json({
      success: true,
      count: items.length,
    });
  } catch {
    return NextResponse.json(
      { error: "שגיאה בייבוא שאלות ברירת מחדל" },
      { status: 500 }
    );
  }
}
