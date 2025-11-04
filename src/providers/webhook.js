import ProviderBase from './provider-base.js';
import { isValidUrl } from '../utils/validators.js';

/**
 * Webhook provider
 * Sends cart data to a webhook endpoint
 */
class WebhookProvider extends ProviderBase {
  constructor() {
    super();
    this.name = 'webhook';
  }

  /**
   * Validate webhook configuration
   * @param {object} config
   */
  validate(config) {
    if (!config.url && !config.endpoint) {
      throw new Error('Webhook provider requires "url" or "endpoint"');
    }

    const url = config.url || config.endpoint;
    if (!isValidUrl(url)) {
      throw new Error('Webhook URL must be a valid URL');
    }
  }

  /**
   * Send cart data to webhook
   * @param {object} cartData
   * @param {object} config
   * @returns {Promise<{success: boolean, messageId?: string, error?: string}>}
   */
  async send(cartData, config) {
    const url = config.url || config.endpoint;
    const headers = {
      'Content-Type': 'application/json',
      ...config.headers
    };

    // Add secret header if provided
    if (config.secret) {
      headers['X-Cartz-Secret'] = config.secret;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          event: 'cart.abandoned',
          timestamp: Date.now(),
          data: cartData
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return {
        success: true,
        messageId: response.headers.get('X-Message-Id') || `webhook_${Date.now()}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default WebhookProvider;
