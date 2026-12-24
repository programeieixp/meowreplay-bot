# meowreplay

A Discord bot that automatically replies to public social-media post links with EmbedEZ-friendly URLs.

## Supported platforms

| Platform | Behavior |
| --- | --- |
| TikTok | Rewrites public video/photo post links to tiktokez.com, including vt.tiktok.com and vm.tiktok.com short links |
| X / Twitter | Rewrites public status links to xeezz.com |
| Reddit | Rewrites public post links to redditez.com |
| Instagram | Rewrites public post, reel, and TV links to instagramez.com |
| YouTube | Leaves links unchanged so Discord can use its native YouTube preview |

For each converted link, the bot also includes the original URL. It attempts to retrieve the post date from the EmbedEZ combined API. Full post metadata, including postedDate, may require an EmbedEZ API key. Without one, the bot displays that the date could not be retrieved.

The rewrite providers are third-party services. Their availability and embed behavior can change independently of this bot. meowreplay does not download or re-upload media.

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
