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
  if (embedEzApiKey) headers.Authorization = `Bearer ${embedEzApiKey}`;

  try {
    const response = await fetch(endpoint, { headers, signal: AbortSignal.timeout(10000) });
    if (!response.ok) return null;

    const result = await response.json();
    const postedDate = result?.data?.content?.postedDate;
    if (!result?.success || !postedDate) return null;

    const numericDate = Number(postedDate);
    const date = new Date(numericDate < 1e12 ? numericDate * 1000 : numericDate);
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

  let processingMessage;

  try {
    // Send a normal bot message, not a Discord reply, so the original sender
    // is not displayed as a reply preview/quoted message.
    processingMessage = await message.channel.send({
      content: "••• RePlay กำลังคิด...",
      allowedMentions: { parse: [] }
    });

    const results = await Promise.all(links.slice(0, 5).map(async ({ original, converted }) => {
      const postedTimestamp = await getPostedDate(original);
      const dateLine = postedTimestamp
        ? `วันที่โพสต์: <t:${postedTimestamp}:D> · <t:${postedTimestamp}:R>`
        : null;
      return { converted, dateLine };
    }));

    // Keep converted URLs as plain message content. Do not attach custom
    // embeds: Discord can then generate the provider's native video preview.
    const output = results.map(({ converted, dateLine }) =>
      dateLine ? `${converted}\n-# ${dateLine}` : converted
    ).join("\n\n");

    await processingMessage.edit({
      content: output.slice(0, 1900),
      allowedMentions: { parse: [] }
    });
  } catch (error) {
    console.error("Could not send converted link:", error);
    if (processingMessage) {
      await processingMessage.edit({
        content: "⚠️ แปลงลิงก์ไม่สำเร็จ ลองใหม่อีกครั้งนะ"
      }).catch(() => {});
    }
  }
});

client.login(token).catch((error) => {
  console.error("Failed to log in to Discord:", error);
  process.exit(1);
});
