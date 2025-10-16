import { useEffect } from 'react';
import Todo from './components/Todo/Todo';
import Notes from './components/Notes/Notes';
import Timer from './components/Timer/Timer';
import DailyGoals from './components/DailyGoals/DailyGoals';
import BookmarkManager from './components/BookmarkManager/BookmarkManager';
import './App.css';

function App() {
  useEffect(() => {
    document.title = 'Personal Productivity Dashboard';
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>✨ Personal Productivity Dashboard</h1>
        <p className="app-subtitle">Your all-in-one workspace for focused productivity</p>
      </header>

      <div className="dashboard-grid">
        {/* Primary widgets - top row */}
        <div className="grid-item todo">
          <Todo />
        </div>

        <div className="grid-item timer">
          <Timer />
        </div>

        <div className="grid-item notes">
          <Notes />
        </div>

        {/* Secondary widgets - bottom row */}
        <div className="grid-item daily-goals">
          <DailyGoals />
        </div>

        <div className="grid-item bookmarks">
          <BookmarkManager />
        </div>
      </div>

      <footer className="app-footer">
        <p>Built with React • All data stored locally in your browser</p>
      </footer>
    </div>
  );
}

export default App;
