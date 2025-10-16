import { useState, useEffect } from 'react';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../utils/storage';
import { generateId } from '../../utils/helpers';
import './Todo.css';

const Todo = () => {
  const [todos, setTodos] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [newPriority, setNewPriority] = useState('Medium');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  // Load todos from localStorage on mount
  useEffect(() => {
    const savedTodos = loadFromStorage(STORAGE_KEYS.TODOS, []);
    setTodos(savedTodos);
  }, []);

  // Save todos to localStorage whenever they change
  useEffect(() => {
    if (todos.length > 0 || loadFromStorage(STORAGE_KEYS.TODOS)) {
      saveToStorage(STORAGE_KEYS.TODOS, todos);
    }
  }, [todos]);

  const handleAddTask = () => {
    if (newTask.trim()) {
      const task = {
        id: generateId(),
        title: newTask.trim(),
        done: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        priority: newPriority,
        tags: [],
      };
      setTodos([...todos, task]);
      setNewTask('');
      setNewPriority('Medium');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  };

  const handleToggleDone = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id
          ? { ...todo, done: !todo.done, updatedAt: new Date().toISOString() }
          : todo
      )
    );
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setTodos(todos.filter((todo) => todo.id !== id));
    }
  };

  const handleStartEdit = (todo) => {
    setEditingId(todo.id);
    setEditingText(todo.title);
  };

  const handleSaveEdit = () => {
    if (editingText.trim()) {
      setTodos(
        todos.map((todo) =>
          todo.id === editingId
            ? { ...todo, title: editingText.trim(), updatedAt: new Date().toISOString() }
            : todo
        )
      );
    }
    setEditingId(null);
    setEditingText('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const handleEditKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return 'danger';
      case 'Medium':
        return 'warning';
      case 'Low':
        return 'info';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="todo-widget glass-card">
      <h3 className="widget-title">📝 To-Do List</h3>
      
      <div className="todo-input-group mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Add a new task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <select
          className="form-select priority-select"
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value)}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <button className="btn btn-primary" onClick={handleAddTask}>
          Add
        </button>
      </div>

      <div className="todo-list">
        {todos.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Add one to get started!</p>
          </div>
        ) : (
          todos.map((todo) => (
            <div key={todo.id} className={`todo-item ${todo.done ? 'done' : ''}`}>
              <div className="todo-checkbox">
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => handleToggleDone(todo.id)}
                  className="form-check-input"
                />
              </div>
              
              <div className="todo-content">
                {editingId === todo.id ? (
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={handleEditKeyPress}
                    autoFocus
                  />
                ) : (
                  <>
                    <div className={`todo-title ${todo.done ? 'text-muted' : ''}`}>
                      {todo.title}
                    </div>
                    <span className={`badge bg-${getPriorityColor(todo.priority)} priority-badge`}>
                      {todo.priority}
                    </span>
                  </>
                )}
              </div>

              <div className="todo-actions">
                {editingId === todo.id ? (
                  <>
                    <button
                      className="btn btn-sm btn-success"
                      onClick={handleSaveEdit}
                      title="Save"
                    >
                      ✓
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={handleCancelEdit}
                      title="Cancel"
                    >
                      ✕
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => handleStartEdit(todo)}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(todo.id)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Todo;
