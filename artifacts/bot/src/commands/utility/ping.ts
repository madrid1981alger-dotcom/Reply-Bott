import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { Colors } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check the bot's latency"),

  async execute(interaction: ChatInputCommandInteraction) {
    const sent = await interaction.reply({ content: "Pinging...", fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    const wsLatency = interaction.client.ws.ping;

    const embed = new EmbedBuilder()
      .setColor(Colors.Info)
      .setTitle("🏓 Pong!")
      .addFields(
        { name: "Roundtrip", value: `${latency}ms`, inline: true },
        { name: "WebSocket", value: `${wsLatency}ms`, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ content: "", embeds: [embed] });
  },
};

export default command;
