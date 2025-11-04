import EventEmitter from './event-emitter.js';
import Storage from './storage.js';
import Config from './config.js';
import AbandonmentTimer from '../utils/timer.js';
import { generateUUID, generateShortId } from '../utils/uuid.js';
import { isValidCartData, isValidCartItem } from '../utils/validators.js';
import WebhookProvider from '../providers/webhook.js';
import SendGridProvider from '../providers/sendgrid.js';
import MailgunProvider from '../providers/mailgun.js';

/**
 * Main Cartz class
 */
class Cartz extends EventEmitter {
  constructor() {
    super();
    this.initialized = false;
    this.config = null;
    this.storage = null;
    this.timer = null;
    this.providers = new Map();
    this.currentCart = null;
    this.sessionId = generateShortId();

    // Register built-in providers
    this.registerProvider('webhook', new WebhookProvider());
    this.registerProvider('sendgrid', new SendGridProvider());
    this.registerProvider('mailgun', new MailgunProvider());
  }

  /**
   * Initialize Cartz
   * @param {object} userConfig - Configuration object
   */
  init(userConfig) {
    if (this.initialized) {
      console.warn('Cartz is already initialized');
      return;
    }

    try {
      // Validate and set config
      this.config = new Config(userConfig);

      // Initialize storage
      this.storage = new Storage(this.config.get('storagePrefix'));

      // Load existing cart from storage
      this.loadCart();

      // Initialize abandonment timer
      const timeoutMs = this.config.get('abandonmentTimeoutMinutes') * 60 * 1000;
      this.timer = new AbandonmentTimer(() => this.handleAbandonment(), timeoutMs);

      // Set up exit intent if enabled
      if (this.config.get('enableExitIntent')) {
        this.setupExitIntent();
      }

      // Validate configured providers
      this.validateProviders();

      this.initialized = true;

      if (this.config.get('debug')) {
        console.log('Cartz initialized', {
          sessionId: this.sessionId,
          config: this.config.getAll()
        });
      }

      this.emit('cartz:initialized', { sessionId: this.sessionId });
    } catch (error) {
      console.error('Cartz initialization error:', error);
      throw error;
    }
  }

  /**
   * Register a custom provider
   * @param {string} name - Provider name
   * @param {ProviderBase} provider - Provider instance
   */
  registerProvider(name, provider) {
    this.providers.set(name, provider);
  }

  /**
   * Validate configured providers
   */
  validateProviders() {
    const providers = this.config.get('providers');

    if (providers) {
      providers.forEach(providerConfig => {
        const provider = this.providers.get(providerConfig.name);
        if (!provider) {
          throw new Error(`Provider "${providerConfig.name}" is not registered`);
        }
        provider.validate(providerConfig.config);
      });
    } else if (this.config.get('webhookUrl')) {
      // Validate default webhook provider
      const webhookProvider = this.providers.get('webhook');
      webhookProvider.validate({ url: this.config.get('webhookUrl') });
    }
  }

  /**
   * Identify the current user
   * @param {string} email - User email
   * @param {object} attributes - Additional user attributes
   */
  identify(email, attributes = {}) {
    if (!this.initialized) {
      throw new Error('Cartz is not initialized. Call Cartz.init() first.');
    }

    const userData = {
      email,
      userId: attributes.userId || email,
      ...attributes,
      identifiedAt: Date.now()
    };

    this.storage.setLocal('user', userData);

    this.emit('user:identified', userData);

    if (this.config.get('debug')) {
      console.log('User identified:', userData);
    }
  }

  /**
   * Track cart data
   * @param {object} cartData - Cart data object
   */
  trackCart(cartData) {
    if (!this.initialized) {
      throw new Error('Cartz is not initialized. Call Cartz.init() first.');
    }

    if (!isValidCartData(cartData)) {
      throw new Error('Invalid cart data structure');
    }

    // Validate each item
    cartData.items.forEach((item, index) => {
      if (!isValidCartItem(item)) {
        throw new Error(`Invalid cart item at index ${index}`);
      }
    });

    // Get user data
    const user = this.storage.getLocal('user') || {};

    // Create or update cart
    const cartId = this.currentCart?.cartId || `cart_${generateShortId()}`;
    const now = Date.now();
    const expiresAt = now + (this.config.get('retentionDays') * 24 * 60 * 60 * 1000);

    this.currentCart = {
      cartId,
      sessionId: this.sessionId,
      userId: user.userId,
      userEmail: user.email,
      items: cartData.items,
      total: cartData.total,
      currency: cartData.currency || 'USD',
      metadata: cartData.metadata || {},
      createdAt: this.currentCart?.createdAt || now,
      updatedAt: now,
      expiresAt,
      recoveryToken: this.currentCart?.recoveryToken || generateUUID(),
      pageUrl: window.location.href,
      referrer: document.referrer
    };

    // Generate recovery link
    const baseUrl = this.config.get('recoveryUrl') || window.location.origin;
    this.currentCart.recoveryLink = `${baseUrl}?cartz_recovery=${this.currentCart.recoveryToken}`;

    // Save to storage
    this.storage.setLocal('cart', this.currentCart);

    // Reset abandonment timer
    this.timer.reset();

    // Emit events
    const eventName = cartData.items.length > (this.currentCart.items?.length || 0)
      ? 'cart:added'
      : 'cart:updated';

    this.emit(eventName, this.currentCart);

    if (this.config.get('debug')) {
      console.log('Cart tracked:', this.currentCart);
    }
  }

  /**
   * Load cart from storage
   */
  loadCart() {
    const savedCart = this.storage.getLocal('cart');

    if (savedCart) {
      // Check if cart is expired
      if (savedCart.expiresAt < Date.now()) {
        this.storage.removeLocal('cart');
        if (this.config.get('debug')) {
          console.log('Expired cart removed');
        }
        return;
      }

      this.currentCart = savedCart;

      // Check if already abandoned
      const abandonmentFlag = this.storage.getSession('abandoned');
      if (!abandonmentFlag) {
        // Restart timer for existing cart
        this.timer?.reset();
      }

      if (this.config.get('debug')) {
        console.log('Cart loaded from storage:', this.currentCart);
      }
    }
  }

  /**
   * Handle cart abandonment
   */
  async handleAbandonment() {
    if (!this.currentCart || this.currentCart.items.length === 0) {
      return;
    }

    // Check if already sent
    const alreadySent = this.storage.getSession('abandoned');
    if (alreadySent) {
      return;
    }

    // Check custom shouldAbandon function
    const shouldAbandon = this.config.get('shouldAbandon');
    if (shouldAbandon && typeof shouldAbandon === 'function') {
      const result = shouldAbandon(this.currentCart);
      if (!result) {
        if (this.config.get('debug')) {
          console.log('Abandonment prevented by shouldAbandon function');
        }
        return;
      }
    }

    // Mark as abandoned
    this.storage.setSession('abandoned', true);

    // Add abandonment timestamp
    const abandonmentData = {
      ...this.currentCart,
      abandonmentTimestamp: Date.now(),
      timeToAbandon: this.config.get('abandonmentTimeoutMinutes') * 60
    };

    // Emit abandonment event
    this.emit('cart:abandoned', abandonmentData);

    // Send via providers
    await this.sendViaProviders(abandonmentData);

    if (this.config.get('debug')) {
      console.log('Cart abandoned:', abandonmentData);
    }
  }

  /**
   * Send cart data via configured providers
   * @param {object} cartData - Cart data
   */
  async sendViaProviders(cartData) {
    const providers = this.config.get('providers');

    if (providers) {
      // Send via all configured providers
      for (const providerConfig of providers) {
        const provider = this.providers.get(providerConfig.name);
        if (provider) {
          try {
            const result = await provider.send(cartData, providerConfig.config);
            this.emit('provider:sent', {
              provider: providerConfig.name,
              ...result
            });

            if (this.config.get('debug')) {
              console.log(`Provider ${providerConfig.name} result:`, result);
            }
          } catch (error) {
            console.error(`Error sending via ${providerConfig.name}:`, error);
            this.emit('provider:error', {
              provider: providerConfig.name,
              error: error.message
            });
          }
        }
      }
    } else if (this.config.get('webhookUrl')) {
      // Default to webhook provider
      const webhookProvider = this.providers.get('webhook');
      try {
        const result = await webhookProvider.send(cartData, {
          url: this.config.get('webhookUrl')
        });
        this.emit('provider:sent', {
          provider: 'webhook',
          ...result
        });

        if (this.config.get('debug')) {
          console.log('Webhook result:', result);
        }
      } catch (error) {
        console.error('Error sending via webhook:', error);
        this.emit('provider:error', {
          provider: 'webhook',
          error: error.message
        });
      }
    }
  }

  /**
   * Set up exit intent detection
   */
  setupExitIntent() {
    document.addEventListener('mouseleave', (e) => {
      if (e.clientY < 0 && this.currentCart && this.currentCart.items.length > 0) {
        this.handleAbandonment();
      }
    });
  }

  /**
   * Check for recovery token in URL
   * @returns {object|null} Recovered cart data
   */
  checkRecovery() {
    const urlParams = new URLSearchParams(window.location.search);
    const recoveryToken = urlParams.get('cartz_recovery');

    if (recoveryToken && this.currentCart && this.currentCart.recoveryToken === recoveryToken) {
      // Clear abandonment flag
      this.storage.removeSession('abandoned');

      this.emit('cart:recovered', this.currentCart);

      if (this.config.get('debug')) {
        console.log('Cart recovered:', this.currentCart);
      }

      return this.currentCart;
    }

    return null;
  }

  /**
   * Get current cart
   * @returns {object|null}
   */
  getCart() {
    return this.currentCart;
  }

  /**
   * Clear current cart
   */
  clearCart() {
    this.currentCart = null;
    this.storage.removeLocal('cart');
    this.storage.removeSession('abandoned');
    this.timer?.clear();

    this.emit('cart:cleared');

    if (this.config.get('debug')) {
      console.log('Cart cleared');
    }
  }

  /**
   * Destroy Cartz instance
   */
  destroy() {
    this.timer?.clear();
    this.initialized = false;
    this.currentCart = null;
    this.events = {};

    if (this.config.get('debug')) {
      console.log('Cartz destroyed');
    }
  }
}

export default Cartz;
