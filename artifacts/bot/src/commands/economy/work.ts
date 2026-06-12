import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { economyManager } from "../../managers/economy.js";
import { Colors, errorEmbed } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const jobs = [
  "You worked as a programmer and earned",
  "You delivered packages and earned",
  "You taught a class and earned",
  "You fixed computers and earned",
  "You wrote articles and earned",
  "You cooked meals and earned",
];

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("work")
    .setDescription("Work to earn some coins"),
  cooldown: 5,

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;
    const result = await economyManager.work(interaction.guild.id, interaction.user.id);

    if (!result.success) {
      const ts = Math.floor(result.nextWork!.getTime() / 1000);
      await interaction.reply({
        embeds: [errorEmbed("On Cooldown", `You can work again <t:${ts}:R>.`)],
        ephemeral: true,
      });
      return;
    }

    const job = jobs[Math.floor(Math.random() * jobs.length)]!;
    const embed = new EmbedBuilder()
      .setColor(Colors.Success)
      .setTitle("💼 Work")
      .setDescription(`${job} **${result.amount.toLocaleString()} coins**!`)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;
