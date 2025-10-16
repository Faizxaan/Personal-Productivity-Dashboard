/**
 * Format date for display
 * Today: shows time (e.g., "2:30 PM")
 * Earlier: shows date (e.g., "Jan 15")
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatDate = (date) => {
  const d = new Date(date);
  const today = new Date();
  
  const isToday = 
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
  
  if (isToday) {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

/**
 * Format time in MM:SS format
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time string
 */
export const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

/**
 * Generate a unique ID
 * @returns {string} Unique ID
 */
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

/**
 * Validate URL and add https:// if missing
 * @param {string} url - URL to validate
 * @returns {string} Validated URL
 */
export const validateUrl = (url) => {
  if (!url) return '';
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
};

/**
 * Extract domain from URL
 * @param {string} url - Full URL
 * @returns {string} Domain name
 */
export const extractDomain = (url) => {
  try {
    const urlObj = new URL(validateUrl(url));
    return urlObj.hostname.replace('www.', '');
  } catch {
    return '';
  }
};

/**
 * Get favicon URL for a domain
 * @param {string} domain - Domain name
 * @returns {string} Favicon URL
 */
export const getFaviconUrl = (domain) => {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
};

/**
 * Check if it's a new day since last check
 * @param {string|Date} lastDate - Last check date
 * @returns {boolean} True if it's a new day
 */
export const isNewDay = (lastDate) => {
  if (!lastDate) return true;
  
  const last = new Date(lastDate);
  const now = new Date();
  
  return (
    last.getDate() !== now.getDate() ||
    last.getMonth() !== now.getMonth() ||
    last.getFullYear() !== now.getFullYear()
  );
};

/**
 * Request browser notification permission
 * @returns {Promise<string>} Permission status
 */
export const requestNotificationPermission = async () => {
  if ('Notification' in window) {
    return await Notification.requestPermission();
  }
  return 'denied';
};

/**
 * Show browser notification
 * @param {string} title - Notification title
 * @param {object} options - Notification options
 */
export const showNotification = (title, options = {}) => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/vite.svg',
      ...options,
    });
  }
};
