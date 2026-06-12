import { Client, Collection, REST, Routes, SlashCommandBuilder } from "discord.js";
import { readdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { logger } from "../utils/logger.js";

export interface Command {
  data: SlashCommandBuilder | Omit<SlashCommandBuilder, "addSubcommand" | "addSubcommandGroup">;
  execute: (interaction: import("discord.js").ChatInputCommandInteraction) => Promise<void>;
  cooldown?: number;
}

export async function loadCommands(client: Client & { commands: Collection<string, Command> }) {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const commandsDir = join(__dirname, "../commands");

  const categories = await readdir(commandsDir);

  for (const category of categories) {
    const files = await readdir(join(commandsDir, category)).catch(() => [] as string[]);
    for (const file of files.filter((f) => f.endsWith(".ts") || f.endsWith(".js"))) {
      const filePath = join(commandsDir, category, file);
      const module = await import(pathToFileURL(filePath).href);
      const command: Command = module.default ?? module.command;
      if (command?.data && command?.execute) {
        client.commands.set(command.data.name, command);
        logger.info(`Loaded command: ${command.data.name} (${category})`);
      }
    }
  }

  logger.info(`Total commands loaded: ${client.commands.size}`);
}

export async function registerCommands(client: Client & { commands: Collection<string, Command> }) {
  const token = process.env["DISCORD_BOT_TOKEN"]!;
  const clientId = process.env["DISCORD_CLIENT_ID"]!;

  const rest = new REST({ version: "10" }).setToken(token);
  const commands = [...client.commands.values()].map((c) => c.data.toJSON());

  try {
    logger.info(`Registering ${commands.length} slash commands...`);
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    logger.info("Slash commands registered globally.");
  } catch (err) {
    logger.error({ err }, "Failed to register slash commands");
  }
}
