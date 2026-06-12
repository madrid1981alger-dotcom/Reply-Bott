import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { Colors } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("roll")
    .setDescription("Roll a dice")
    .addIntegerOption((o) => o.setName("sides").setDescription("Number of sides (default: 6)").setMinValue(2).setMaxValue(1000)),
  cooldown: 2,

  async execute(interaction: ChatInputCommandInteraction) {
    const sides = interaction.options.getInteger("sides") ?? 6;
    const result = Math.floor(Math.random() * sides) + 1;
    const embed = new EmbedBuilder()
      .setColor(Colors.Info)
      .setTitle("🎲 Dice Roll")
      .setDescription(`You rolled a **d${sides}** and got **${result}**!`)
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};

export default command;
