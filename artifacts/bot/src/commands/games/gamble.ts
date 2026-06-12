import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { economyManager } from "../../managers/economy.js";
import { Colors, errorEmbed } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("gamble")
    .setDescription("Gamble your coins (50% chance)")
    .addIntegerOption((o) => o.setName("amount").setDescription("Amount to gamble").setRequired(true).setMinValue(1)),
  cooldown: 5,

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;
    const amount = interaction.options.getInteger("amount", true);
    const member = await economyManager.getMember(interaction.guild.id, interaction.user.id);

    if (member.balance < amount) {
      await interaction.reply({ embeds: [errorEmbed("Insufficient Funds", `You only have **${member.balance.toLocaleString()}** coins.`)], ephemeral: true });
      return;
    }

    const win = Math.random() < 0.5;
    if (win) {
      await economyManager.addBalance(interaction.guild.id, interaction.user.id, amount);
    } else {
      await economyManager.removeBalance(interaction.guild.id, interaction.user.id, amount);
    }

    const embed = new EmbedBuilder()
      .setColor(win ? Colors.Success : Colors.Error)
      .setTitle(win ? "🎰 You Won!" : "🎰 You Lost!")
      .setDescription(win
        ? `You won **${amount.toLocaleString()} coins**!`
        : `You lost **${amount.toLocaleString()} coins**.`)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;
