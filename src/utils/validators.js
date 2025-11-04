/**
 * Validation utilities
 */

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate URL format
 * @param {string} url
 * @returns {boolean}
 */
export function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Validate cart data structure
 * @param {object} cartData
 * @returns {boolean}
 */
export function isValidCartData(cartData) {
  if (!cartData || typeof cartData !== 'object') {
    return false;
  }

  if (!Array.isArray(cartData.items)) {
    return false;
  }

  if (typeof cartData.total !== 'number' || cartData.total < 0) {
    return false;
  }

  return true;
}

/**
 * Validate cart item structure
 * @param {object} item
 * @returns {boolean}
 */
export function isValidCartItem(item) {
  if (!item || typeof item !== 'object') {
    return false;
  }

  if (!item.sku || typeof item.sku !== 'string') {
    return false;
  }

  if (typeof item.quantity !== 'number' || item.quantity <= 0) {
    return false;
  }

  if (typeof item.price !== 'number' || item.price < 0) {
    return false;
  }

  return true;
}
