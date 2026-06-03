#!/usr/bin/env node

require('dotenv').config();
const config = require('./src/config');
const { fetchMultipleCategories } = require('./src/fetchers/substack');
const { summarizePosts, createDigest } = require('./src/summarizers/claude');
const { sendDigest } = require('./src/notifiers/telegram');

async function main() {
  console.log('🦞 Starting Substack Morning Digest...\n');
  console.log(`📅 ${new Date().toLocaleString()}\n`);

  try {
    // Validate config
    if (!config.telegram.chatId) {
      console.error('❌ ERROR: TELEGRAM_CHAT_ID not set!');
      console.error('\nTo get your chat ID:');
      console.error('   1. Run: node scripts/get-chat-id.js');
      console.error('   2. Send a message to your bot');
      console.error('   3. Set the environment variable: export TELEGRAM_CHAT_ID=your_id\n');
      process.exit(1);
    }

    // Step 1: Fetch posts
    console.log(`📰 Fetching posts from: ${config.digest.categories.join(', ')}`);
    const posts = await fetchMultipleCategories(config.digest.categories, config.digest.postsPerCategory);

    if (posts.length === 0) {
      console.log('⚠️  No posts fetched. Exiting.');
      return;
    }

    console.log(`\n✅ Fetched ${posts.length} posts`);

    // Step 2: Summarize with Claude
    const summarizedPosts = await summarizePosts(posts);

    // Step 3: Create digest
    const digest = createDigest(summarizedPosts);

    // Step 4: Send to Telegram
    const success = await sendDigest(digest, config.telegram.botToken, config.telegram.chatId);

    if (success) {
      console.log('\n🎉 Morning digest delivered successfully!\n');
    } else {
      console.log('\n❌ Failed to send digest\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

module.exports = { main };
