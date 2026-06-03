const config = require('../src/config');
const { getChatId } = require('../src/notifiers/telegram');

const BOT_TOKEN = config.telegram.botToken;

console.log('='.repeat(50));
console.log('TELEGRAM CHAT ID FINDER');
console.log('='.repeat(50));

getChatId(BOT_TOKEN);
