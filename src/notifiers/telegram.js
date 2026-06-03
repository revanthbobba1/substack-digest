const TelegramBot = require('node-telegram-bot-api');

/**
 * Splits a long message into chunks that fit Telegram's limit
 * @param {string} message - The message to split
 * @param {number} maxLength - Maximum length per chunk (default 4000 to be safe)
 * @returns {Array<string>} Array of message chunks
 */
function splitMessage(message, maxLength = 4000) {
  // If message fits, return as-is
  if (message.length <= maxLength) {
    return [message];
  }

  // Split by category sections (double line separator)
  const sections = message.split('═'.repeat(40));
  const chunks = [];
  let currentChunk = sections[0]; // Header

  for (let i = 1; i < sections.length; i++) {
    const section = '═'.repeat(40) + sections[i];

    // If adding this section would exceed limit, start new chunk
    if ((currentChunk + section).length > maxLength) {
      chunks.push(currentChunk.trim());
      currentChunk = section;
    } else {
      currentChunk += section;
    }
  }

  // Add the last chunk
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

/**
 * Sends a digest via Telegram (splits into multiple messages if needed)
 * @param {string} digest - The formatted digest message
 * @param {string} botToken - Telegram bot token
 * @param {string} chatId - Telegram chat ID to send to
 * @returns {Promise<boolean>} Success status
 */
async function sendDigest(digest, botToken, chatId) {
  try {
    const bot = new TelegramBot(botToken);
    const chunks = splitMessage(digest);

    console.log(`\nSending digest to Telegram (chat: ${chatId})...`);
    console.log(`  Digest split into ${chunks.length} message(s)`);

    for (let i = 0; i < chunks.length; i++) {
      console.log(`  Sending part ${i + 1}/${chunks.length}...`);

      await bot.sendMessage(chatId, chunks[i], {
        parse_mode: 'Markdown',
        disable_web_page_preview: true
      });

      // Small delay between messages to avoid rate limiting
      if (i < chunks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    console.log('✅ Digest sent successfully!');
    return true;
  } catch (error) {
    console.error('❌ Error sending Telegram message:', error.message);
    return false;
  }
}

/**
 * Gets your Telegram chat ID
 * @param {string} botToken - Telegram bot token
 * @returns {Promise<void>}
 */
async function getChatId(botToken) {
  const bot = new TelegramBot(botToken, { polling: true });

  console.log('\n📱 Send any message to your bot to get your chat ID...');
  console.log('Press Ctrl+C to exit\n');

  bot.on('message', (msg) => {
    console.log(`\n✅ Your chat ID is: ${msg.chat.id}`);
    console.log(`   User: ${msg.from.first_name} ${msg.from.last_name || ''}`);
    console.log(`   Username: @${msg.from.username || 'N/A'}`);
    console.log('\nUse this chat ID to send digests!\n');
  });
}

module.exports = {
  sendDigest,
  getChatId
};
