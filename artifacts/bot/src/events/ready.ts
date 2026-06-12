import type { Client } from "discord.js";
import { ActivityType } from "discord.js";
import { logger } from "../utils/logger.js";
import type { BotEvent } from "../handlers/event.js";

const event: BotEvent = {
  name: "ready",
  once: true,
  async execute(client: unknown) {
    const c = client as Client<true>;
    logger.info(`Bot is online as ${c.user.tag}`);
    logger.info(`Serving ${c.guilds.cache.size} guilds`);

    const activities = [
      { name: "your server", type: ActivityType.Watching },
      { name: "/help for commands", type: ActivityType.Playing },
      { name: `${c.guilds.cache.size} servers`, type: ActivityType.Watching },
    ];

    let i = 0;
    c.user.setPresence({ activities: [activities[0]!], status: "online" });

    setInterval(() => {
      i = (i + 1) % activities.length;
      c.user.setPresence({ activities: [activities[i]!], status: "online" });
    }, 30_000);
  },
};

export default event;
