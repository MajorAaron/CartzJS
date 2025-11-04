# Provider Configuration

CartzJS supports multiple providers for sending abandoned cart notifications. You can use built-in providers or create custom ones.

## Built-in Providers

CartzJS includes three built-in providers:

1. **Webhook** - Send data to your API endpoint
2. **SendGrid** - Send emails via SendGrid
3. **Mailgun** - Send emails via Mailgun

## Webhook Provider

The simplest option - sends cart data to your webhook endpoint, and you handle the email sending.

### Configuration

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  webhookUrl: 'https://api.example.com/webhooks/abandoned-cart'
});
```

Or with the `providers` array:

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'webhook',
      config: {
        url: 'https://api.example.com/webhooks/abandoned-cart',
        secret: 'your-webhook-secret', // Optional
        headers: {                      // Optional
          'X-Custom-Header': 'value'
        }
      }
    }
  ]
});
```

### Webhook Payload

CartzJS sends a POST request with this payload:

```json
{
  "event": "cart.abandoned",
  "timestamp": 1699000000000,
  "data": {
    "cartId": "cart_abc123",
    "sessionId": "session_xyz789",
    "userId": "user_456",
    "userEmail": "user@example.com",
    "items": [
      {
        "sku": "WIDGET-001",
        "name": "Premium Widget",
        "quantity": 2,
        "price": 49.99,
        "image": "https://example.com/widget.jpg"
      }
    ],
    "total": 99.98,
    "currency": "USD",
    "pageUrl": "https://example.com/checkout",
    "referrer": "google",
    "abandonmentTimestamp": 1699000000000,
    "timeToAbandon": 900,
    "recoveryToken": "recovery_abc123",
    "recoveryLink": "https://example.com/?cartz_recovery=recovery_abc123",
    "metadata": {}
  }
}
```

### Headers

- `Content-Type: application/json`
- `X-Cartz-Secret: your-secret` (if configured)
- Custom headers (if configured)

### Response

Your webhook should return a 2xx status code to indicate success.

---

## SendGrid Provider

Send recovery emails directly via SendGrid's API.

### Prerequisites

1. SendGrid account with API key
2. Email template created in SendGrid
3. Verified sender email

### Configuration

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'sendgrid',
      config: {
        apiKey: 'SG.xxxxxxxxxxxxxxxx',
        templateId: 'd-abc123def456',
        fromEmail: 'recovery@example.com',
        fromName: 'Your Store Name'  // Optional
      }
    }
  ]
});
```

### Template Variables

Your SendGrid template has access to these variables:

```handlebars
{{cart.userEmail}}
{{cart.cartId}}
{{cart.total}}
{{cart.currency}}
{{cart.recoveryLink}}

{{#each items}}
  {{this.name}}
  {{this.sku}}
  {{this.quantity}}
  {{this.price}}
  {{this.image}}
{{/each}}
```

### Example SendGrid Template

```html
<!DOCTYPE html>
<html>
<head>
  <title>Your cart is waiting!</title>
</head>
<body>
  <h1>Don't forget your items!</h1>

  <p>Hi there,</p>
  <p>You left these items in your cart:</p>

  {{#each items}}
  <div style="margin: 20px 0; padding: 10px; border: 1px solid #ddd;">
    <img src="{{this.image}}" width="100" />
    <h3>{{this.name}}</h3>
    <p>Quantity: {{this.quantity}} × {{../cart.currency}} {{this.price}}</p>
  </div>
  {{/each}}

  <p><strong>Total: {{cart.currency}} {{cart.total}}</strong></p>

  <a href="{{cart.recoveryLink}}" style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; display: inline-block; margin: 20px 0;">
    Complete Your Purchase
  </a>

  <p>Thanks,<br>Your Store Team</p>
</body>
</html>
```

---

## Mailgun Provider

Send recovery emails via Mailgun's API.

### Prerequisites

1. Mailgun account with API key
2. Verified domain
3. Email template created in Mailgun

### Configuration

```javascript
Cartz.init({
  apiKey: 'pk_live_123',
  providers: [
    {
      name: 'mailgun',
      config: {
        apiKey: 'key-xxxxxxxxxxxxxxxx',
        domain: 'mg.example.com',
        templateName: 'abandoned-cart',
        fromEmail: 'recovery@example.com',
        fromName: 'Your Store Name',  // Optional
        region: 'us'                   // 'us' or 'eu', default: 'us'
      }
    }
  ]
});
```

### Template Variables

Your Mailgun template has access to these variables (passed as JSON in `X-Mailgun-Variables`):

```handlebars
%recipient.cart.userEmail%
%recipient.cart.cartId%
%recipient.cart.total%
%recipient.cart.currency%
%recipient.cart.recoveryLink%

<!-- Loop through items -->
%recipient.items[0].name%
%recipient.items[0].sku%
%recipient.items[0].quantity%
%recipient.items[0].price%
```

---

## Multi-Provider Setup

You can configure multiple providers to send notifications via different channels:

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

Both providers will be notified when a cart is abandoned.

---

## Conditional Providers

Use event listeners to send via different providers based on conditions:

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
  ]
});

Cartz.on('cart:abandoned', (data) => {
  if (data.total > 100) {
    // Send SMS for high-value carts
    sendSMS(data.userEmail, `Your $${data.total} cart is waiting!`);
  }
});
```

---

## Testing Providers

### Test Webhook

Use a service like [webhook.site](https://webhook.site) to test your webhook:

```javascript
Cartz.init({
  apiKey: 'pk_test_123',
  webhookUrl: 'https://webhook.site/your-unique-url',
  debug: true
});
```

### Test SendGrid

Use SendGrid's sandbox mode:

```javascript
Cartz.init({
  apiKey: 'pk_test_123',
  providers: [
    {
      name: 'sendgrid',
      config: {
        apiKey: 'SG.test_xxx',
        templateId: 'd-test123',
        fromEmail: 'test@example.com'
      }
    }
  ],
  debug: true
});
```

### Test Mailgun

Use Mailgun's test domain:

```javascript
Cartz.init({
  apiKey: 'pk_test_123',
  providers: [
    {
      name: 'mailgun',
      config: {
        apiKey: 'key-test',
        domain: 'sandbox123.mailgun.org',
        templateName: 'test-template',
        fromEmail: 'test@sandbox123.mailgun.org'
      }
    }
  ],
  debug: true
});
```

---

## Provider Events

Listen to provider events to track success/failure:

```javascript
Cartz.on('provider:sent', (data) => {
  console.log(`✓ ${data.provider} sent successfully`, data.messageId);

  // Track in analytics
  analytics.track('Recovery Email Sent', {
    provider: data.provider,
    messageId: data.messageId
  });
});

Cartz.on('provider:error', (data) => {
  console.error(`✗ ${data.provider} failed:`, data.error);

  // Alert your team
  alertTeam(`Provider ${data.provider} failed: ${data.error}`);
});
```

---

## Next Steps

- [Custom Providers](custom-providers.md) - Build your own provider
- [API Reference](api-reference.md) - Complete API documentation
- [Examples](../examples/) - See complete examples
