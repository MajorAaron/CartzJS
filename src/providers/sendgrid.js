import ProviderBase from './provider-base.js';
import { isValidEmail } from '../utils/validators.js';

/**
 * SendGrid provider
 * Sends emails via SendGrid API
 */
class SendGridProvider extends ProviderBase {
  constructor() {
    super();
    this.name = 'sendgrid';
    this.apiUrl = 'https://api.sendgrid.com/v3/mail/send';
  }

  /**
   * Validate SendGrid configuration
   * @param {object} config
   */
  validate(config) {
    if (!config.apiKey) {
      throw new Error('SendGrid provider requires "apiKey"');
    }

    if (!config.templateId) {
      throw new Error('SendGrid provider requires "templateId"');
    }

    if (!config.fromEmail) {
      throw new Error('SendGrid provider requires "fromEmail"');
    }

    if (!isValidEmail(config.fromEmail)) {
      throw new Error('SendGrid "fromEmail" must be a valid email address');
    }
  }

  /**
   * Send email via SendGrid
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

    const payload = {
      personalizations: [
        {
          to: [{ email: cartData.userEmail }],
          dynamic_template_data: {
            cart: cartData,
            items: cartData.items,
            total: cartData.total,
            currency: cartData.currency || 'USD',
            recoveryLink: cartData.recoveryLink
          }
        }
      ],
      from: {
        email: config.fromEmail,
        name: config.fromName || 'Cart Recovery'
      },
      template_id: config.templateId
    };

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`SendGrid API error: ${response.status} - ${errorText}`);
      }

      return {
        success: true,
        messageId: response.headers.get('X-Message-Id') || `sendgrid_${Date.now()}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default SendGridProvider;
