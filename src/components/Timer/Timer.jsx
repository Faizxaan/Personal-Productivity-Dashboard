import { useState, useEffect, useRef } from 'react';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../utils/storage';
import { formatTime, requestNotificationPermission, showNotification, isNewDay } from '../../utils/helpers';
import './Timer.css';

const MODES = {
  WORK: { name: 'Work', duration: 25 * 60, emoji: '⚡', color: 'primary' },
  SHORT_BREAK: { name: 'Short Break', duration: 5 * 60, emoji: '☕', color: 'success' },
  LONG_BREAK: { name: 'Long Break', duration: 15 * 60, emoji: '🌟', color: 'warning' },
};

const Timer = () => {
  const [mode, setMode] = useState('WORK');
  const [timeLeft, setTimeLeft] = useState(MODES.WORK.duration);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  // Load timer state from localStorage on mount
  useEffect(() => {
    const savedTimer = loadFromStorage(STORAGE_KEYS.TIMER, null);
    if (savedTimer) {
      setMode(savedTimer.mode || 'WORK');
      setTimeLeft(savedTimer.remainingTime || MODES[savedTimer.mode || 'WORK'].duration);
      
      // Reset sessions if it's a new day
      if (isNewDay(savedTimer.lastReset)) {
        setSessionsCompleted(0);
      } else {
        setSessionsCompleted(savedTimer.sessionsCompleted || 0);
      }
    }
    
    // Request notification permission
    requestNotificationPermission();
  }, []);

  // Save timer state to localStorage
  useEffect(() => {
    const timerState = {
      mode,
      remainingTime: timeLeft,
      running: isRunning,
      sessionsCompleted,
      lastReset: new Date().toISOString(),
    };
    saveToStorage(STORAGE_KEYS.TIMER, timerState);
  }, [mode, timeLeft, isRunning, sessionsCompleted]);

  // Timer countdown logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    
    // Play audio alert
    if (audioRef.current) {
      audioRef.current.play().catch(console.error);
    }

    // Show notification
    const currentMode = MODES[mode];
    const nextMode = mode === 'WORK' ? 'SHORT_BREAK' : 'WORK';
    showNotification(`${currentMode.name} Complete!`, {
      body: `Time for a ${MODES[nextMode].name.toLowerCase()}.`,
    });

    // Increment sessions if work session completed
    if (mode === 'WORK') {
      setSessionsCompleted((prev) => prev + 1);
    }
  };

  const handlePlayPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(MODES[mode].duration);
  };

  const handleSkip = () => {
    setIsRunning(false);
    const nextMode = mode === 'WORK' ? 'SHORT_BREAK' : 'WORK';
    setMode(nextMode);
    setTimeLeft(MODES[nextMode].duration);
  };

  const handleModeChange = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(MODES[newMode].duration);
  };

  const handleAdjustTime = (minutes) => {
    setTimeLeft((prev) => {
      const newTime = prev + minutes * 60;
      return Math.max(60, newTime); // Minimum 1 minute
    });
  };

  const progress = ((MODES[mode].duration - timeLeft) / MODES[mode].duration) * 100;

  return (
    <div className="timer-widget glass-card">
      <h3 className="widget-title">⏱️ Focus Timer</h3>

      <div className="timer-mode-indicator">
        <span className={`mode-badge badge bg-${MODES[mode].color}`}>
          {MODES[mode].emoji} {MODES[mode].name}
        </span>
        <span className="sessions-badge badge bg-secondary">
          {sessionsCompleted} {sessionsCompleted === 1 ? 'session' : 'sessions'} today
        </span>
      </div>

      <div className="timer-display">
        <div className="time-text">{formatTime(timeLeft)}</div>
        <div className="progress-ring">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" className="progress-bg" />
            <circle
              cx="50"
              cy="50"
              r="45"
              className="progress-bar"
              style={{
                strokeDasharray: `${2 * Math.PI * 45}`,
                strokeDashoffset: `${2 * Math.PI * 45 * (1 - progress / 100)}`,
              }}
            />
          </svg>
        </div>
        <div className="progress-text">{Math.round(progress)}%</div>
      </div>

      <div className="timer-controls">
        <button
          className={`btn ${isRunning ? 'btn-warning' : 'btn-success'} btn-lg`}
          onClick={handlePlayPause}
        >
          {isRunning ? '⏸ Pause' : '▶ Play'}
        </button>
        <button className="btn btn-secondary" onClick={handleReset}>
          🔄 Reset
        </button>
        <button className="btn btn-info" onClick={handleSkip}>
          ⏭ Skip
        </button>
      </div>

      {!isRunning && (
        <div className="time-adjustments">
          <button className="btn btn-sm btn-outline-light" onClick={() => handleAdjustTime(-5)}>
            -5 min
          </button>
          <button className="btn btn-sm btn-outline-light" onClick={() => handleAdjustTime(-1)}>
            -1 min
          </button>
          <button className="btn btn-sm btn-outline-light" onClick={() => handleAdjustTime(1)}>
            +1 min
          </button>
          <button className="btn btn-sm btn-outline-light" onClick={() => handleAdjustTime(5)}>
            +5 min
          </button>
        </div>
      )}

      <div className="mode-switcher">
        <button
          className={`btn btn-sm ${mode === 'WORK' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => handleModeChange('WORK')}
        >
          ⚡ Work
        </button>
        <button
          className={`btn btn-sm ${mode === 'SHORT_BREAK' ? 'btn-success' : 'btn-outline-success'}`}
          onClick={() => handleModeChange('SHORT_BREAK')}
        >
          ☕ Short
        </button>
        <button
          className={`btn btn-sm ${mode === 'LONG_BREAK' ? 'btn-warning' : 'btn-outline-warning'}`}
          onClick={() => handleModeChange('LONG_BREAK')}
        >
          🌟 Long
        </button>
      </div>

      {/* Hidden audio element for alert */}
      <audio
        ref={audioRef}
        src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGi762edTRAMUKbk77ZjHAU4kNjyzn4yBSN2yO/eliAKEVuz6OyrWBUIRZ3h8sFuJAUsgs/y1og1CBdos+vnnE0QDVGn4/C1Yhv+N5DY8tCBMgYjd8nw35lDBQ9bs+rrrFgVCESd4fPDcSgFKoLO8taHNAgXaLLs551NFAxRp+LvtGEb/TaP1/PRhTUHI3fI8N+bRQYOWrPq66tcFQlEneHz"
      >
      </audio>
    </div>
  );
};

export default Timer;
