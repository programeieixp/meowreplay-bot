# meowreplay

A Discord bot that automatically replies to public social-media post links with Discord-friendly preview URLs.

## Supported platforms

| Platform | Behavior |
| --- | --- |
| TikTok | Rewrites public video/photo post links to vxtiktok.com |
| X / Twitter | Rewrites public status links to fxtwitter.com |
| Reddit | Rewrites public post links to vxreddit.com |
| Instagram | Rewrites public post, reel, and TV links to ddinstagram.com |
| YouTube | Leaves links unchanged so Discord can use its native YouTube preview |

The rewrite providers are third-party services. Their availability and embed behavior can change independently of this bot. meowreplay does not download or re-upload media.

## Requirements

- Node.js 20+
- A Discord application and bot token
- Message Content Intent enabled in the Discord Developer Portal

## Local development

1. Install dependencies: `npm install`
2. Set `DISCORD_TOKEN` as an environment variable.
3. Start the bot: `npm start`
4. Run tests: `npm test`

Never commit your bot token or a `.env` file.

## Discord permissions

Grant the bot View Channels, Read Message History, and Send Messages. Enable Message Content Intent in the Developer Portal. It does not need Manage Messages.

## Hosting

Set the start command to `npm start` and add `DISCORD_TOKEN` as a secret/environment variable in your host's dashboard.

## Notes

- The bot ignores messages from bots and messages outside servers.
- Wrapping a URL in Discord's angle-bracket syntax (for example, `<https://x.com/user/status/123>`) opts that message out.
- Only recognized public post URL patterns are rewritten. YouTube links are intentionally left untouched because Discord already provides native previews.
