import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { economyManager } from "../../managers/economy.js";
import { Colors } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("balance")
    .setDescription("Check your or another user's balance")
    .addUserOption((o) => o.setName("user").setDescription("User to check")),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;
    const target = interaction.options.getUser("user") ?? interaction.user;
    const member = await economyManager.getMember(interaction.guild.id, target.id);

    const embed = new EmbedBuilder()
      .setColor(Colors.Gold)
      .setTitle(`💰 Balance — ${target.username}`)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: "Wallet", value: `🪙 **${member.balance.toLocaleString()}** coins`, inline: true },
        { name: "Bank", value: `🏦 **${member.bank.toLocaleString()}** coins`, inline: true },
        { name: "Total", value: `💎 **${(member.balance + member.bank).toLocaleString()}** coins`, inline: false },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};

export default command;
