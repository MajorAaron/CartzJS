import ProviderBase from './provider-base.js';
import { isValidEmail } from '../utils/validators.js';

/**
 * Mailgun provider
 * Sends emails via Mailgun API
 */
class MailgunProvider extends ProviderBase {
  constructor() {
    super();
    this.name = 'mailgun';
  }

  /**
   * Validate Mailgun configuration
   * @param {object} config
   */
  validate(config) {
    if (!config.apiKey) {
      throw new Error('Mailgun provider requires "apiKey"');
    }

    if (!config.domain) {
      throw new Error('Mailgun provider requires "domain"');
    }

    if (!config.fromEmail) {
      throw new Error('Mailgun provider requires "fromEmail"');
    }

    if (!isValidEmail(config.fromEmail)) {
      throw new Error('Mailgun "fromEmail" must be a valid email address');
    }

    if (!config.templateName) {
      throw new Error('Mailgun provider requires "templateName"');
    }
  }

  /**
   * Send email via Mailgun
   * @param {object} cartData
   * @param {object} config
   * @returns {Promise<{success: boolean, messageId?: string, error?: string}>}
   */
  async send(cartData, config) {
    if (!cartData.userEmail) {
      return {
        success: false,
        error: 'User email is required to send recovery email'
      };
    }

    if (!isValidEmail(cartData.userEmail)) {
      return {
        success: false,
        error: 'Invalid user email address'
      };
    }

    const region = config.region || 'us';
    const apiUrl = region === 'eu'
      ? `https://api.eu.mailgun.net/v3/${config.domain}/messages`
      : `https://api.mailgun.net/v3/${config.domain}/messages`;

    // Prepare form data
    const formData = new URLSearchParams();
    formData.append('from', `${config.fromName || 'Cart Recovery'} <${config.fromEmail}>`);
    formData.append('to', cartData.userEmail);
    formData.append('template', config.templateName);

    // Add template variables
    formData.append('h:X-Mailgun-Variables', JSON.stringify({
      cart: cartData,
      items: cartData.items,
      total: cartData.total,
      currency: cartData.currency || 'USD',
      recoveryLink: cartData.recoveryLink
    }));

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`api:${config.apiKey}`)
        },
        body: formData
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Mailgun API error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();

      return {
        success: true,
        messageId: result.id || `mailgun_${Date.now()}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default MailgunProvider;
