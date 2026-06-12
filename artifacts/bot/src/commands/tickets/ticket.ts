import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";
import { ticketManager } from "../../managers/ticket.js";
import { successEmbed, errorEmbed } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Create a support ticket")
    .addStringOption((o) => o.setName("subject").setDescription("Ticket subject")),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;
    const subject = interaction.options.getString("subject") ?? "Support";

    await interaction.deferReply({ ephemeral: true });
    const channel = await ticketManager.createTicket(interaction.guild, interaction.user.id, subject);

    if (!channel) {
      await interaction.editReply({ embeds: [errorEmbed("Failed", "Could not create ticket channel.")] });
      return;
    }

    await interaction.editReply({
      embeds: [successEmbed("Ticket Created", `Your ticket has been created: ${channel.toString()}`)],
    });
  },
};

export default command;
