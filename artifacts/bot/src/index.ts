import { Client, GatewayIntentBits, Partials, Collection } from "discord.js";
import { loadCommands, registerCommands } from "./handlers/command.js";
import { loadEvents } from "./handlers/event.js";
import { logger } from "./utils/logger.js";
import type { Command } from "./handlers/command.js";

declare module "discord.js" {
  interface Client {
    commands: Collection<string, Command>;
  }
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildModeration,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

client.commands = new Collection();

async function main() {
  const token = process.env["DISCORD_BOT_TOKEN"];
  if (!token) throw new Error("DISCORD_BOT_TOKEN is required");

  logger.info("Loading commands and events...");
  await loadCommands(client);
  await loadEvents(client);

  logger.info("Registering slash commands...");
  await registerCommands(client);

  logger.info("Logging in to Discord...");
  await client.login(token);
}

main().catch((err) => {
  logger.error({ err }, "Fatal error starting bot");
  process.exit(1);
});
