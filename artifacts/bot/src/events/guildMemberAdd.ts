import type { GuildMember } from "discord.js";
import { EmbedBuilder } from "discord.js";
import { db, guildsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { Colors } from "../utils/embed.js";
import type { BotEvent } from "../handlers/event.js";

const event: BotEvent = {
  name: "guildMemberAdd",
  async execute(member: unknown) {
    const m = member as GuildMember;

    const [guild] = await db.select().from(guildsTable).where(eq(guildsTable.id, m.guild.id)).limit(1);

    if (!guild) return;

    if (guild.autoRoleId) {
      const role = m.guild.roles.cache.get(guild.autoRoleId);
      if (role) await m.roles.add(role).catch(() => null);
    }

    if (guild.welcomeChannelId) {
      const channel = m.guild.channels.cache.get(guild.welcomeChannelId);
      if (channel?.isTextBased()) {
        const msg = (guild.welcomeMessage || "Welcome {user} to {server}!")
          .replace("{user}", `<@${m.id}>`)
          .replace("{server}", m.guild.name)
          .replace("{count}", m.guild.memberCount.toString());

        const embed = new EmbedBuilder()
          .setColor(Colors.Success)
          .setTitle(`Welcome to ${m.guild.name}!`)
          .setDescription(msg)
          .setThumbnail(m.user.displayAvatarURL())
          .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => null);
      }
    }
  },
};

export default event;
