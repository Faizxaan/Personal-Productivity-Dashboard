import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../utils/storage';
import { generateId, validateUrl, extractDomain, getFaviconUrl, formatDate } from '../../utils/helpers';
import './BookmarkManager.css';

const BookmarkManager = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [formData, setFormData] = useState({ title: '', url: '', tags: '' });

  // Load bookmarks from localStorage on mount
  useEffect(() => {
    const savedBookmarks = loadFromStorage(STORAGE_KEYS.BOOKMARKS, []);
    setBookmarks(savedBookmarks);
  }, []);

  // Save bookmarks to localStorage whenever they change
  useEffect(() => {
    if (bookmarks.length > 0 || loadFromStorage(STORAGE_KEYS.BOOKMARKS)) {
      saveToStorage(STORAGE_KEYS.BOOKMARKS, bookmarks);
    }
  }, [bookmarks]);

  const handleOpenModal = (bookmark = null) => {
    if (bookmark) {
      setEditingBookmark(bookmark);
      setFormData({
        title: bookmark.title,
        url: bookmark.url,
        tags: bookmark.tags.join(', '),
      });
    } else {
      setEditingBookmark(null);
      setFormData({ title: '', url: '', tags: '' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBookmark(null);
    setFormData({ title: '', url: '', tags: '' });
  };

  const handleSaveBookmark = () => {
    if (!formData.title.trim() || !formData.url.trim()) return;

    const validatedUrl = validateUrl(formData.url);
    const domain = extractDomain(validatedUrl);
    const tags = formData.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag);

    if (editingBookmark) {
      // Update existing bookmark
      setBookmarks(
        bookmarks.map((bm) =>
          bm.id === editingBookmark.id
            ? {
                ...bm,
                title: formData.title.trim(),
                url: validatedUrl,
                domain,
                tags,
              }
            : bm
        )
      );
    } else {
      // Add new bookmark
      const newBookmark = {
        id: generateId(),
        title: formData.title.trim(),
        url: validatedUrl,
        domain,
        tags,
        addedAt: new Date().toISOString(),
        visits: 0,
      };
      setBookmarks([...bookmarks, newBookmark]);
    }

    handleCloseModal();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this bookmark?')) {
      setBookmarks(bookmarks.filter((bm) => bm.id !== id));
    }
  };

  const handleVisit = (bookmark) => {
    // Increment visit count
    setBookmarks(
      bookmarks.map((bm) =>
        bm.id === bookmark.id ? { ...bm, visits: bm.visits + 1 } : bm
      )
    );
    // Open in new tab
    window.open(bookmark.url, '_blank');
  };

  const handleModalKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCloseModal();
    }
  };

  useEffect(() => {
    if (showModal) {
      document.addEventListener('keydown', handleModalKeyDown);
      return () => document.removeEventListener('keydown', handleModalKeyDown);
    }
  }, [showModal]);

  // Get all unique tags
  const allTags = [...new Set(bookmarks.flatMap((bm) => bm.tags))].sort();

  // Filter bookmarks based on search and tag
  const filteredBookmarks = bookmarks.filter((bookmark) => {
    const matchesSearch =
      searchQuery === '' ||
      bookmark.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bookmark.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bookmark.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTag = selectedTag === '' || bookmark.tags.includes(selectedTag);

    return matchesSearch && matchesTag;
  });

  return (
    <div className="bookmarks-widget glass-card">
      <div className="bookmarks-header">
        <h3 className="widget-title">🔖 Bookmarks</h3>
        <button className="btn btn-primary btn-sm" onClick={() => handleOpenModal()}>
          + Add
        </button>
      </div>

      <div className="bookmarks-controls">
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Search bookmarks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {allTags.length > 0 && (
          <select
            className="form-select form-select-sm"
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
          >
            <option value="">All Tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="bookmarks-grid">
        {filteredBookmarks.length === 0 ? (
          <div className="empty-state">
            {bookmarks.length === 0 ? (
              <p>No bookmarks yet. Add one to get started!</p>
            ) : (
              <p>No bookmarks match your search.</p>
            )}
          </div>
        ) : (
          filteredBookmarks.map((bookmark) => (
            <div key={bookmark.id} className="bookmark-card" onClick={() => handleVisit(bookmark)}>
              <div className="bookmark-favicon">
                <img
                  src={getFaviconUrl(bookmark.domain)}
                  alt={bookmark.domain}
                  onError={(e) => (e.target.style.display = 'none')}
                />
              </div>
              <div className="bookmark-info">
                <div className="bookmark-title">{bookmark.title}</div>
                <div className="bookmark-domain">{bookmark.domain}</div>
                {bookmark.tags.length > 0 && (
                  <div className="bookmark-tags">
                    {bookmark.tags.map((tag) => (
                      <span key={tag} className="badge bg-secondary">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="bookmark-meta">
                  <span>Added: {formatDate(bookmark.addedAt)}</span>
                  <span>Visits: {bookmark.visits}</span>
                </div>
              </div>
              <div className="bookmark-actions" onClick={(e) => e.stopPropagation()}>
                <button
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => handleOpenModal(bookmark)}
                  title="Edit"
                >
                  ✏️
                </button>
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => handleDelete(bookmark.id)}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && createPortal(
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h5>{editingBookmark ? 'Edit Bookmark' : 'Add Bookmark'}</h5>
              <button className="btn-close" onClick={handleCloseModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="My Favorite Website"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">URL *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  placeholder="example.com or https://example.com"
                />
                <small className="form-text">https:// will be added automatically if missing</small>
              </div>
              <div className="mb-3">
                <label className="form-label">Tags (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="work, design, inspiration"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseModal}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSaveBookmark}
                disabled={!formData.title.trim() || !formData.url.trim()}
              >
                {editingBookmark ? 'Update' : 'Add'} Bookmark
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default BookmarkManager;
