/**
 * Base provider interface
 * All providers must extend this class
 */
class ProviderBase {
  constructor() {
    if (this.constructor === ProviderBase) {
      throw new Error('ProviderBase is abstract and cannot be instantiated directly');
    }
    this.name = 'base';
  }

  /**
   * Validate provider configuration
   * @param {object} config - Provider configuration
   * @throws {Error} If configuration is invalid
   */
  validate(config) {
    throw new Error('validate() must be implemented by provider');
  }

  /**
   * Send abandonment notification
   * @param {object} cartData - Cart abandonment data
   * @param {object} config - Provider configuration
   * @returns {Promise<{success: boolean, messageId?: string, error?: string}>}
   */
  async send(cartData, config) {
    throw new Error('send() must be implemented by provider');
  }

  /**
   * Get provider name
   * @returns {string}
   */
  getName() {
    return this.name;
  }
}

export default ProviderBase;
