require("dotenv").config();

const { Client, GatewayIntentBits, Events } = require("discord.js");
const { convertMessageLinks } = require("./services/linkConverter");

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error("Missing DISCORD_TOKEN environment variable.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`meowreplay is online as ${readyClient.user.tag}`);
});

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;

  // Wrapping a URL in Discord's <> syntax is an explicit opt-out.
  if (/<https?:\/\/[^>]+>/i.test(message.content)) return;

  const links = convertMessageLinks(message.content);
  if (links.length === 0) return;

  const reply = links
    .map(({ platform, converted }) => `**${platform.toUpperCase()}**\n${converted}`)
    .join("\n\n");

  try {
    await message.reply({
      content: reply.slice(0, 1900),
      allowedMentions: { parse: [] }
    });
  } catch (error) {
    console.error("Could not send converted link reply:", error);
  }
});

client.login(token).catch((error) => {
  console.error("Failed to log in to Discord:", error);
  process.exit(1);
});
