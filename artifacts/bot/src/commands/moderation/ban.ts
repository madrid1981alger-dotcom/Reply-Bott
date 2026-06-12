import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { db, warningsTable } from "@workspace/db";
import { successEmbed, errorEmbed } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member from the server")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption((o) => o.setName("user").setDescription("User to ban").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason for ban"))
    .addIntegerOption((o) => o.setName("days").setDescription("Delete messages from last N days (0-7)").setMinValue(0).setMaxValue(7)),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";
    const days = interaction.options.getInteger("days") ?? 0;

    const member = interaction.guild?.members.cache.get(target.id);
    if (member && !member.bannable) {
      await interaction.reply({ embeds: [errorEmbed("Cannot Ban", "I cannot ban this user.")], ephemeral: true });
      return;
    }

    try {
      await interaction.guild?.members.ban(target.id, { reason, deleteMessageSeconds: days * 86400 });
      await interaction.reply({
        embeds: [successEmbed("User Banned", `**${target.tag}** has been banned.\n**Reason:** ${reason}`)],
      });
    } catch {
      await interaction.reply({ embeds: [errorEmbed("Ban Failed", "Failed to ban this user.")], ephemeral: true });
    }
  },
};

export default command;
