import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { Colors } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("coinflip")
    .setDescription("Flip a coin"),
  cooldown: 2,

  async execute(interaction: ChatInputCommandInteraction) {
    const result = Math.random() < 0.5 ? "Heads" : "Tails";
    const embed = new EmbedBuilder()
      .setColor(Colors.Gold)
      .setTitle("🪙 Coin Flip")
      .setDescription(`It landed on **${result}**!`)
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};

export default command;
