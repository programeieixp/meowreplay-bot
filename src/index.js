require("dotenv").config();

const { Client, GatewayIntentBits, Events } = require("discord.js");
const { convertMessageLinks } = require("./services/linkConverter");

const token = process.env.DISCORD_TOKEN;
const embedEzApiKey = process.env.EMBEDEZ_API_KEY;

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

async function getPostedDate(originalUrl) {
  const endpoint = new URL("https://embedez.com/api/v1/providers/combined");
  endpoint.searchParams.set("q", originalUrl);

  const headers = {};
  if (embedEzApiKey) {
    headers.Authorization = `Bearer ${embedEzApiKey}`;
  }

  try {
    const response = await fetch(endpoint, { headers, signal: AbortSignal.timeout(10000) });
    if (!response.ok) return null;

    const result = await response.json();
    const postedDate = result?.data?.content?.postedDate;
    if (!result?.success || !postedDate) return null;

    const date = new Date(Number(postedDate));
    return Number.isNaN(date.getTime()) ? null : Math.floor(date.getTime() / 1000);
  } catch (error) {
    console.warn("Could not retrieve post date from EmbedEZ:", error.message);
    return null;
  }
}

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;

  // Wrapping a URL in Discord's <> syntax is an explicit opt-out.
  if (/<https?:\/\/[^>]+>/i.test(message.content)) return;

  const links = convertMessageLinks(message.content);
  if (links.length === 0) return;

  try {
    const entries = await Promise.all(links.map(async ({ platform, original, converted }) => {
      const postedTimestamp = await getPostedDate(original);
      const dateLine = postedTimestamp
        ? `วันที่โพสต์: <t:${postedTimestamp}:D>`
        : "วันที่โพสต์: ไม่พบข้อมูล";

      return [
        `**${platform.toUpperCase()}**`,
        dateLine,
        converted,
        `-# ↪ [Original Link ↗](${original})`
      ].join("\n");
    }));

    await message.reply({
      content: entries.join("\n\n").slice(0, 1900),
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
