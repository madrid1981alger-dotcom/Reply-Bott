import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { Colors } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Get information about a user")
    .addUserOption((o) => o.setName("user").setDescription("Target user")),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getUser("user") ?? interaction.user;
    const member = interaction.guild?.members.cache.get(target.id);

    const embed = new EmbedBuilder()
      .setColor(Colors.Primary)
      .setTitle(`${target.username}'s Info`)
      .setThumbnail(target.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: "Username", value: target.tag, inline: true },
        { name: "User ID", value: target.id, inline: true },
        { name: "Account Created", value: `<t:${Math.floor(target.createdTimestamp / 1000)}:D>`, inline: true },
      );

    if (member) {
      embed.addFields(
        { name: "Joined Server", value: member.joinedAt ? `<t:${Math.floor(member.joinedAt.getTime() / 1000)}:D>` : "Unknown", inline: true },
        { name: "Nickname", value: member.nickname ?? "None", inline: true },
        { name: "Roles", value: member.roles.cache.filter((r) => r.id !== interaction.guild!.id).map((r) => r.toString()).join(", ") || "None" },
      );
    }

    embed.setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};

export default command;
