import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { levelingManager } from "../../managers/leveling.js";
import { Colors } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("rank")
    .setDescription("Check your or another user's rank and XP")
    .addUserOption((o) => o.setName("user").setDescription("User to check")),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;
    const target = interaction.options.getUser("user") ?? interaction.user;
    const member = await levelingManager.addXp(interaction.guild.id, target.id, 0).then(async () => {
      const { db, guildMembersTable } = await import("@workspace/db");
      const { eq, and } = await import("drizzle-orm");
      const [m] = await db
        .select()
        .from(guildMembersTable)
        .where(and(eq(guildMembersTable.guildId, interaction.guild!.id), eq(guildMembersTable.userId, target.id)))
        .limit(1);
      return m;
    });

    if (!member) {
      await interaction.reply({ content: "No data found for this user.", ephemeral: true });
      return;
    }

    const rank = await levelingManager.getRank(interaction.guild.id, target.id);
    const xpForNext = levelingManager.xpForLevel(member.level);

    const embed = new EmbedBuilder()
      .setColor(Colors.Primary)
      .setTitle(`⭐ Rank — ${target.username}`)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: "Rank", value: `#${rank}`, inline: true },
        { name: "Level", value: `${member.level}`, inline: true },
        { name: "XP", value: `${member.xp.toLocaleString()} / ${xpForNext.toLocaleString()}`, inline: true },
        { name: "Messages", value: `${member.messageCount.toLocaleString()}`, inline: true },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;
