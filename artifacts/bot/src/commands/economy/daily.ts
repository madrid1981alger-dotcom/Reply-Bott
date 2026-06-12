import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { economyManager } from "../../managers/economy.js";
import { Colors, errorEmbed } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("daily")
    .setDescription("Claim your daily reward"),
  cooldown: 5,

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;
    const result = await economyManager.claimDaily(interaction.guild.id, interaction.user.id);

    if (!result.success) {
      const ts = Math.floor(result.nextClaim!.getTime() / 1000);
      await interaction.reply({
        embeds: [errorEmbed("Already Claimed", `You can claim your daily again <t:${ts}:R>.`)],
        ephemeral: true,
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(Colors.Gold)
      .setTitle("🎁 Daily Reward!")
      .setDescription(`You claimed **${result.amount.toLocaleString()} coins**!\nCome back tomorrow for more.`)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;
