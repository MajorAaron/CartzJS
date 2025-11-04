import Cartz from './core/cartz.js';

// Create singleton instance
const cartzInstance = new Cartz();

// Process queued calls from snippet
if (window.Cartz && window.Cartz.queue) {
  const queue = window.Cartz.queue;
  queue.forEach(([method, args]) => {
    if (typeof cartzInstance[method] === 'function') {
      cartzInstance[method](...args);
    }
  });
}

// Replace snippet with full library
window.Cartz = cartzInstance;

// Export for module systems
export default cartzInstance;
export { Cartz };
