# CartzJS - Abandoned Cart Library

A simple, flexible JavaScript library for tracking abandoned carts and booking flows. Built to be easy to implement and adapt to different environments.

## Project Overview

CartzJS simplifies abandoned cart recovery by providing a drop-in solution that requires minimal setup while remaining highly customizable.

### Key Features

- **Drop-in ready** - Single script tag, minimal configuration
- **Plugin-based** - Built-in support for webhooks, SendGrid, Mailgun
- **Event-driven** - Hook into cart events with custom logic
- **Smart persistence** - Automatic cart state management via localStorage
- **Zero dependencies** - Lightweight (~10KB gzipped)
- **Fully customizable** - Define your own abandonment triggers

## Project Structure

```
CartzJS/
├── src/
│   ├── core/
│   │   ├── cartz.js           # Main library class
│   │   ├── event-emitter.js   # Pub/sub event system
│   │   ├── storage.js         # localStorage/sessionStorage wrapper
│   │   └── config.js          # Configuration validator
│   ├── providers/
│   │   ├── provider-base.js   # Abstract provider interface
│   │   ├── webhook.js         # Webhook provider
│   │   ├── sendgrid.js        # SendGrid provider
│   │   └── mailgun.js         # Mailgun provider
│   ├── utils/
│   │   ├── uuid.js            # ID generation
│   │   ├── timer.js           # Abandonment timeout logic
│   │   └── validators.js      # Data validation
│   └── index.js               # Entry point
├── dist/                      # Built files (UMD, ESM, minified)
├── examples/                  # Working HTML examples
├── docs/                      # Complete documentation
└── tests/                     # Test files (future)
```

## Quick Start

### Development

```bash
# Install dependencies
npm install

# Build the library
npm run build

# Watch for changes
npm run dev
```

### Testing Examples

Open any example in your browser:

```bash
# Basic usage
open examples/basic-usage.html

# Custom triggers
open examples/custom-triggers.html

# Multi-provider
open examples/multi-provider.html
```

### Build Output

The build process creates three files in `dist/`:

1. `cartz.js` - UMD build (development)
2. `cartz.min.js` - UMD build (production, minified)
3. `cartz.esm.js` - ES Module build

## Architecture

### Core Components

1. **Event Emitter** (`src/core/event-emitter.js`)
   - Lightweight pub/sub system
   - Powers the event-driven architecture
   - No external dependencies

2. **Storage** (`src/core/storage.js`)
   - Wrapper for localStorage and sessionStorage
   - Handles JSON serialization/deserialization
   - Graceful fallback if storage unavailable

3. **Config** (`src/core/config.js`)
   - Validates user configuration
   - Provides sensible defaults
   - Type checking and error messages

4. **Cartz** (`src/core/cartz.js`)
   - Main library class
   - Manages cart state and abandonment detection
   - Coordinates providers

### Provider System

Providers use the **Strategy Pattern** for extensibility:

- `provider-base.js` - Abstract interface
- `webhook.js` - Sends POST to webhook endpoint
- `sendgrid.js` - Sends emails via SendGrid API
- `mailgun.js` - Sends emails via Mailgun API

Custom providers can be registered via `Cartz.registerProvider()`.

### Data Flow

```
1. User adds item → Cartz.trackCart()
2. Cart saved to localStorage
3. Abandonment timer starts (15 min default)
4. Timer reset on each cart update
5. If timeout expires → cart:abandoned event
6. Providers notified in parallel
7. Recovery email sent with unique token
8. User clicks link → Cart restored
```

## Configuration

### Minimal

```javascript
Cartz.init({
  apiKey: 'pk_live_xxx',
  webhookUrl: 'https://api.example.com/webhooks/cart'
});
```

### Advanced

```javascript
Cartz.init({
  apiKey: 'pk_live_xxx',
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
  abandonmentTimeoutMinutes: 20,
  shouldAbandon: (cartData) => cartData.total > 10,
  debug: true
});
```

## API Reference

See [docs/api-reference.md](docs/api-reference.md) for complete API documentation.

### Core Methods

- `Cartz.init(config)` - Initialize library
- `Cartz.identify(email, attributes)` - Identify user
- `Cartz.trackCart(cartData)` - Track cart state
- `Cartz.getCart()` - Get current cart
- `Cartz.clearCart()` - Clear cart
- `Cartz.checkRecovery()` - Check for recovery token
- `Cartz.on(event, callback)` - Subscribe to events
- `Cartz.registerProvider(name, provider)` - Register custom provider

### Events

- `cart:added` - Item added
- `cart:updated` - Cart modified
- `cart:abandoned` - Abandonment detected
- `cart:recovered` - User returned via recovery link
- `provider:sent` - Provider successfully sent
- `provider:error` - Provider failed

## Documentation

Complete documentation is available in the `docs/` directory:

- [Quick Start Guide](docs/quick-start.md)
- [API Reference](docs/api-reference.md)
- [Provider Configuration](docs/providers.md)
- [Custom Providers](docs/custom-providers.md)

## Examples

Three complete examples are provided:

1. **basic-usage.html** - Simple e-commerce cart
2. **custom-triggers.html** - Custom abandonment logic
3. **multi-provider.html** - Multiple providers with monitoring

## Future Enhancements

- [ ] TypeScript definitions (.d.ts)
- [ ] Unit tests with Jest
- [ ] Integration tests
- [ ] React/Vue/Angular wrappers
- [ ] SMS provider (Twilio)
- [ ] WhatsApp provider
- [ ] Push notification provider
- [ ] A/B testing support
- [ ] Analytics dashboard
- [ ] Server-side rendering support

## Commands to Run

After making changes:

```bash
# Rebuild the library
npm run build

# Test in browser
open examples/basic-usage.html

# Or use a local server
npx serve .
# Then visit http://localhost:3000/examples/basic-usage.html
```

## Implementation Notes

### Why localStorage over cookies?

- Larger storage capacity (5MB vs 4KB)
- No server overhead
- Simpler API
- Better for cart data

### Why event-driven architecture?

- Loosely coupled components
- Easy to extend
- Testable
- Familiar pattern for developers

### Why provider pattern?

- Swappable implementations
- Easy to add new providers
- Testable in isolation
- Clear separation of concerns

## License

MIT
