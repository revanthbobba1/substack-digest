const axios = require('axios');

// Substack category IDs (from API /v1/categories)
const CATEGORIES = {
  technology: 4,
  business: 62,
  culture: 96,
  usPolitics: 76739,
  finance: 153,
  food: 13645,
  sports: 94,
  art: 15417,
  worldPolitics: 76740,
  news: 103,
  fashion: 49715,
  music: 11,
  science: 134,
  literature: 339,
  fiction: 284,
  health: 355
};

/**
 * Fetches the latest post from a Substack publication
 */
async function fetchLatestPost(subdomain) {
  try {
    const url = `https://${subdomain}.substack.com/api/v1/archive?sort=new&limit=1`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      },
      timeout: 5000
    });

    if (response.data && response.data.length > 0) {
      const post = response.data[0];
      return {
        title: post.title || 'Untitled',
        url: post.canonical_url || `https://${subdomain}.substack.com/p/${post.slug}`,
        excerpt: post.description || post.subtitle || 'No description available',
        publishedAt: post.post_date
      };
    }
  } catch (error) {
    console.error(`  ⚠️  Failed to fetch from ${subdomain}: ${error.message}`);
  }
  return null;
}

/**
 * Fetches top posts from Substack by category
 * @param {string|number} categoryId - Category name (e.g., 'technology') or numeric ID (e.g., 4)
 * @param {number} limit - Number of posts to fetch
 * @returns {Promise<Array>} Array of post objects
 */
async function fetchSubstackPosts(categoryId = 'technology', limit = 5) {
  // Convert category name to ID if string
  const numericId = typeof categoryId === 'string' ? CATEGORIES[categoryId] : categoryId;

  if (!numericId) {
    throw new Error(`Unknown category: ${categoryId}. Available: ${Object.keys(CATEGORIES).join(', ')}`);
  }

  try {
    const url = `https://substack.com/api/v1/category/public/${numericId}/all`;

    console.log(`\nFetching top publications for category "${categoryId}"...`);
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      }
    });

    if (!response.data || !response.data.publications) {
      console.error('Unexpected API response structure');
      return [];
    }

    // Get top publications
    const publications = response.data.publications.slice(0, limit);
    const posts = [];

    // Fetch latest post from each publication
    for (const pub of publications) {
      if (pub.subdomain) {
        console.log(`  → ${pub.name} (${pub.subdomain}.substack.com)`);
        const post = await fetchLatestPost(pub.subdomain);
        if (post) {
          posts.push({
            ...post,
            author: pub.author_name || pub.name,
            publicationName: pub.name,
            category: categoryId  // Add category info
          });
        }
      }
    }

    return posts;
  } catch (error) {
    console.error('Error fetching Substack posts:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
    }
    return [];
  }
}

/**
 * Fetches posts from multiple categories
 * @param {Array<string>} categories - Array of category IDs
 * @param {number} postsPerCategory - Posts per category
 * @returns {Promise<Array>} Combined array of posts
 */
async function fetchMultipleCategories(categories = ['technology', 'business', 'culture', 'finance', 'sports', 'science'], postsPerCategory = 3) {
  const allPosts = [];

  for (const category of categories) {
    const posts = await fetchSubstackPosts(category, postsPerCategory);
    allPosts.push(...posts);
  }

  return allPosts;
}

module.exports = {
  fetchSubstackPosts,
  fetchMultipleCategories,
  CATEGORIES
};
