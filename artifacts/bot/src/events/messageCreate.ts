import type { Message } from "discord.js";
import { ChannelType, EmbedBuilder } from "discord.js";
import { db, guildsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { levelingManager } from "../managers/leveling.js";
import { Colors } from "../utils/embed.js";
import type { BotEvent } from "../handlers/event.js";

const event: BotEvent = {
  name: "messageCreate",
  async execute(message: unknown) {
    const msg = message as Message;
    if (msg.author.bot || msg.channel.type !== ChannelType.GuildText || !msg.guild) return;

    const [guild] = await db.select().from(guildsTable).where(eq(guildsTable.id, msg.guild.id)).limit(1);

    if (guild?.antiSpam || guild?.antiLinks || guild?.antiProfanity) {
      const content = msg.content.toLowerCase();

      if (guild.antiLinks && /https?:\/\/[^\s]+/.test(content)) {
        await msg.delete().catch(() => null);
        await msg.channel.send({ content: `⛔ <@${msg.author.id}> Links are not allowed here.` }).then((m) => {
          setTimeout(() => m.delete().catch(() => null), 5000);
        });
        return;
      }

      const badWords = ["spam", "badword"];
      if (guild.antiProfanity && badWords.some((w) => content.includes(w))) {
        await msg.delete().catch(() => null);
        return;
      }
    }

    if (!guild?.levelingEnabled) return;

    const { leveledUp, newLevel } = await levelingManager.addXp(msg.guild.id, msg.author.id);

    if (leveledUp) {
      const embed = new EmbedBuilder()
        .setColor(Colors.Gold)
        .setTitle("Level Up!")
        .setDescription(`🎉 Congratulations <@${msg.author.id}>! You reached **Level ${newLevel}**!`)
        .setThumbnail(msg.author.displayAvatarURL())
        .setTimestamp();

      await msg.channel.send({ embeds: [embed] });

      const member = msg.member;
      if (member) {
        await levelingManager.applyLevelRoles(msg.guild, member, newLevel);
      }
    }
  },
};

export default event;
