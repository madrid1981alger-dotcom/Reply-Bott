import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";
import { parseDuration, formatDuration } from "../../utils/permissions.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("mute")
    .setDescription("Timeout (mute) a member")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((o) => o.setName("user").setDescription("User to mute").setRequired(true))
    .addStringOption((o) => o.setName("duration").setDescription("Duration (e.g. 10m, 1h, 1d)").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason for mute")),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user", true);
    const durationStr = interaction.options.getString("duration", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";
    const durationMs = parseDuration(durationStr);

    if (!durationMs) {
      await interaction.reply({ embeds: [errorEmbed("Invalid Duration", "Use format: 10s, 5m, 1h, 1d")], ephemeral: true });
      return;
    }

    const member = interaction.guild?.members.cache.get(target.id);
    if (!member || !member.moderatable) {
      await interaction.reply({ embeds: [errorEmbed("Cannot Mute", "I cannot mute this user.")], ephemeral: true });
      return;
    }

    await member.timeout(durationMs, reason);
    await interaction.reply({
      embeds: [successEmbed("User Muted", `**${target.tag}** has been muted for **${formatDuration(durationMs)}**.\n**Reason:** ${reason}`)],
    });
  },
};

export default command;
