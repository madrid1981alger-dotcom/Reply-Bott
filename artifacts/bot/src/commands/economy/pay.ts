import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { economyManager } from "../../managers/economy.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("pay")
    .setDescription("Send coins to another user")
    .addUserOption((o) => o.setName("user").setDescription("User to pay").setRequired(true))
    .addIntegerOption((o) => o.setName("amount").setDescription("Amount to pay").setRequired(true).setMinValue(1)),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;
    const target = interaction.options.getUser("user", true);
    const amount = interaction.options.getInteger("amount", true);

    if (target.id === interaction.user.id) {
      await interaction.reply({ embeds: [errorEmbed("Invalid", "You cannot pay yourself.")], ephemeral: true });
      return;
    }

    const success = await economyManager.transfer(interaction.guild.id, interaction.user.id, target.id, amount);
    if (!success) {
      await interaction.reply({ embeds: [errorEmbed("Insufficient Funds", "You don't have enough coins.")], ephemeral: true });
      return;
    }

    await interaction.reply({
      embeds: [successEmbed("Payment Sent", `You sent **${amount.toLocaleString()} coins** to <@${target.id}>.`)],
    });
  },
};

export default command;
