# Quick Start Guide

Get started with CartzJS in under 5 minutes.

## Installation

### Option 1: CDN (Recommended for Quick Setup)

Add this snippet to your HTML:

```html
<script>
!function(){window.Cartz=window.Cartz||{queue:[]};["init","identify","trackCart","on","off","getCart","clearCart","checkRecovery","registerProvider"].forEach(function(e){window.Cartz[e]=function(){this.queue.push([e,arguments])}});var e=document.createElement("script");e.src="https://cdn.cartz.io/v1/cartz.min.js",e.async=!0,document.head.appendChild(e)}();
</script>
```

### Option 2: NPM

```bash
npm install cartzjs
```

```javascript
import Cartz from 'cartzjs';
```

## Basic Configuration

### Minimal Setup (Webhook)

```javascript
Cartz.init({
  apiKey: 'your-api-key',
  webhookUrl: 'https://your-api.com/webhooks/abandoned-cart'
});
```

This is all you need! CartzJS will send cart abandonment data to your webhook endpoint.

## Tracking Cart Events

### Identify the User

Before tracking cart events, identify the user:

```javascript
Cartz.identify('user@example.com', {
  userId: '12345',
  name: 'John Doe'
});
```

### Track Cart Updates

Whenever the cart changes (items added, removed, or updated), call `trackCart()`:

```javascript
Cartz.trackCart({
  items: [
    {
      sku: 'WIDGET-001',
      name: 'Premium Widget',
      quantity: 2,
      price: 49.99,
      image: 'https://example.com/widget.jpg'
    },
    {
      sku: 'GADGET-002',
      name: 'Super Gadget',
      quantity: 1,
      price: 79.99,
      image: 'https://example.com/gadget.jpg'
    }
  ],
  total: 179.97,
  currency: 'USD',
  metadata: {
    discount: '10OFF',
    source: 'homepage'
  }
});
```

## How It Works

1. **User adds items** - You call `trackCart()` with the cart data
2. **Timer starts** - CartzJS starts a 15-minute inactivity timer
3. **Timer resets** - Each cart update resets the timer
4. **Abandonment detected** - If 15 minutes pass with no activity, the cart is marked as abandoned
5. **Notification sent** - CartzJS sends cart data to your webhook (or email provider)
6. **User receives email** - Your backend sends a recovery email with the cart link

## Example Integration

Here's a complete example:

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Store</title>

  <!-- CartzJS Snippet -->
  <script>
  !function(){window.Cartz=window.Cartz||{queue:[]};["init","identify","trackCart","on","off","getCart","clearCart","checkRecovery","registerProvider"].forEach(function(e){window.Cartz[e]=function(){this.queue.push([e,arguments])}});var e=document.createElement("script");e.src="dist/cartz.min.js",e.async=!0,document.head.appendChild(e)}();
  </script>
</head>
<body>
  <script>
    // Initialize CartzJS
    Cartz.init({
      apiKey: 'pk_test_123',
      webhookUrl: 'https://api.example.com/webhooks/cart',
      abandonmentTimeoutMinutes: 15
    });

    // Identify user when they log in
    function onUserLogin(user) {
      Cartz.identify(user.email, {
        userId: user.id,
        name: user.name
      });
    }

    // Track cart when items are added
    function onCartUpdate(cart) {
      Cartz.trackCart({
        items: cart.items.map(item => ({
          sku: item.sku,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        total: cart.total,
        currency: 'USD'
      });
    }

    // Optional: Listen to events
    Cartz.on('cart:abandoned', function(data) {
      console.log('Cart abandoned!', data);
    });

    // Optional: Check for recovery link
    const recovered = Cartz.checkRecovery();
    if (recovered) {
      console.log('Cart recovered!', recovered);
      // Restore cart in your UI
      restoreCart(recovered);
    }
  </script>
</body>
</html>
```

## Next Steps

- [API Reference](api-reference.md) - Complete API documentation
- [Provider Configuration](providers.md) - Configure SendGrid, Mailgun, or custom providers
- [Custom Providers](custom-providers.md) - Build your own provider
- [Examples](../examples/) - See complete examples
