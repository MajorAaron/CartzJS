# Custom Providers

Learn how to build custom providers for CartzJS to integrate with any service.

## Provider Interface

All providers must extend the `ProviderBase` class and implement two methods:

1. `validate(config)` - Validate provider configuration
2. `send(cartData, config)` - Send the abandonment notification

## Basic Example

```javascript
import ProviderBase from 'cartzjs/providers/provider-base';

class MyCustomProvider extends ProviderBase {
  constructor() {
    super();
    this.name = 'my-custom-provider';
  }

  /**
   * Validate provider configuration
   * @param {object} config - Provider configuration
   * @throws {Error} If configuration is invalid
   */
  validate(config) {
    if (!config.apiKey) {
      throw new Error('MyCustomProvider requires "apiKey"');
    }

    if (!config.endpoint) {
      throw new Error('MyCustomProvider requires "endpoint"');
    }
  }

  /**
   * Send abandonment notification
   * @param {object} cartData - Cart abandonment data
   * @param {object} config - Provider configuration
   * @returns {Promise<{success: boolean, messageId?: string, error?: string}>}
   */
  async send(cartData, config) {
    try {
      const response = await fetch(config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          email: cartData.userEmail,
          cart: cartData
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      return {
        success: true,
        messageId: result.id
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default MyCustomProvider;
```

## Using Your Custom Provider

```javascript
import Cartz from 'cartzjs';
import MyCustomProvider from './my-custom-provider';

// Register the provider
Cartz.registerProvider('my-custom-provider', new MyCustomProvider());

// Use it in configuration
Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'my-custom-provider',
      config: {
        apiKey: 'custom_api_key',
        endpoint: 'https://api.example.com/send'
      }
    }
  ]
});
```

## Real-World Examples

### Twilio SMS Provider

```javascript
import ProviderBase from 'cartzjs/providers/provider-base';

class TwilioSMSProvider extends ProviderBase {
  constructor() {
    super();
    this.name = 'twilio-sms';
  }

  validate(config) {
    if (!config.accountSid) {
      throw new Error('Twilio provider requires "accountSid"');
    }
    if (!config.authToken) {
      throw new Error('Twilio provider requires "authToken"');
    }
    if (!config.fromNumber) {
      throw new Error('Twilio provider requires "fromNumber"');
    }
  }

  async send(cartData, config) {
    if (!cartData.userPhone) {
      return {
        success: false,
        error: 'User phone number is required for SMS'
      };
    }

    const url = `https://api.twilio.com/2010-04-01/Accounts/${config.accountSid}/Messages.json`;

    const message = config.messageTemplate
      ? config.messageTemplate(cartData)
      : `Hi! You left ${cartData.items.length} items in your cart. Complete your purchase: ${cartData.recoveryLink}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': 'Basic ' + btoa(`${config.accountSid}:${config.authToken}`)
        },
        body: new URLSearchParams({
          To: cartData.userPhone,
          From: config.fromNumber,
          Body: message
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      const result = await response.json();

      return {
        success: true,
        messageId: result.sid
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Usage
Cartz.registerProvider('twilio-sms', new TwilioSMSProvider());

Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'twilio-sms',
      config: {
        accountSid: 'ACxxxxx',
        authToken: 'your_auth_token',
        fromNumber: '+15551234567',
        messageTemplate: (cart) => {
          return `Hey! Your $${cart.total} cart is waiting. Click to complete: ${cart.recoveryLink}`;
        }
      }
    }
  ]
});
```

### Slack Notification Provider

```javascript
import ProviderBase from 'cartzjs/providers/provider-base';

class SlackProvider extends ProviderBase {
  constructor() {
    super();
    this.name = 'slack';
  }

  validate(config) {
    if (!config.webhookUrl) {
      throw new Error('Slack provider requires "webhookUrl"');
    }
  }

  async send(cartData, config) {
    const blocks = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '🛒 Cart Abandoned'
        }
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*User:*\n${cartData.userEmail}`
          },
          {
            type: 'mrkdwn',
            text: `*Total:*\n${cartData.currency} ${cartData.total}`
          },
          {
            type: 'mrkdwn',
            text: `*Items:*\n${cartData.items.length}`
          },
          {
            type: 'mrkdwn',
            text: `*Cart ID:*\n${cartData.cartId}`
          }
        ]
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: '*Items:*\n' + cartData.items.map(item =>
            `• ${item.name} (${item.quantity}x ${cartData.currency}${item.price})`
          ).join('\n')
        }
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: {
              type: 'plain_text',
              text: 'View Recovery Link'
            },
            url: cartData.recoveryLink
          }
        ]
      }
    ];

    try {
      const response = await fetch(config.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ blocks })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return {
        success: true,
        messageId: `slack_${Date.now()}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Usage
Cartz.registerProvider('slack', new SlackProvider());

Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'slack',
      config: {
        webhookUrl: 'https://hooks.slack.com/services/YOUR/WEBHOOK/URL'
      }
    }
  ]
});
```

### Customer.io Provider

```javascript
import ProviderBase from 'cartzjs/providers/provider-base';

class CustomerIOProvider extends ProviderBase {
  constructor() {
    super();
    this.name = 'customerio';
  }

  validate(config) {
    if (!config.siteId) {
      throw new Error('Customer.io provider requires "siteId"');
    }
    if (!config.apiKey) {
      throw new Error('Customer.io provider requires "apiKey"');
    }
  }

  async send(cartData, config) {
    const url = `https://track.customer.io/api/v1/customers/${cartData.userId}/events`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + btoa(`${config.siteId}:${config.apiKey}`)
        },
        body: JSON.stringify({
          name: 'cart_abandoned',
          data: {
            cart_id: cartData.cartId,
            items: cartData.items,
            total: cartData.total,
            currency: cartData.currency,
            recovery_link: cartData.recoveryLink
          }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return {
        success: true,
        messageId: `customerio_${Date.now()}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}
```

## Provider Best Practices

### 1. Error Handling

Always return `{success, messageId?, error?}`:

```javascript
async send(cartData, config) {
  try {
    // Your logic
    return {
      success: true,
      messageId: 'msg_123'
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}
```

### 2. Validation

Validate all required config fields:

```javascript
validate(config) {
  const required = ['apiKey', 'endpoint', 'fromEmail'];

  required.forEach(field => {
    if (!config[field]) {
      throw new Error(`${this.name} provider requires "${field}"`);
    }
  });
}
```

### 3. User Data Checks

Check for required user data:

```javascript
async send(cartData, config) {
  if (!cartData.userEmail) {
    return {
      success: false,
      error: 'User email is required'
    };
  }

  // Continue with sending...
}
```

### 4. Retry Logic (Optional)

```javascript
async send(cartData, config) {
  const maxRetries = config.maxRetries || 3;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await this.sendRequest(cartData, config);
      return { success: true, messageId: response.id };
    } catch (error) {
      if (i === maxRetries - 1) {
        return { success: false, error: error.message };
      }
      await this.wait(1000 * (i + 1)); // Exponential backoff
    }
  }
}

async wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```

### 5. Debug Logging

```javascript
async send(cartData, config) {
  if (config.debug) {
    console.log(`${this.name}: Sending to ${config.endpoint}`);
  }

  // Your logic...
}
```

## TypeScript Support

```typescript
import { ProviderBase, CartData, ProviderConfig, ProviderResult } from 'cartzjs';

interface MyProviderConfig extends ProviderConfig {
  apiKey: string;
  endpoint: string;
}

class MyCustomProvider extends ProviderBase {
  name = 'my-custom-provider';

  validate(config: MyProviderConfig): void {
    if (!config.apiKey) {
      throw new Error('API key is required');
    }
  }

  async send(cartData: CartData, config: MyProviderConfig): Promise<ProviderResult> {
    // Your implementation
    return {
      success: true,
      messageId: 'msg_123'
    };
  }
}
```

## Testing Your Provider

```javascript
// test/my-custom-provider.test.js
import MyCustomProvider from '../src/providers/my-custom-provider';

describe('MyCustomProvider', () => {
  let provider;

  beforeEach(() => {
    provider = new MyCustomProvider();
  });

  test('validates config', () => {
    expect(() => {
      provider.validate({});
    }).toThrow('apiKey is required');
  });

  test('sends successfully', async () => {
    const cartData = {
      userEmail: 'test@example.com',
      items: [{ sku: 'TEST', quantity: 1, price: 10 }],
      total: 10
    };

    const config = {
      apiKey: 'test_key',
      endpoint: 'https://api.example.com/send'
    };

    const result = await provider.send(cartData, config);

    expect(result.success).toBe(true);
    expect(result.messageId).toBeDefined();
  });
});
```

## Next Steps

- See [Provider Configuration](providers.md) for built-in providers
- Check [API Reference](api-reference.md) for full API docs
- View [Examples](../examples/) for complete implementations
