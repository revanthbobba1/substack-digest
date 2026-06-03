/**
 * Centralized configuration for Substack Digest
 */

module.exports = {
  // Telegram Bot Configuration
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || 'REDACTED',
    chatId: process.env.TELEGRAM_CHAT_ID || ''
  },

  // Anthropic API Configuration
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: 'claude-haiku-4-5',  // Latest Haiku - cheaper, faster model for simple tasks
    maxTokens: 150
  },

  // Digest Configuration
  digest: {
    categories: ['technology', 'business', 'culture', 'finance', 'sports', 'science'],  // Substack categories to fetch
    postsPerCategory: 1                       // Number of posts per category
  }
};
