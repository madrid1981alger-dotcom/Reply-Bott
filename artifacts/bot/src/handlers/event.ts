import { Client } from "discord.js";
import { readdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { logger } from "../utils/logger.js";

export interface BotEvent {
  name: string;
  once?: boolean;
  execute: (...args: unknown[]) => Promise<void>;
}

export async function loadEvents(client: Client) {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const eventsDir = join(__dirname, "../events");
  const files = await readdir(eventsDir);

  for (const file of files.filter((f) => f.endsWith(".ts") || f.endsWith(".js"))) {
    const filePath = join(eventsDir, file);
    const module = await import(pathToFileURL(filePath).href);
    const event: BotEvent = module.default ?? module.event;

    if (event?.name && event?.execute) {
      if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
      } else {
        client.on(event.name, (...args) => event.execute(...args));
      }
      logger.info(`Loaded event: ${event.name}`);
    }
  }
}
