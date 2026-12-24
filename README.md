# meowreplay

A Discord bot that automatically detects social-media links and replies with embed-friendly previews.

## Requirements

- Node.js 20+
- A Discord application and bot token
- Message Content Intent enabled in the Discord Developer Portal

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set the `DISCORD_TOKEN` environment variable in your hosting provider.

3. Start the bot:

   ```bash
   npm start
   ```

Never commit your bot token or a `.env` file.

## Hosting

Set the start command to `npm start` and add `DISCORD_TOKEN` as a secret/environment variable in your host's dashboard.

## Status

The initial Discord.js client scaffold is in place. Link conversion providers and supported platforms will be added next.
