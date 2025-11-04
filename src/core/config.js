import { isValidEmail, isValidUrl } from '../utils/validators.js';

/**
 * Default configuration
 */
export const DEFAULT_CONFIG = {
  abandonmentTimeoutMinutes: 15,
  retentionDays: 7,
  storagePrefix: 'cartz',
  enableExitIntent: false,
  debug: false
};

/**
 * Validate and merge configuration
 */
class Config {
  constructor(userConfig = {}) {
    this.config = this.validate(userConfig);
  }

  /**
   * Validate user configuration
   * @param {object} userConfig
   * @returns {object} Validated and merged config
   */
  validate(userConfig) {
    const config = { ...DEFAULT_CONFIG, ...userConfig };

    // Required fields validation
    if (!config.apiKey) {
      throw new Error('CartzJS: apiKey is required');
    }

    // Validate webhook URL if provided
    if (config.webhookUrl && !isValidUrl(config.webhookUrl)) {
      throw new Error('CartzJS: webhookUrl must be a valid URL');
    }

    // Validate providers if provided
    if (config.providers) {
      if (!Array.isArray(config.providers)) {
        throw new Error('CartzJS: providers must be an array');
      }

      config.providers.forEach((provider, index) => {
        if (!provider.name) {
          throw new Error(`CartzJS: Provider at index ${index} must have a name`);
        }
        if (!provider.config) {
          throw new Error(`CartzJS: Provider "${provider.name}" must have a config object`);
        }
      });
    }

    // Validate timeout
    if (typeof config.abandonmentTimeoutMinutes !== 'number' || config.abandonmentTimeoutMinutes <= 0) {
      throw new Error('CartzJS: abandonmentTimeoutMinutes must be a positive number');
    }

    // Validate retention days
    if (typeof config.retentionDays !== 'number' || config.retentionDays <= 0) {
      throw new Error('CartzJS: retentionDays must be a positive number');
    }

    // Validate shouldAbandon if provided
    if (config.shouldAbandon && typeof config.shouldAbandon !== 'function') {
      throw new Error('CartzJS: shouldAbandon must be a function');
    }

    // Validate identify if provided
    if (config.identify && typeof config.identify !== 'function') {
      throw new Error('CartzJS: identify must be a function');
    }

    return config;
  }

  /**
   * Get configuration value
   * @param {string} key
   * @returns {*}
   */
  get(key) {
    return this.config[key];
  }

  /**
   * Get all configuration
   * @returns {object}
   */
  getAll() {
    return { ...this.config };
  }

  /**
   * Update configuration
   * @param {object} updates
   */
  update(updates) {
    this.config = this.validate({ ...this.config, ...updates });
  }
}

export default Config;
