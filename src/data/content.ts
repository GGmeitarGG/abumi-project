export interface CategoryCard {
  id: string;
  emoji: string;
  title: string;
  href: string;
  description: string;
  color: string;
}

export interface GameItem {
  id: string;
  title: string;
  description: string;
  category: "הרפתקה" | "פאזל" | "קלאסי" | "יצירה" | "חשיבה" | "חידון";
  href: string;
  emoji: string;
}

export interface ParentTip {
  id: string;
  title: string;
  text: string;
  emoji: string;
}

export const categoryCards: CategoryCard[] = [
  {
    id: "games",
    emoji: "🎮",
    title: "משחקים",
    href: "/games",
    description: "משחקים חמודים שעובדים ישר — בחרו ושחקו!",
    color: "bg-primary-light",
  },
  {
    id: "brain-games",
    emoji: "🧠",
    title: "משחקי חשיבה",
    href: "/brain-games",
    description: "אתגרו את המוח עם זיכרון, תגובה ומהירות.",
    color: "bg-secondary-light",
  },
  {
    id: "challenges",
    emoji: "🧩",
    title: "אתגרים",
    href: "/challenges",
    description: "אתגרי תמונות מהנים — נסו לפתור וגלו את התשובה!",
    color: "bg-secondary-light",
  },
  {
    id: "gallery",
    emoji: "🖼️",
    title: "גלריית ציורים",
    href: "/gallery",
    description: "ציורים של ילדים מכל הארץ — פרסמו גם אתם!",
    color: "bg-peach-light",
  },
  {
    id: "coloring",
    emoji: "🎨",
    title: "דפי צביעה",
    href: "/coloring",
    description: "ציור חופשי בצבעים רכים ונעימים.",
    color: "bg-mint-light",
  },
  {
    id: "calm",
    emoji: "🌙",
    title: "פינת רוגע",
    href: "/calm",
    description: "נשימות ומרחב שקט להירגעות.",
    color: "bg-lavender",
  },
  {
    id: "parents",
    emoji: "👨‍👩‍👧",
    title: "להורים",
    href: "/parents",
    description: "טיפים וכלים פשוטים לעזרה בזמן לחץ.",
    color: "bg-rose-light",
  },
];

export const games: GameItem[] = [
  {
    id: "tic-tac-toe",
    title: "איקס עיגול",
    description: "המשחק הקלאסי — שחקו נגד המחשב או נגד חבר!",
    category: "קלאסי",
    href: "/games/tic-tac-toe",
    emoji: "❌",
  },
  {
    id: "snake",
    title: "נחש",
    description: "הנחש הרעב — אכלו פירות וגדלו בלי לפגוע בעצמכם!",
    category: "הרפתקה",
    href: "/games/snake",
    emoji: "🐍",
  },
  {
    id: "whack-a-mole",
    title: "הכה בחפרפרת",
    description: "לחצו על החפרפרות שצצות כמה שיותר מהר!",
    category: "הרפתקה",
    href: "/games/whack-a-mole",
    emoji: "🔨",
  },
  {
    id: "math-quiz",
    title: "חידון חשבון",
    description: "כמה תרגילי חשבון תצליחו לפתור בזמן?",
    category: "חשיבה",
    href: "/games/math-quiz",
    emoji: "🔢",
  },
  {
    id: "simon",
    title: "סיימון אומר",
    description: "זכרו את רצף הצבעים והחזרו עליו — כמה שלבים תגיעו?",
    category: "חשיבה",
    href: "/games/simon",
    emoji: "🎵",
  },
  {
    id: "word-guess",
    title: "נחש את המילה",
    description: "נחשו את המילה הסודית אות אחר אות!",
    category: "פאזל",
    href: "/games/word-guess",
    emoji: "📝",
  },
  {
    id: "puzzle-15",
    title: "פאזל 15",
    description: "סדרו את המספרים 1-15 בסדר הנכון — פאזל הזזה קלאסי.",
    category: "פאזל",
    href: "/games/puzzle-15",
    emoji: "🧩",
  },
  {
    id: "bubble-pop",
    title: "פיצוץ בועות",
    description: "פוצצו כמה שיותר בועות צבעוניות לפני שהן נעלמות!",
    category: "יצירה",
    href: "/games/bubble-pop",
    emoji: "🫧",
  },
  {
    id: "emoji-catch",
    title: "תפוס את האימוג׳י",
    description: "תפסו את האימוג׳ים הנופלים — אבל רק את הנכונים!",
    category: "הרפתקה",
    href: "/games/emoji-catch",
    emoji: "🧺",
  },
  {
    id: "color-match",
    title: "התאמת צבעים",
    description: "האם שם הצבע מתאים לצבע שלו? ענו כמה שיותר מהר!",
    category: "חשיבה",
    href: "/games/color-match",
    emoji: "🎨",
  },
  {
    id: "flag-quiz",
    title: "חידון דגלים",
    description: "זהו את המדינה לפי הדגל — כמה דגלים תכירו?",
    category: "חידון",
    href: "/games/flag-quiz",
    emoji: "🏳️",
  },
  {
    id: "true-or-false",
    title: "נכון או לא נכון",
    description: "עובדות מפתיעות — תחליטו אם הן אמת או שקר!",
    category: "חידון",
    href: "/games/true-or-false",
    emoji: "✅",
  },
  {
    id: "emoji-quiz",
    title: "חידון אימוג׳ים",
    description: "נחשו מה מסתתר מאחורי שילוב האימוג׳ים!",
    category: "חידון",
    href: "/games/emoji-quiz",
    emoji: "🤔",
  },
  {
    id: "trivia",
    title: "טריוויה לילדים",
    description: "שאלות ידע כללי מגוונות ומהנות — כמה תדעו?",
    category: "חידון",
    href: "/games/trivia",
    emoji: "🏆",
  },
  {
    id: "number-sequence",
    title: "סדרות מספרים",
    description: "מצאו את המספר הבא בסדרה — חשיבה מתמטית!",
    category: "חשיבה",
    href: "/games/number-sequence",
    emoji: "🔣",
  },
  {
    id: "odd-one-out",
    title: "מי לא שייך",
    description: "מצאו את הפריט שלא שייך לקבוצה!",
    category: "חשיבה",
    href: "/games/odd-one-out",
    emoji: "🔍",
  },
  {
    id: "word-scramble",
    title: "ערבוב אותיות",
    description: "סדרו את האותיות המבולבלות למילה הנכונה!",
    category: "פאזל",
    href: "/games/word-scramble",
    emoji: "🔤",
  },
  {
    id: "pair-match",
    title: "התאמת זוגות",
    description: "חברו בין מושגים שקשורים זה לזה — כמה זוגות תמצאו?",
    category: "חשיבה",
    href: "/games/pair-match",
    emoji: "🔗",
  },
  {
    id: "rock-paper-scissors",
    title: "אבן נייר ומספריים",
    description: "המשחק הקלאסי — תצליחו לנצח את המחשב?",
    category: "קלאסי",
    href: "/games/rock-paper-scissors",
    emoji: "✊",
  },
  {
    id: "connect-four",
    title: "4 בשורה",
    description: "סדרו 4 אסימונים ברצף לפני היריב!",
    category: "קלאסי",
    href: "/games/connect-four",
    emoji: "🔴",
  },
  {
    id: "catch-stars",
    title: "תפוס כוכבים",
    description: "תפסו כמה שיותר כוכבים נופלים לפני שהזמן נגמר!",
    category: "הרפתקה",
    href: "/games/catch-stars",
    emoji: "⭐",
  },
  {
    id: "word-search",
    title: "חיפוש מילים",
    description: "מצאו את כל המילים המוסתרות בתוך לוח האותיות!",
    category: "פאזל",
    href: "/games/word-search",
    emoji: "🔎",
  },
];

export const parentTips: ParentTip[] = [
  {
    id: "routine",
    title: "שגרה קטנה שמרגיעה",
    emoji: "📋",
    text: "צרו סדר יום קצר וברור: משחק, נשימה, חטיף, סיפור. ודאות עוזרת לילדים להרגיש בטוחים.",
  },
  {
    id: "name-feeling",
    title: "לתת שם לרגש",
    emoji: "💬",
    text: 'שאלו בעדינות: "מה את/ה מרגיש/ה עכשיו?" — כשנותנים שם לרגש, הלחץ בדרך כלל יורד.',
  },
  {
    id: "body-reset",
    title: "איפוס גוף של דקה",
    emoji: "🫁",
    text: "שאיפה איטית 4 שניות, נשיפה איטית 6 שניות, 5 פעמים. אפשר לעשות זאת יחד עם הילד.",
  },
  {
    id: "safe-space",
    title: "פינה בטוחה",
    emoji: "🏕️",
    text: "הכינו פינה קטנה עם שמיכה, כרית וצעצוע אהוב. מקום פיזי מוגן עוזר לתחושת ביטחון.",
  },
  {
    id: "limit-news",
    title: "הגבלת חשיפה לחדשות",
    emoji: "📵",
    text: "הימנעו מצפייה בחדשות ליד ילדים. הסבירו בקצרה ובפשטות מה קורה — ללא פרטים מפחידים.",
  },
  {
    id: "play-together",
    title: "שחקו יחד",
    emoji: "🤝",
    text: "גם 10 דקות של משחק משותף מעבירות מסר חזק של ביטחון ואהבה.",
  },
];
