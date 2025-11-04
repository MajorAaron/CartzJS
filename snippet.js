/**
 * CartzJS CDN Snippet
 *
 * This is the snippet that users embed in their HTML.
 * It creates a lightweight stub that queues method calls until the full library loads.
 *
 * Usage:
 * Copy this script and paste it in your HTML <head> or before </body>
 */

!function() {
  // Create stub object
  window.Cartz = window.Cartz || { queue: [] };

  // List of methods to stub
  const methods = ['init', 'identify', 'trackCart', 'on', 'off', 'getCart', 'clearCart', 'checkRecovery', 'registerProvider'];

  // Create stub methods that queue calls
  methods.forEach(function(method) {
    window.Cartz[method] = function() {
      this.queue.push([method, arguments]);
    };
  });

  // Load full library asynchronously
  const script = document.createElement('script');
  script.src = 'https://cdn.cartz.io/v1/cartz.min.js'; // Replace with your CDN URL
  script.async = true;
  script.onload = function() {
    console.log('CartzJS loaded');
  };
  script.onerror = function() {
    console.error('Failed to load CartzJS');
  };

  document.head.appendChild(script);
}();
