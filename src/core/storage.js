/**
 * Storage wrapper for localStorage and sessionStorage
 */
class Storage {
  constructor(prefix = 'cartz') {
    this.prefix = prefix;
    this.isAvailable = this.checkAvailability();
  }

  /**
   * Check if storage is available
   * @returns {boolean}
   */
  checkAvailability() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Get prefixed key
   * @param {string} key
   * @returns {string}
   */
  getKey(key) {
    return `${this.prefix}:${key}`;
  }

  /**
   * Set item in localStorage
   * @param {string} key
   * @param {*} value
   */
  setLocal(key, value) {
    if (!this.isAvailable) {
      console.warn('localStorage is not available');
      return;
    }

    try {
      const data = JSON.stringify(value);
      localStorage.setItem(this.getKey(key), data);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  /**
   * Get item from localStorage
   * @param {string} key
   * @returns {*}
   */
  getLocal(key) {
    if (!this.isAvailable) {
      return null;
    }

    try {
      const data = localStorage.getItem(this.getKey(key));
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  }

  /**
   * Remove item from localStorage
   * @param {string} key
   */
  removeLocal(key) {
    if (!this.isAvailable) {
      return;
    }

    try {
      localStorage.removeItem(this.getKey(key));
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  }

  /**
   * Set item in sessionStorage
   * @param {string} key
   * @param {*} value
   */
  setSession(key, value) {
    if (!this.isAvailable) {
      console.warn('sessionStorage is not available');
      return;
    }

    try {
      const data = JSON.stringify(value);
      sessionStorage.setItem(this.getKey(key), data);
    } catch (error) {
      console.error('Error saving to sessionStorage:', error);
    }
  }

  /**
   * Get item from sessionStorage
   * @param {string} key
   * @returns {*}
   */
  getSession(key) {
    if (!this.isAvailable) {
      return null;
    }

    try {
      const data = sessionStorage.getItem(this.getKey(key));
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error reading from sessionStorage:', error);
      return null;
    }
  }

  /**
   * Remove item from sessionStorage
   * @param {string} key
   */
  removeSession(key) {
    if (!this.isAvailable) {
      return;
    }

    try {
      sessionStorage.removeItem(this.getKey(key));
    } catch (error) {
      console.error('Error removing from sessionStorage:', error);
    }
  }

  /**
   * Clear all items with prefix
   */
  clear() {
    if (!this.isAvailable) {
      return;
    }

    try {
      // Clear localStorage
      const localKeys = Object.keys(localStorage);
      localKeys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });

      // Clear sessionStorage
      const sessionKeys = Object.keys(sessionStorage);
      sessionKeys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          sessionStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }
}

export default Storage;
