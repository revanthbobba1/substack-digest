# Substack Digest Skill

Fetches trending Substack posts, summarizes with Claude, and delivers via Telegram.

## When to use

Use when:
- User asks for their daily Substack digest
- Scheduled to run every morning at 7 AM
- User wants to see trending posts from tech, business, etc.

## How it works

1. Fetches top posts from configured Substack categories
2. Summarizes each post using Claude
3. Formats into a clean digest
4. Sends via Telegram

## Commands

```bash
# Run the digest
node digest.js
```

## Configuration

Set these environment variables:
- `ANTHROPIC_API_KEY` - Claude API key
- `TELEGRAM_CHAT_ID` - Your Telegram chat ID

Edit `src/config.js` to customize categories and posts per category.
