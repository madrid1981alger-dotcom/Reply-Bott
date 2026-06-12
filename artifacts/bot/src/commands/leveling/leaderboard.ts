import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { levelingManager } from "../../managers/leveling.js";
import { Colors } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const medals = ["🥇", "🥈", "🥉"];

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Show the server XP leaderboard"),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;
    await interaction.deferReply();

    const top = await levelingManager.getLeaderboard(interaction.guild.id, 10);

    const lines = top.map((m, i) => {
      const medal = medals[i] ?? `**${i + 1}.**`;
      return `${medal} <@${m.userId}> — Level **${m.level}** (${m.xp.toLocaleString()} XP)`;
    });

    const embed = new EmbedBuilder()
      .setColor(Colors.Gold)
      .setTitle(`🏆 ${interaction.guild.name} Leaderboard`)
      .setDescription(lines.length ? lines.join("\n") : "No data yet. Start chatting!")
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};

export default command;
