import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../utils/storage';
import { generateId, formatDate } from '../../utils/helpers';
import './Notes.css';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [viewingNote, setViewingNote] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [editingContent, setEditingContent] = useState('');

  // Load notes from localStorage on mount
  useEffect(() => {
    const savedNotes = loadFromStorage(STORAGE_KEYS.NOTES, []);
    setNotes(savedNotes);
  }, []);

  // Save notes to localStorage whenever they change
  useEffect(() => {
    if (notes.length > 0 || loadFromStorage(STORAGE_KEYS.NOTES)) {
      saveToStorage(STORAGE_KEYS.NOTES, notes);
    }
  }, [notes]);

  const handleAddNote = () => {
    if (newNote.trim()) {
      const note = {
        id: generateId(),
        content: newNote.trim(),
        createdAt: new Date().toISOString(),
        pinned: false,
      };
      setNotes([note, ...notes]);
      setNewNote('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAddNote();
    }
  };

  const handleTogglePin = (id) => {
    setNotes(
      notes.map((note) =>
        note.id === id ? { ...note, pinned: !note.pinned } : note
      )
    );
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      setNotes(notes.filter((note) => note.id !== id));
    }
  };

  const handleOpenView = (note) => {
    setViewingNote(note);
    setShowViewModal(true);
  };

  const handleOpenEdit = (note) => {
    setShowViewModal(false);
    setEditingNote(note);
    setEditingContent(note.content);
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (editingContent.trim()) {
      setNotes(
        notes.map((note) =>
          note.id === editingNote.id
            ? { ...note, content: editingContent.trim() }
            : note
        )
      );
    }
    handleCloseEditModal();
  };

  const handleCloseViewModal = () => {
    setShowViewModal(false);
    setViewingNote(null);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setEditingNote(null);
    setEditingContent('');
  };

  const handleViewModalKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCloseViewModal();
    }
  };

  const handleEditModalKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCloseEditModal();
    }
  };

  useEffect(() => {
    if (showViewModal) {
      document.addEventListener('keydown', handleViewModalKeyDown);
      return () => document.removeEventListener('keydown', handleViewModalKeyDown);
    }
  }, [showViewModal]);

  useEffect(() => {
    if (showEditModal) {
      document.addEventListener('keydown', handleEditModalKeyDown);
      return () => document.removeEventListener('keydown', handleEditModalKeyDown);
    }
  }, [showEditModal]);

  // Sort notes: pinned first, then by date
  const sortedNotes = [...notes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <div className="notes-widget glass-card">
      <h3 className="widget-title">📒 Quick Notes</h3>

      <div className="notes-input-group mb-3">
        <textarea
          className="form-control"
          placeholder="Write a note... (Ctrl+Enter to save)"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          onKeyDown={handleKeyPress}
          rows="3"
        />
        <button className="btn btn-primary" onClick={handleAddNote}>
          Save Note
        </button>
      </div>

      <div className="notes-list">
        {sortedNotes.length === 0 ? (
          <div className="empty-state">
            <p>No notes yet. Capture your thoughts!</p>
          </div>
        ) : (
          sortedNotes.map((note) => (
            <div key={note.id} className={`note-item ${note.pinned ? 'pinned' : ''}`}>
              <div className="note-header">
                <span className="note-date">{formatDate(note.createdAt)}</span>
                <div className="note-actions">
                  <button
                    className="btn btn-sm btn-outline-info"
                    onClick={() => handleOpenView(note)}
                    title="View"
                  >
                    👁️
                  </button>
                  <button
                    className={`btn btn-sm ${note.pinned ? 'btn-warning' : 'btn-outline-warning'}`}
                    onClick={() => handleTogglePin(note.id)}
                    title={note.pinned ? 'Unpin' : 'Pin'}
                  >
                    📌
                  </button>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleOpenEdit(note)}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(note.id)}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
              <div className="note-content">
                {note.content}
              </div>
            </div>
          ))
        )}
      </div>

      {/* View Modal */}
      {showViewModal && viewingNote && createPortal(
        <div className="modal-overlay" onClick={handleCloseViewModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h5>View Note</h5>
              <button className="btn-close" onClick={handleCloseViewModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="note-view-content">
                {viewingNote.content}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseViewModal}>
                Close
              </button>
              <button className="btn btn-primary" onClick={() => handleOpenEdit(viewingNote)}>
                Edit
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Edit Modal */}
      {showEditModal && createPortal(
        <div className="modal-overlay" onClick={handleCloseEditModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h5>Edit Note</h5>
              <button className="btn-close" onClick={handleCloseEditModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <textarea
                className="form-control"
                value={editingContent}
                onChange={(e) => setEditingContent(e.target.value)}
                rows="10"
                autoFocus
              />
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseEditModal}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSaveEdit}>
                Save Changes
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Notes;
