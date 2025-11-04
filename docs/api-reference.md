# API Reference

Complete API documentation for CartzJS.

## Initialization

### `Cartz.init(config)`

Initialize CartzJS with your configuration.

**Parameters:**

- `config` (object) - Configuration object

**Config Options:**

| Option | Type | Required | Default | Description |
|--------|------|----------|---------|-------------|
| `apiKey` | string | Yes | - | Your API key |
| `webhookUrl` | string | No* | - | Webhook endpoint URL |
| `providers` | array | No* | - | Array of provider configurations |
| `abandonmentTimeoutMinutes` | number | No | 15 | Minutes of inactivity before abandonment |
| `retentionDays` | number | No | 7 | Days to retain cart data |
| `storagePrefix` | string | No | 'cartz' | LocalStorage key prefix |
| `enableExitIntent` | boolean | No | false | Trigger on exit intent |
| `debug` | boolean | No | false | Enable debug logging |
| `recoveryUrl` | string | No | current origin | Base URL for recovery links |
| `shouldAbandon` | function | No | - | Custom abandonment logic |
| `identify` | function | No | - | Custom user identification |

\* Either `webhookUrl` or `providers` is required

**Example:**

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  webhookUrl: 'https://api.example.com/webhooks/cart',
  abandonmentTimeoutMinutes: 20,
  debug: true
});
```

**Advanced Example:**

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'sendgrid',
      config: {
        apiKey: 'SG.xxx',
        templateId: 'd-abc123',
        fromEmail: 'recovery@example.com'
      }
    }
  ],
  shouldAbandon: (cartData) => {
    // Only send if cart value > $10
    return cartData.total > 10;
  },
  abandonmentTimeoutMinutes: 30,
  enableExitIntent: true,
  debug: false
});
```

---

## User Identification

### `Cartz.identify(email, attributes)`

Identify the current user.

**Parameters:**

- `email` (string) - User's email address
- `attributes` (object) - Additional user attributes

**Example:**

```javascript
Cartz.identify('user@example.com', {
  userId: '12345',
  name: 'John Doe',
  segment: 'premium'
});
```

---

## Cart Tracking

### `Cartz.trackCart(cartData)`

Track cart data.

**Parameters:**

- `cartData` (object) - Cart data object

**Cart Data Structure:**

```javascript
{
  items: [
    {
      sku: string,        // Required: Product SKU
      name: string,       // Optional: Product name
      quantity: number,   // Required: Quantity (> 0)
      price: number,      // Required: Price (>= 0)
      image: string       // Optional: Product image URL
    }
  ],
  total: number,          // Required: Total cart value
  currency: string,       // Optional: Currency code (default: 'USD')
  metadata: object        // Optional: Custom metadata
}
```

**Example:**

```javascript
Cartz.trackCart({
  items: [
    {
      sku: 'WIDGET-001',
      name: 'Premium Widget',
      quantity: 2,
      price: 49.99,
      image: 'https://example.com/widget.jpg'
    }
  ],
  total: 99.98,
  currency: 'USD',
  metadata: {
    discount: '10OFF'
  }
});
```

---

## Cart Management

### `Cartz.getCart()`

Get the current cart data.

**Returns:** `object | null`

**Example:**

```javascript
const cart = Cartz.getCart();
if (cart) {
  console.log('Current cart:', cart);
}
```

### `Cartz.clearCart()`

Clear the current cart and cancel abandonment tracking.

**Example:**

```javascript
// Call this after successful checkout
Cartz.clearCart();
```

### `Cartz.checkRecovery()`

Check if the current URL contains a recovery token and return the cart data.

**Returns:** `object | null`

**Example:**

```javascript
const recovered = Cartz.checkRecovery();
if (recovered) {
  // Restore cart in your UI
  restoreCartInUI(recovered);
}
```

---

## Events

### `Cartz.on(eventName, callback)`

Subscribe to an event.

**Parameters:**

- `eventName` (string) - Event name
- `callback` (function) - Event handler

**Available Events:**

| Event | Payload | Description |
|-------|---------|-------------|
| `cartz:initialized` | `{sessionId}` | Library initialized |
| `user:identified` | `{email, userId, ...}` | User identified |
| `cart:added` | `{cartId, items, total, ...}` | Item added to cart |
| `cart:updated` | `{cartId, items, total, ...}` | Cart updated |
| `cart:abandoned` | `{cartId, items, abandonmentTimestamp, ...}` | Cart abandoned |
| `cart:recovered` | `{cartId, items, ...}` | Cart recovered |
| `cart:cleared` | - | Cart cleared |
| `provider:sent` | `{provider, success, messageId}` | Provider sent notification |
| `provider:error` | `{provider, error}` | Provider error |

**Example:**

```javascript
Cartz.on('cart:abandoned', (data) => {
  console.log('Cart abandoned!', data);
  // Send to analytics
  analytics.track('Cart Abandoned', {
    cartId: data.cartId,
    total: data.total
  });
});

Cartz.on('provider:sent', (data) => {
  console.log(`Email sent via ${data.provider}`);
});
```

### `Cartz.off(eventName, callback)`

Unsubscribe from an event.

**Example:**

```javascript
const handler = (data) => console.log(data);

Cartz.on('cart:abandoned', handler);
// Later...
Cartz.off('cart:abandoned', handler);
```

---

## Custom Providers

### `Cartz.registerProvider(name, provider)`

Register a custom provider.

**Parameters:**

- `name` (string) - Provider name
- `provider` (ProviderBase) - Provider instance

**Example:**

```javascript
class CustomProvider extends ProviderBase {
  constructor() {
    super();
    this.name = 'custom';
  }

  validate(config) {
    if (!config.apiKey) {
      throw new Error('API key required');
    }
  }

  async send(cartData, config) {
    // Your custom logic
    return { success: true, messageId: 'custom_123' };
  }
}

Cartz.registerProvider('custom', new CustomProvider());

Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'custom',
      config: { apiKey: 'custom_key' }
    }
  ]
});
```

See [Custom Providers](custom-providers.md) for more details.

---

## Lifecycle

### `Cartz.destroy()`

Destroy the Cartz instance and clean up.

**Example:**

```javascript
// Clean up when leaving the page
window.addEventListener('beforeunload', () => {
  Cartz.destroy();
});
```

---

## Configuration Examples

### Minimal (Webhook)

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  webhookUrl: 'https://api.example.com/webhooks/cart'
});
```

### SendGrid Email

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'sendgrid',
      config: {
        apiKey: 'SG.xxx',
        templateId: 'd-abc123',
        fromEmail: 'recovery@example.com',
        fromName: 'Your Store'
      }
    }
  ]
});
```

### Mailgun Email

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'mailgun',
      config: {
        apiKey: 'key-xxx',
        domain: 'mg.example.com',
        templateName: 'abandoned-cart',
        fromEmail: 'recovery@example.com',
        region: 'us' // or 'eu'
      }
    }
  ]
});
```

### Multi-Provider

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'sendgrid',
      config: {
        apiKey: 'SG.xxx',
        templateId: 'd-abc123',
        fromEmail: 'recovery@example.com'
      }
    },
    {
      name: 'webhook',
      config: {
        url: 'https://api.example.com/webhooks/cart',
        secret: 'webhook_secret'
      }
    }
  ]
});
```

### Custom Abandonment Logic

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  webhookUrl: 'https://api.example.com/webhooks/cart',
  shouldAbandon: (cartData) => {
    // Only track high-value carts
    if (cartData.total < 50) {
      return false;
    }

    // Don't send on weekends
    const day = new Date().getDay();
    if (day === 0 || day === 6) {
      return false;
    }

    return true;
  }
});
```
