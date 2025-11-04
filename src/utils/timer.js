/**
 * Debounced timer for abandonment detection
 */
class AbandonmentTimer {
  constructor(callback, delay) {
    this.callback = callback;
    this.delay = delay;
    this.timerId = null;
  }

  /**
   * Start or reset the timer
   */
  reset() {
    this.clear();
    this.timerId = setTimeout(() => {
      this.callback();
    }, this.delay);
  }

  /**
   * Clear the timer
   */
  clear() {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  /**
   * Check if timer is active
   * @returns {boolean}
   */
  isActive() {
    return this.timerId !== null;
  }
}

export default AbandonmentTimer;
