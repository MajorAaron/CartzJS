/**
 * Lightweight event emitter for pub/sub pattern
 */
class EventEmitter {
  constructor() {
    this.events = {};
  }

  /**
   * Subscribe to an event
   * @param {string} eventName - The event name
   * @param {Function} callback - The callback function
   */
  on(eventName, callback) {
    if (!this.events[eventName]) {
      this.events[eventName] = [];
    }
    this.events[eventName].push(callback);
  }

  /**
   * Unsubscribe from an event
   * @param {string} eventName - The event name
   * @param {Function} callback - The callback function to remove
   */
  off(eventName, callback) {
    if (!this.events[eventName]) {
      return;
    }

    this.events[eventName] = this.events[eventName].filter(cb => cb !== callback);

    if (this.events[eventName].length === 0) {
      delete this.events[eventName];
    }
  }

  /**
   * Emit an event
   * @param {string} eventName - The event name
   * @param {*} data - The data to pass to callbacks
   */
  emit(eventName, data) {
    if (!this.events[eventName]) {
      return;
    }

    this.events[eventName].forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in event listener for "${eventName}":`, error);
      }
    });
  }

  /**
   * Subscribe to an event once
   * @param {string} eventName - The event name
   * @param {Function} callback - The callback function
   */
  once(eventName, callback) {
    const onceCallback = (data) => {
      callback(data);
      this.off(eventName, onceCallback);
    };
    this.on(eventName, onceCallback);
  }
}

export default EventEmitter;
