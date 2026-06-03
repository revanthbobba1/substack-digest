# Substack Morning Digest 📰

Automated daily digest that fetches trending Substack posts, summarizes them with Claude, and delivers them to your Telegram every morning.

## Features

- ✅ Fetches top posts from your favorite Substack categories
- ✅ AI-powered summaries using Claude Sonnet 4.5
- ✅ Delivers formatted digest to Telegram
- ✅ Runs automatically every morning (or on-demand)
- ✅ Runs locally - no VPS needed!

## Setup

### 1. Get Your Telegram Chat ID

```bash
node scripts/get-chat-id.js
```

Then send any message to your bot (@revbob_bot). The script will display your chat ID.

### 2. Set Environment Variables

Add to your `~/.zshrc` (already done):

```bash
export ANTHROPIC_API_KEY="sk-ant-api03-..."
export TELEGRAM_CHAT_ID="your_chat_id_here"
```

Then reload:
```bash
source ~/.zshrc
```

### 3. Test It Out

Run manually to test:

```bash
node digest.js
```

You should receive a digest in Telegram!

## Customize

Edit `src/config.js` to change settings:

```javascript
digest: {
  categories: ['technology', 'business'],  // Change categories
  postsPerCategory: 3  // Change number of posts
}
```

### Available Categories

```javascript
technology, business, culture, usPolitics, finance, food,
sports, art, worldPolitics, news, fashion, music, science,
literature, fiction, health
```

## Schedule Daily Delivery

### Option 1: macOS Scheduled Wake + Cron

**Set Mac to wake at 7 AM daily:**

```bash
sudo pmset repeat wake MTWRFSU 07:00:00
```

**Add to crontab:**

```bash
crontab -e
```

Add this line:

```
0 7 * * * cd /Users/revanthbobba/Documents/openclaw && /usr/local/bin/node digest.js >> /tmp/digest.log 2>&1
```

Your Mac will wake up at 7 AM, run the script, send the digest, and you can let it go back to sleep!

### Option 2: Deploy to VPS (Optional)

If you want it to run even when your Mac is off, deploy to a VPS like DigitalOcean ($5/month):

1. Copy project to VPS
2. Install Node.js and dependencies
3. Set environment variables
4. Add to crontab

## Project Structure

```
openclaw/
├── src/
│   ├── fetchers/
│   │   └── substack.js      # Fetches Substack posts
│   ├── summarizers/
│   │   └── claude.js        # Summarizes with Claude
│   ├── notifiers/
│   │   └── telegram.js      # Sends to Telegram
│   └── config.js            # Centralized configuration
├── scripts/
│   └── get-chat-id.js       # Helper to get Telegram chat ID
├── digest.js                # Main script ⭐
├── .env.example             # Environment variables template
├── .gitignore               # Git ignore file
├── package.json
├── README.md
└── SESSION_NOTES.md         # Development notes
```

## Troubleshooting

**"TELEGRAM_CHAT_ID not set"**
- Run `node scripts/get-chat-id.js` and message your bot
- Add `export TELEGRAM_CHAT_ID=...` to `~/.zshrc`

**"Could not resolve authentication"**
- Make sure `ANTHROPIC_API_KEY` is set
- Run: `source ~/.zshrc`

**No posts fetched**
- Check internet connection
- Try different categories
- Substack API might be rate-limiting

## Development

Test the full pipeline:

```bash
# Make sure environment variables are set
export ANTHROPIC_API_KEY="your-key"
export TELEGRAM_CHAT_ID="your-chat-id"

# Run the digest
node digest.js
```

To modify categories or settings, edit `src/config.js`.

## License

MIT

---

Built with Claude Code 🦞
