import { useState, useEffect } from 'react';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../utils/storage';
import { generateId, isNewDay } from '../../utils/helpers';
import './DailyGoals.css';

const MAX_GOALS = 5;

const DailyGoals = () => {
  const [goals, setGoals] = useState([]);
  const [newGoalText, setNewGoalText] = useState('');
  const [stats, setStats] = useState({
    completedTodos: 0,
    focusSessions: 0,
    notesCreated: 0,
    streak: 0,
  });

  // Load goals from localStorage on mount
  useEffect(() => {
    const savedGoals = loadFromStorage(STORAGE_KEYS.DAILY_GOALS, {
      goals: [],
      lastReset: new Date().toISOString(),
      streak: 0,
      lastProductiveDay: null,
    });

    // Reset goals if it's a new day
    if (isNewDay(savedGoals.lastReset)) {
      // Check if yesterday was productive (at least 1 goal completed)
      const wasYesterdayProductive = savedGoals.goals.some(g => g.completed);
      
      const newStreak = wasYesterdayProductive && savedGoals.lastProductiveDay
        ? savedGoals.streak + 1
        : wasYesterdayProductive ? 1 : 0;

      const resetData = {
        goals: [],
        lastReset: new Date().toISOString(),
        streak: newStreak,
        lastProductiveDay: wasYesterdayProductive ? savedGoals.lastReset : savedGoals.lastProductiveDay,
      };
      
      saveToStorage(STORAGE_KEYS.DAILY_GOALS, resetData);
      setGoals([]);
      setStats(prev => ({ ...prev, streak: newStreak }));
    } else {
      setGoals(savedGoals.goals || []);
      setStats(prev => ({ ...prev, streak: savedGoals.streak || 0 }));
    }
  }, []);

  // Save goals to localStorage whenever they change
  useEffect(() => {
    const savedGoals = loadFromStorage(STORAGE_KEYS.DAILY_GOALS, {
      goals: [],
      lastReset: new Date().toISOString(),
      streak: 0,
      lastProductiveDay: null,
    });

    saveToStorage(STORAGE_KEYS.DAILY_GOALS, {
      ...savedGoals,
      goals,
    });
  }, [goals]);

  // Calculate productivity stats from other widgets
  useEffect(() => {
    const calculateStats = () => {
      // Get today's completed todos
      const todos = loadFromStorage(STORAGE_KEYS.TODOS, []);
      const today = new Date();
      const completedToday = todos.filter(todo => {
        if (!todo.done) return false;
        const updatedDate = new Date(todo.updatedAt);
        return (
          updatedDate.getDate() === today.getDate() &&
          updatedDate.getMonth() === today.getMonth() &&
          updatedDate.getFullYear() === today.getFullYear()
        );
      }).length;

      // Get focus sessions completed today
      const timerData = loadFromStorage(STORAGE_KEYS.TIMER, null);
      const sessionsToday = timerData && !isNewDay(timerData.lastReset)
        ? timerData.sessionsCompleted || 0
        : 0;

      // Get notes created today
      const notes = loadFromStorage(STORAGE_KEYS.NOTES, []);
      const notesToday = notes.filter(note => {
        const createdDate = new Date(note.createdAt);
        return (
          createdDate.getDate() === today.getDate() &&
          createdDate.getMonth() === today.getMonth() &&
          createdDate.getFullYear() === today.getFullYear()
        );
      }).length;

      setStats(prev => ({
        ...prev,
        completedTodos: completedToday,
        focusSessions: sessionsToday,
        notesCreated: notesToday,
      }));
    };

    calculateStats();
    
    // Update stats every 2 seconds as a fallback
    const interval = setInterval(calculateStats, 2000);
    
    // Listen for storage changes from other tabs/windows
    const handleStorageChange = (e) => {
      if (e.key && (e.key === STORAGE_KEYS.TODOS || e.key === STORAGE_KEYS.TIMER || e.key === STORAGE_KEYS.NOTES)) {
        calculateStats();
      }
    };
    
    // Listen for custom localStorage events from same window (instant updates)
    const handleLocalStorageChange = (e) => {
      if (e.detail && e.detail.key && 
          (e.detail.key === STORAGE_KEYS.TODOS || 
           e.detail.key === STORAGE_KEYS.TIMER || 
           e.detail.key === STORAGE_KEYS.NOTES)) {
        calculateStats();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('localStorageChange', handleLocalStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorageChange', handleLocalStorageChange);
    };
  }, []);

  const handleAddGoal = () => {
    if (newGoalText.trim() && goals.length < MAX_GOALS) {
      const newGoal = {
        id: generateId(),
        text: newGoalText.trim(),
        completed: false,
        addedAt: new Date().toISOString(),
      };
      setGoals([...goals, newGoal]);
      setNewGoalText('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddGoal();
    }
  };

  const handleToggleGoal = (id) => {
    setGoals(goals.map(goal =>
      goal.id === id ? { ...goal, completed: !goal.completed } : goal
    ));
  };

  const handleDeleteGoal = (id) => {
    setGoals(goals.filter(goal => goal.id !== id));
  };

  const completedGoalsCount = goals.filter(g => g.completed).length;
  const totalGoals = goals.length;
  const progressPercentage = totalGoals > 0 ? Math.round((completedGoalsCount / totalGoals) * 100) : 0;
  const allGoalsCompleted = totalGoals > 0 && completedGoalsCount === totalGoals;

  return (
    <div className="daily-goals-widget glass-card">
      <h3 className="widget-title">🎯 Daily Goals & Productivity</h3>

      <div className="daily-goals-content">
        {/* Goals Section */}
        <div className="goals-section">
        <div className="goals-header">
          <h4 className="section-subtitle">Today's Goals</h4>
          {totalGoals > 0 && (
            <span className="goals-progress-text">
              {completedGoalsCount} of {totalGoals} completed • {progressPercentage}%
            </span>
          )}
        </div>

        {totalGoals > 0 && (
          <div className="progress-bar-container">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        )}

        {goals.length < MAX_GOALS && (
          <div className="goal-input-group">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder={`Add a goal for today (${goals.length}/${MAX_GOALS})...`}
              value={newGoalText}
              onChange={(e) => setNewGoalText(e.target.value)}
              onKeyPress={handleKeyPress}
              maxLength={60}
            />
            <button 
              className="btn btn-sm btn-primary" 
              onClick={handleAddGoal}
              disabled={!newGoalText.trim()}
            >
              +
            </button>
          </div>
        )}

        <div className="goals-list">
          {goals.length === 0 ? (
            <div className="empty-state-small">
              <p>Set your goals for today to stay focused! 🚀</p>
            </div>
          ) : (
            goals.map((goal) => (
              <div key={goal.id} className={`goal-item ${goal.completed ? 'completed' : ''}`}>
                <div className="goal-checkbox">
                  <input
                    type="checkbox"
                    checked={goal.completed}
                    onChange={() => handleToggleGoal(goal.id)}
                    className="form-check-input"
                  />
                </div>
                <div className="goal-text">
                  {goal.text}
                  {goal.completed && <span className="goal-checkmark">✓</span>}
                </div>
                <button
                  className="btn btn-sm btn-outline-danger goal-delete"
                  onClick={() => handleDeleteGoal(goal.id)}
                  title="Delete goal"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        {allGoalsCompleted && (
          <div className="celebration-message">
            🚀 You crushed it today!
          </div>
        )}
      </div>

        {/* Productivity Summary Section */}
        <div className="summary-section">
          <h4 className="section-subtitle">Today's Summary</h4>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <div className="stat-value">{stats.completedTodos}</div>
                <div className="stat-label">Tasks Done</div>
              </div>
            </div>
            
            <div className="stat-item">
              <div className="stat-icon">⚡</div>
              <div className="stat-content">
                <div className="stat-value">{stats.focusSessions}</div>
                <div className="stat-label">Focus Sessions</div>
              </div>
            </div>
            
            <div className="stat-item">
              <div className="stat-icon">📝</div>
              <div className="stat-content">
                <div className="stat-value">{stats.notesCreated}</div>
                <div className="stat-label">Notes Created</div>
              </div>
            </div>
            
            <div className="stat-item streak">
              <div className="stat-icon">🔥</div>
              <div className="stat-content">
                <div className="stat-value">{stats.streak}</div>
                <div className="stat-label">Day Streak</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyGoals;
