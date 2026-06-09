import Task from './task'
import React, { useState, useRef, useEffect } from 'react';

/**
 * Task Component
 * Renders a single task item with complete, edit, and delete functionality.
 *
 * Props:
 *   task     - { id, text, completed, createdAt }
 *   onToggle - function to toggle completed state
 *   onDelete - function to delete the task
 *   onEdit   - function to update task text
 */
function Task({ task, onToggle, onDelete, onEdit }) {
  // State to track if we are in edit mode
  const [isEditing, setIsEditing] = useState(false);
  // State to hold the draft text while editing
  const [editText, setEditText] = useState(task.text);
  // Ref for auto-focusing the edit input
  const editRef = useRef(null);

  // Auto-focus the input when entering edit mode
  useEffect(() => {
    if (isEditing && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
    }
  }, [isEditing]);

  // Save the edited task text
  const handleSave = () => {
    const trimmed = editText.trim();
    if (trimmed.length === 0) return; // Don't allow empty tasks
    onEdit(task.id, trimmed);
    setIsEditing(false);
  };

  // Cancel edit on Escape, save on Enter
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') {
      setEditText(task.text); // Restore original
      setIsEditing(false);
    }
  };

  // Format the creation date
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      {/* ✔ Complete toggle button */}
      <button
        className="complete-btn"
        onClick={() => onToggle(task.id)}
        title={task.completed ? 'Mark as pending' : 'Mark as complete'}
        aria-label={task.completed ? 'Mark as pending' : 'Mark as complete'}
      >
        {task.completed && '✓'}
      </button>

      {/* Task content — shows input in edit mode, text otherwise */}
      <div className="task-content">
        {isEditing ? (
          <input
            ref={editRef}
            className="edit-input"
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSave}
            maxLength={200}
            aria-label="Edit task"
          />
        ) : (
          <>
            <span className="task-text">{task.text}</span>
            <span className="task-date">{formatDate(task.createdAt)}</span>
          </>
        )}
      </div>

      {/* Action buttons: Edit / Save + Delete */}
      <div className="task-actions">
        {isEditing ? (
          <button
            className="action-btn save-btn"
            onClick={handleSave}
            title="Save"
            aria-label="Save task"
          >
            💾
          </button>
        ) : (
          <button
            className="action-btn edit-btn"
            onClick={() => {
              setEditText(task.text);
              setIsEditing(true);
            }}
            title="Edit task"
            aria-label="Edit task"
            disabled={task.completed}
            style={{ opacity: task.completed ? 0.3 : 1, cursor: task.completed ? 'not-allowed' : 'pointer' }}
          >
            ✏️
          </button>
        )}

        <button
          className="action-btn delete-btn"
          onClick={() => onDelete(task.id)}
          title="Delete task"
          aria-label="Delete task"
        >
          ❌
        </button>
      </div>
    </div>
  );
}

export default Task;
