# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

Personal Productivity Dashboard is a React-based single-page application that combines six essential productivity tools into one unified interface with a modern dark theme and glassmorphism design. All data persists locally in the browser using localStorage—no backend required.

## Development Commands

### Install Dependencies
```bash
npm install
```

### Start Development Server
```bash
npm run dev
```
The app will be available at `http://localhost:5173/`

### Build for Production
```bash
npm run build
```
Production files will be output to the `dist/` directory.

### Preview Production Build
```bash
npm run preview
```

### Lint Code (if configured)
```bash
npm run lint
```

## Project Architecture

### Technology Stack
- **React 18** with functional components and hooks
- **Vite** as the build tool and dev server
- **Bootstrap 5** for UI components and responsive layout
- **localStorage** for client-side data persistence
- No backend, database, or external APIs required

### Directory Structure
```
src/
├── components/           # All widget components
│   ├── Todo/            # Todo list with priority and inline editing
│   ├── Notes/           # Quick notes with modal editing and pinning
│   ├── Timer/           # Pomodoro-style focus timer with notifications
│   ├── DailyGoals/      # Daily goals tracking and productivity summary
│   └── BookmarkManager/ # Bookmark manager with search and tags
├── utils/
│   ├── storage.js       # localStorage helper functions
│   └── helpers.js       # Utility functions (date formatting, URL validation, etc.)
├── App.jsx              # Main app with asymmetric grid layout
├── App.css              # Grid layout and glassmorphism styles
├── main.jsx             # React entry point
└── index.css            # Global styles and animated gradient background

public/
└── vite.svg             # Default Vite icon
```

### Component Architecture

Each widget is a **self-contained React component** within its own folder:
- Component file (`.jsx`)
- Styles file (`.css`)
- Manages its own internal state
- Handles its own localStorage persistence using a unique storage key

**Storage Keys:**
- `ppd_todos` - Todo list items
- `ppd_notes` - Quick notes
- `ppd_timer` - Timer state and session history
- `ppd_daily_goals` - Daily goals and streak data
- `ppd_bookmarks` - Bookmark entries

### Data Models

**Todo Item:**
```js
{
  id: string,
  title: string,
  done: boolean,
  createdAt: ISO string,
  updatedAt: ISO string,
  priority: 'Low' | 'Medium' | 'High',
  tags: string[]
}
```

**Note:**
```js
{
  id: string,
  content: string,
  createdAt: ISO string,
  pinned: boolean
}
```

**Timer State:**
```js
{
  mode: 'WORK' | 'SHORT_BREAK' | 'LONG_BREAK',
  remainingTime: number (seconds),
  running: boolean,
  sessionsCompleted: number,
  lastReset: ISO string
}
```

**Bookmark:**
```js
{
  id: string,
  title: string,
  url: string,
  domain: string,
  tags: string[],
  addedAt: ISO string,
  visits: number
}
```

### Grid Layout

The dashboard uses CSS Grid with an **asymmetric layout** for visual interest:

**Desktop (12-column grid):**
- Todo: 4 columns × 3 rows
- Timer: 4 columns × 3 rows
- Notes: 4 columns × 3 rows
- Daily Goals: 8 columns × 2 rows (wide banner for goals and productivity stats)
- Bookmarks: 4 columns × 2 rows

**Responsive breakpoints:**
- `max-width: 1400px` - 8-column grid
- `max-width: 1024px` - 4-column grid
- `max-width: 768px` - Single column (mobile)

### Key Features

**Todo List:**
- Add, edit, delete tasks with inline editing
- Priority levels (Low, Medium, High)
- Mark as complete with strike-through
- Auto-save to localStorage

**Quick Notes:**
- Multi-line note capture
- Edit notes in modal popup (Escape to close)
- Pin important notes to top
- Sorted by pinned status, then date

**Focus Timer:**
- Pomodoro-style sessions: 25min work, 5min short break, 15min long break
- Play/pause, reset, skip controls
- Adjust time in 1 or 5 minute increments (when paused)
- Browser notifications on session complete
- Audio alert on completion
- Daily session counter (resets at midnight)
- State persists across page refreshes

**Daily Goals & Productivity:**
- Set up to 5 daily goals with progress tracking
- Visual progress bar showing completion percentage
- Celebration message when all goals are completed
- Productivity summary with real-time stats:
  - Tasks completed today (from To-Do List)
  - Focus sessions completed (from Timer)
  - Notes created today (from Quick Notes)
  - Consecutive day streak for productivity
- Auto-resets goals at midnight
- Streak increments when at least 1 goal is completed daily

**Bookmark Manager:**
- Add bookmarks with title, URL, and tags
- Auto-fetches favicons from Google's service
- Search by title, domain, or tag
- Filter by tag dropdown
- Visit tracking (increments on click)
- Edit and delete with confirmation
- Auto-adds `https://` if missing from URL

### Styling Approach

**Glassmorphism theme:**
- Transparent glass-like cards
- Soft shadows and blurred backgrounds
- Elegant borders with subtle transparency
- Animated gradient background (15s loop)
- Layered radial gradients for depth

**Color palette:**
- Dark blues, purples, pinks, and oranges in gradient
- White text with varying opacity levels
- Bootstrap color utilities for buttons and badges

## Development Guidelines

### Adding New Features

1. **New widget:** Create a new folder in `src/components/` with component and CSS files
2. **Storage:** Add a new key to `STORAGE_KEYS` in `src/utils/storage.js`
3. **Layout:** Update grid in `src/App.css` to accommodate the new widget
4. **Import:** Add the component to `src/App.jsx`

### Modifying Widgets

- Each widget is independent—changes to one won't affect others
- Use the storage utility functions from `src/utils/storage.js`
- Follow the existing pattern: `useState` + `useEffect` for persistence
- Maintain the glassmorphism aesthetic with `.glass-card` class

### Testing Changes

1. Run `npm run dev` to start the development server
2. Test all features in the browser
3. Check localStorage in DevTools (Application tab) to verify data persistence
4. Test responsive behavior at different screen sizes
5. Verify notifications work (grant permission when prompted)

### Browser Compatibility

- Uses modern JavaScript features (ES6+)
- Requires browser support for:
  - localStorage
  - CSS Grid
  - CSS backdrop-filter (for glassmorphism)
  - Notification API (for timer alerts)
- Tested in Chrome, Firefox, Safari, Edge

## Common Tasks

### Managing Daily Goals
Goals are stored in localStorage and automatically reset at midnight. The streak counter tracks consecutive productive days (days with at least 1 completed goal).

### Changing Timer Durations
Modify the `MODES` object in `src/components/Timer/Timer.jsx`:
```js
const MODES = {
  WORK: { name: 'Work', duration: 25 * 60, ... },
  SHORT_BREAK: { name: 'Short Break', duration: 5 * 60, ... },
  LONG_BREAK: { name: 'Long Break', duration: 15 * 60, ... },
};
```

### Adjusting Grid Layout
Modify the grid definitions in `src/App.css` under `.dashboard-grid` and `.grid-item.*` selectors.

### Clearing All Data
Run this in the browser console:
```js
localStorage.clear()
```
Or use the `clearAllStorage()` function from `src/utils/storage.js`.

## Notes for AI Assistants

- This is a **frontend-only** application with no backend
- All state is ephemeral and stored in the browser—no server-side persistence
- Components follow the **functional React** pattern with hooks (no class components)
- Avoid suggesting backend solutions, databases, or API calls unless explicitly requested
- The grid layout is carefully designed for asymmetry—preserve this visual balance when making changes
- Glassmorphism effects rely on `backdrop-filter`—ensure changes maintain this aesthetic
- Test localStorage operations thoroughly, as this is the only data persistence mechanism
