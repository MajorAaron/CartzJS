# CartzJS

Simple, flexible abandoned cart and booking JavaScript library that makes recovery email setup seamless.

## Features

- 🚀 **Drop-in ready** - Single script tag, minimal configuration
- 🔌 **Plugin-based** - Built-in support for webhooks, SendGrid, Mailgun
- 🎯 **Event-driven** - Hook into cart events with custom logic
- 💾 **Smart persistence** - Automatic cart state management
- ⚡ **Zero dependencies** - Lightweight (~10KB gzipped)
- 🔧 **Fully customizable** - Define your own abandonment triggers

## Quick Start

### 1. Include the snippet

```html
<script>
!function(){window.Cartz=window.Cartz||{queue:[]};["init","identify","trackCart","on","off"].forEach(function(e){Cartz[e]=function(){this.queue.push([e,arguments])}});var e=document.createElement("script");e.src="https://cdn.cartz.io/v1/cartz.min.js",e.async=!0,document.head.appendChild(e)}();
</script>
```

### 2. Initialize with your config

```javascript
Cartz.init({
  apiKey: 'your-api-key',
  webhookUrl: 'https://your-api.com/webhooks/abandoned-cart'
});
```

### 3. Track cart events

```javascript
// Identify the user
Cartz.identify('user@example.com', { userId: '123' });

// Track cart updates
Cartz.trackCart({
  items: [
    { sku: 'WIDGET-001', name: 'Premium Widget', quantity: 2, price: 49.99 }
  ],
  total: 99.98,
  currency: 'USD'
});
```

That's it! CartzJS will automatically detect cart abandonment and send notifications via your configured provider.

## Documentation

- [Quick Start Guide](docs/quick-start.md)
- [API Reference](docs/api-reference.md)
- [Provider Configuration](docs/providers.md)
- [Custom Providers](docs/custom-providers.md)

## Examples

See the [examples](examples/) directory for complete implementations:

- [Basic Usage](examples/basic-usage.html)
- [Custom Triggers](examples/custom-triggers.html)
- [Multi-Provider Setup](examples/multi-provider.html)

## License

MIT
