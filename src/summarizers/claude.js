const Anthropic = require('@anthropic-ai/sdk');
const config = require('../config');

const anthropic = new Anthropic({
  apiKey: config.anthropic.apiKey
});

/**
 * Summarizes a single Substack post using Claude
 * @param {Object} post - Post object with title, excerpt, url
 * @returns {Promise<string>} Summary of the post
 */
async function summarizePost(post) {
  try {
    const prompt = `Please provide a concise 2-3 sentence summary of this Substack post:

Title: ${post.title}
Author: ${post.author} (${post.publicationName})
Excerpt: ${post.excerpt}

Focus on the key takeaways and main points. Keep it brief and engaging.`;

    const message = await anthropic.messages.create({
      model: config.anthropic.model,
      max_tokens: config.anthropic.maxTokens,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    return message.content[0].text;
  } catch (error) {
    console.error(`Error summarizing post "${post.title}":`, error.message);
    return post.excerpt; // Fallback to excerpt if summarization fails
  }
}

/**
 * Summarizes multiple posts in batch
 * @param {Array<Object>} posts - Array of post objects
 * @returns {Promise<Array<Object>>} Posts with summaries added
 */
async function summarizePosts(posts) {
  console.log(`\nSummarizing ${posts.length} posts with Claude...`);

  const summarizedPosts = [];

  for (const post of posts) {
    console.log(`  → Summarizing: ${post.title}`);
    const summary = await summarizePost(post);
    summarizedPosts.push({
      ...post,
      summary
    });
  }

  return summarizedPosts;
}

/**
 * Creates a digest from summarized posts, grouped by category
 * @param {Array<Object>} posts - Array of summarized posts
 * @returns {string} Formatted digest
 */
function createDigest(posts) {
  let digest = '📰 *Your Morning Substack Digest*\n';
  digest += `_${new Date().toLocaleDateString()}_\n\n`;
  digest += '═'.repeat(40) + '\n\n';

  // Group posts by category
  const postsByCategory = {};
  posts.forEach(post => {
    const category = post.category || 'Other';
    if (!postsByCategory[category]) {
      postsByCategory[category] = [];
    }
    postsByCategory[category].push(post);
  });

  // Category emojis
  const categoryEmojis = {
    technology: '💻',
    business: '💼',
    culture: '🎭',
    finance: '💰',
    sports: '⚽',
    science: '🔬',
    food: '🍽',
    art: '🎨',
    news: '📰',
    health: '🏥'
  };

  // Format each category section
  Object.entries(postsByCategory).forEach(([category, categoryPosts]) => {
    const emoji = categoryEmojis[category] || '📌';
    const categoryName = category.charAt(0).toUpperCase() + category.slice(1);

    digest += `${emoji} *${categoryName.toUpperCase()}*\n\n`;

    categoryPosts.forEach((post, index) => {
      digest += `*${index + 1}. ${post.title}*\n`;
      digest += `_by ${post.author} • ${post.publicationName}_\n\n`;
      digest += `${post.summary}\n\n`;
      digest += `📖 [Read Full Article](${post.url})\n`;
      digest += `🔗 ${post.url}\n\n`;

      if (index < categoryPosts.length - 1) {
        digest += '─'.repeat(40) + '\n\n';
      }
    });

    digest += '\n' + '═'.repeat(40) + '\n\n';
  });

  digest += `_Generated with Claude ∙ Powered by OpenClaw 🦞_`;

  return digest;
}

module.exports = {
  summarizePost,
  summarizePosts,
  createDigest
};
