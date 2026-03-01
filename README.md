# 🏠 אבומי — בית דיגיטלי חם במקלט

A warm, calming entertainment website for kids and families staying in shelters during wartime.
Built with love, softness, and emotional safety in mind.

## ✨ Features

- **🎮 Games** — Embedded HTML5 games with one-click play, search, and favorites
- **🧠 Brain Games** — Memory match, reaction time test, click speed challenge
- **🎨 Coloring** — Free-draw canvas with colors, brush sizes, undo, and save
- **🌙 Calm Corner** — Breathing exercises and ambient sound generator (rain, ocean, wind, tones)
- **👨‍👩‍👧 Parents** — Tips for managing stress, plus emergency hotline numbers
- **🌓 Dark Mode** — Soft dark theme toggle
- **📱 Mobile-First** — Fully responsive, RTL Hebrew layout
- **♿ Accessible** — Semantic HTML, ARIA labels, keyboard-friendly

## 🛠 Tech Stack

| Layer      | Technology          |
|------------|---------------------|
| Framework  | Next.js 16 (App Router) |
| UI         | React 19            |
| Styling    | Tailwind CSS 4      |
| Language   | TypeScript          |
| Fonts      | Rubik (Google Fonts, Hebrew + Latin) |

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Homepage
│   ├── games/              # Embedded games section
│   ├── brain-games/        # Mini-games hub
│   │   ├── memory/         # Memory card game
│   │   ├── reaction/       # Reaction time test
│   │   └── click-speed/    # Click speed challenge
│   ├── coloring/           # Drawing canvas
│   ├── calm/               # Breathing + sounds
│   └── parents/            # Parent tips + hotlines
├── components/
│   ├── layout/             # Header, Footer
│   ├── home/               # Hero, CategoryCards
│   ├── games/              # GameCard, GameGrid
│   ├── calm/               # BreathingExercise, SoundPlayer
│   ├── coloring/           # DrawingCanvas
│   └── ui/                 # ThemeToggle, Skeleton
├── context/                # ThemeProvider (dark mode)
├── hooks/                  # useFavorites
└── data/                   # Content data (games, tips)
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Install & Run

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## 🎨 Design Philosophy

This site prioritizes **emotional safety** for children in stressful situations:

- **Soft pastel colors** — no harsh reds or aggressive contrast
- **Rounded UI** — everything feels gentle and approachable
- **Large touch targets** — easy to use on mobile, even for small hands
- **Calming animations** — smooth, slow, never jarring
- **Hebrew RTL** — fully right-to-left with native Hebrew font
- **No clutter** — clean layouts with lots of breathing room

## 🌍 Future Plans

- Multi-language support (Arabic, English)
- Offline PWA mode for shelter use
- More mini-games and activities
- Audio stories for bedtime
- Community-contributed content
