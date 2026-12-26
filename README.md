# meowreplay

A Discord bot that automatically replies to public social-media post links with EmbedEZ-friendly URLs.

## Supported platforms

meowreplay recognizes public post/share URLs from these sources:

- TikTok (including common short-share domains)
- Instagram (posts, Reels, and recognized share paths)
- X / Twitter
- Reddit
- iFunny, Snapchat, Imgur, Bilibili, Weibo, Pinterest, Newgrounds
- Douyin, Xiaohongshu (RedNote), Bluesky, Twitch, Pixiv, Kick
- DeviantArt, Tumblr, Coub, Dumpert, and supported Mastodon/Misskey-style Fediverse links

For providers with an EmbedEZ link-rewrite domain, the bot rewrites the URL for a Discord-friendly preview. For other recognized providers, it keeps the original URL and asks EmbedEZ's combined endpoint for media URLs as an additional Discord preview fallback.

The bot also adds the post date when EmbedEZ returns it. Full metadata may require an `EMBEDEZ_API_KEY`.

**Important:** provider support is not identical across platforms. Instagram is not listed among EmbedEZ's combined API sources, so its preview still depends on the Instagram link-rewrite service. Private, deleted, region-restricted, age-restricted, or otherwise unavailable posts may not return media. No third-party service can guarantee every post.

## Requirements

- Node.js 20+
- A Discord application and bot token
- Message Content Intent enabled in the Discord Developer Portal

## Local development

1. Install dependencies: `npm install`
2. Set `DISCORD_TOKEN` as an environment variable.
3. Optionally set `EMBEDEZ_API_KEY` to retrieve full post metadata, including the post date.
4. Start the bot: `npm start`
5. Run tests: `npm test`

Never commit your bot token, API key, or a `.env` file.

## Discord permissions

Grant the bot View Channels, Read Message History, and Send Messages. Enable Message Content Intent in the Developer Portal. It does not need Manage Messages.

## Hosting

Set the start command to `npm start` and add `DISCORD_TOKEN` as a secret/environment variable in your host's dashboard. Add `EMBEDEZ_API_KEY` as a secret if you have an EmbedEZ API key.

## Notes

- The bot ignores messages from bots and messages outside servers.
- Wrapping a URL in Discord's angle-bracket syntax (for example, `<https://x.com/user/status/123>`) opts that message out.
- Only recognized public post URL patterns are rewritten. YouTube links are intentionally left untouched because Discord already provides native previews.
