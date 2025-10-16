# ✨ Personal Productivity Dashboard

A beautiful, all-in-one productivity dashboard built with React. Combines essential productivity tools into one unified interface with a modern dark theme, glassmorphism design, and animated gradient background. All your data stays local—no backend required!

![React](https://img.shields.io/badge/React-18-blue)
![Vite](https://img.shields.io/badge/Vite-Latest-purple)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-blueviolet)
![License](https://img.shields.io/badge/License-MIT-green)

## 🌟 Features

### 📝 To-Do List
- Add, edit, and delete tasks with inline editing
- Priority levels (Low, Medium, High) with color-coded badges
- Mark tasks as complete with strike-through
- Auto-saves to browser storage

### 📒 Quick Notes
- Multi-line note capture
- Edit notes in beautiful modal popups
- Pin important notes to stay on top
- Timestamp tracking

### ⏱️ Focus Timer
- Pomodoro-style work sessions (25 min work, 5 min break, 15 min long break)
- Play/pause, reset, and skip controls
- Adjust time in 1 or 5 minute increments
- Browser notifications and audio alerts
- Daily session counter
- Progress ring visualization

### 🎯 Daily Goals & Productivity Summary
- Set up to 5 daily goals with progress tracking
- Visual progress bar and completion percentage
- Celebration message when all goals completed
- Real-time productivity stats:
  - Tasks completed today
  - Focus sessions completed
  - Notes created today
  - Consecutive day streak
- Auto-resets at midnight

### 🔖 Bookmark Manager
- Save and organize your favorite websites
- Auto-fetch website favicons
- Search by title, domain, or tag
- Tag-based filtering
- Visit tracking
- URL validation with auto-correction

### 🎨 Design
- Modern glassmorphism aesthetic
- Animated gradient background
- Asymmetric grid layout for visual interest
- Fully responsive (desktop, tablet, mobile)
- Smooth animations and transitions

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm

### Installation

1. **Clone or download this repository**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:5173/`

### Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` directory.

## 📱 Usage

### First Time Setup
1. Grant notification permission when prompted (for timer alerts)
2. Start adding your tasks, notes, and bookmarks
3. All data is automatically saved to your browser

### Data Persistence
- All data is stored locally in your browser using localStorage
- No account or login required
- Your data never leaves your device
- Private and secure

### Keyboard Shortcuts
- **Todo:** Press `Enter` to add a task
- **Notes:** Press `Ctrl+Enter` to save a note
- **Modal editing:** Press `Escape` to close modals

## 🛠️ Technology Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Bootstrap 5** - UI components and responsive grid
- **CSS3** - Glassmorphism effects and animations
- **localStorage** - Client-side data persistence

## 📂 Project Structure

```
src/
├── components/
│   ├── Todo/              # Task management
│   ├── Notes/             # Note taking
│   ├── Timer/             # Focus timer
│   ├── DailyGoals/        # Goals and productivity tracking
│   └── BookmarkManager/   # Bookmark organizer
├── utils/
│   ├── storage.js         # localStorage utilities
│   └── helpers.js         # Helper functions
├── App.jsx                # Main application
└── index.css              # Global styles

public/
└── vite.svg               # Default icon
```

## 🎯 Customization

### Change Timer Durations
Edit `src/components/Timer/Timer.jsx`:
```javascript
const MODES = {
  WORK: { name: 'Work', duration: 25 * 60, ... },        // 25 minutes
  SHORT_BREAK: { name: 'Short Break', duration: 5 * 60, ... },  // 5 minutes
  LONG_BREAK: { name: 'Long Break', duration: 15 * 60, ... },   // 15 minutes
};
```

### Manage Daily Goals
Goals automatically reset at midnight. The streak counter tracks consecutive productive days (days with at least 1 completed goal). Stats update in real-time from other widgets.

### Adjust Grid Layout
Modify grid definitions in `src/App.css` under `.dashboard-grid` and `.grid-item.*` selectors.

## 🔒 Privacy & Security

- **100% client-side:** No data is sent to any server
- **No tracking:** No analytics or telemetry
- **No account required:** No personal information collected
- **Local storage only:** All data stays on your device

## 🧹 Clearing Data

To reset all data, open browser console and run:
```javascript
localStorage.clear()
```

Or manually clear individual widgets through your browser's developer tools (Application → Local Storage).

## 🌐 Browser Support

Works in all modern browsers that support:
- ES6+ JavaScript
- CSS Grid
- CSS backdrop-filter (for glassmorphism)
- Web Notifications API
- localStorage

Tested on: Chrome, Firefox, Safari, Edge

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Built with ❤️ using React and Vite
- Favicon service provided by Google

## 🐛 Issues & Contributions

Found a bug or want to contribute? Feel free to open an issue or submit a pull request!

---

**Enjoy your productivity journey! 🚀**
