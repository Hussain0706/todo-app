import React, { useState, useEffect } from 'react';
import Task from './Task';

// ─────────────────────────────────────────────
//  Utility: Load tasks from localStorage
// ─────────────────────────────────────────────
const loadTasksFromStorage = () => {
  try {
    const saved = localStorage.getItem('taskflow-tasks');
    return saved ? JSON.parse(saved) : [];
  } catch {
    // If JSON is corrupted, start fresh
    return [];
  }
};

// ─────────────────────────────────────────────
//  Utility: Generate unique ID
// ─────────────────────────────────────────────
const generateId = () =>
  `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

// ─────────────────────────────────────────────
//  Filter constants
// ─────────────────────────────────────────────
const FILTERS = ['All', 'Pending', 'Completed'];

// ─────────────────────────────────────────────
//  App Component — Main logic
// ─────────────────────────────────────────────
function App() {
  // ── State ──────────────────────────────────
  // tasks: array of { id, text, completed, createdAt }
  const [tasks, setTasks] = useState(loadTasksFromStorage);

  // inputValue: controlled input for adding new tasks
  const [inputValue, setInputValue] = useState('');

  // activeFilter: which tab is selected (All / Pending / Completed)
  const [activeFilter, setActiveFilter] = useState('All');

  // ── Persist to localStorage on every change ─
  useEffect(() => {
    localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
  }, [tasks]);

  // ── Derived values ─────────────────────────
  const totalTasks     = tasks.length;
  const completedCount = tasks.filter(t => t.completed).length;
  const pendingCount   = totalTasks - completedCount;
  const progressPct    = totalTasks === 0 ? 0 : Math.round((completedCount / totalTasks) * 100);

  // Apply active filter to get visible tasks
  const visibleTasks = tasks.filter(task => {
    if (activeFilter === 'Completed') return task.completed;
    if (activeFilter === 'Pending')   return !task.completed;
    return true; // 'All'
  });

  // ── Handler: Add a new task ────────────────
  const handleAddTask = () => {
    const text = inputValue.trim();
    if (!text) return; // Ignore empty input

    const newTask = {
      id: generateId(),
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks(prev => [newTask, ...prev]); // Add to top
    setInputValue(''); // Clear input
  };

  // Allow pressing Enter to add a task
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleAddTask();
  };

  // ── Handler: Toggle completed state ────────
  const handleToggle = (id) => {
    setTasks(prev =>
      prev.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  // ── Handler: Delete a task ─────────────────
  const handleDelete = (id) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  // ── Handler: Edit task text ────────────────
  const handleEdit = (id, newText) => {
    setTasks(prev =>
      prev.map(task =>
        task.id === id ? { ...task, text: newText } : task
      )
    );
  };

  // ── Handler: Clear all completed tasks ─────
  const handleClearCompleted = () => {
    setTasks(prev => prev.filter(task => !task.completed));
  };

  // ── Empty state messages per filter ────────
  const emptyMessages = {
    All:       { icon: '🎯', title: 'No tasks yet!', sub: 'Add your first task above to get started.' },
    Pending:   { icon: '✨', title: 'All caught up!', sub: 'No pending tasks. Amazing work!' },
    Completed: { icon: '🏆', title: 'Nothing completed yet', sub: 'Mark tasks as done to see them here.' },
  };
  const emptyMsg = emptyMessages[activeFilter];

  // ─────────────────────────────────────────
  return (
    <div className="app-wrapper">

      {/* ── HEADER ── */}
      <header className="app-header">
        <div className="app-logo">
          <div className="logo-icon">⚡</div>
          <h1 className="app-title">TaskFlow</h1>
        </div>
        <p className="app-subtitle">
          Stay organized, stay productive.
        </p>
      </header>

      {/* ── MAIN CARD ── */}
      <main className="todo-card" aria-label="To-do application">

        {/* Stats Bar */}
        <div className="stats-bar">
          <div className="stat-chip">
            <span className="stat-number purple">{totalTasks}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-chip">
            <span className="stat-number green">{completedCount}</span>
            <span className="stat-label">Done</span>
          </div>
          <div className="stat-chip">
            <span className="stat-number orange">{pendingCount}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>

        {/* Progress Bar — only visible when there are tasks */}
        {totalTasks > 0 && (
          <div className="progress-section">
            <div className="progress-label">
              <span>Progress</span>
              <span>{progressPct}% complete</span>
            </div>
            <div className="progress-track" aria-label={`${progressPct}% tasks completed`}>
              <div
                className="progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="input-area">
          <input
            id="new-task-input"
            className="task-input"
            type="text"
            placeholder="What needs to be done? ✍️"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={200}
            aria-label="New task input"
          />
          <button
            id="add-task-btn"
            className="add-btn"
            onClick={handleAddTask}
            aria-label="Add task"
          >
            <span>+</span> Add
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="filter-tabs" role="tablist" aria-label="Task filters">
          {FILTERS.map(filter => (
            <button
              key={filter}
              className={`filter-tab ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter)}
              role="tab"
              aria-selected={activeFilter === filter}
              aria-label={`Filter: ${filter}`}
            >
              {filter}
              {/* Show count badges */}
              {filter === 'Pending'   && pendingCount   > 0 && ` (${pendingCount})`}
              {filter === 'Completed' && completedCount > 0 && ` (${completedCount})`}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="task-list" role="list" aria-label="Task list">
          {visibleTasks.length === 0 ? (
            /* Empty state message */
            <div className="empty-state" aria-live="polite">
              <span className="empty-icon">{emptyMsg.icon}</span>
              <p className="empty-title">{emptyMsg.title}</p>
              <p className="empty-subtitle">{emptyMsg.sub}</p>
            </div>
          ) : (
            /* Render each task using the Task component */
            visibleTasks.map(task => (
              <Task
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))
          )}
        </div>

        {/* Bottom bar — only when tasks exist */}
        {totalTasks > 0 && (
          <div className="bottom-bar">
            <span className="tasks-remaining">
              {pendingCount === 0
                ? '🎉 All tasks completed!'
                : `${pendingCount} task${pendingCount !== 1 ? 's' : ''} remaining`}
            </span>
            {completedCount > 0 && (
              <button
                id="clear-completed-btn"
                className="clear-btn"
                onClick={handleClearCompleted}
                aria-label="Clear completed tasks"
              >
                Clear Completed
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
