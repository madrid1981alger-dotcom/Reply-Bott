import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member from the server")
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption((o) => o.setName("user").setDescription("User to kick").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason for kick")),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";
    const member = interaction.guild?.members.cache.get(target.id);

    if (!member) {
      await interaction.reply({ embeds: [errorEmbed("Not Found", "User not found in this server.")], ephemeral: true });
      return;
    }
    if (!member.kickable) {
      await interaction.reply({ embeds: [errorEmbed("Cannot Kick", "I cannot kick this user.")], ephemeral: true });
      return;
    }

    await member.kick(reason);
    await interaction.reply({
      embeds: [successEmbed("User Kicked", `**${target.tag}** has been kicked.\n**Reason:** ${reason}`)],
    });
  },
};

export default command;
