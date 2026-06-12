import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { Colors } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("avatar")
    .setDescription("Get a user's avatar")
    .addUserOption((o) => o.setName("user").setDescription("Target user")),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user") ?? interaction.user;
    const embed = new EmbedBuilder()
      .setColor(Colors.Primary)
      .setTitle(`${target.username}'s Avatar`)
      .setImage(target.displayAvatarURL({ size: 4096 }))
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};

export default command;
