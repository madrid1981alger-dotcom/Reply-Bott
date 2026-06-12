import {
  SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction,
  ChannelType
} from "discord.js";
import { db, guildsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { successEmbed, errorEmbed } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("setup")
    .setDescription("Configure bot settings for this server")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((s) =>
      s.setName("welcome")
        .setDescription("Set up welcome messages")
        .addChannelOption((o) => o.setName("channel").setDescription("Welcome channel").setRequired(true).addChannelTypes(ChannelType.GuildText))
        .addStringOption((o) => o.setName("message").setDescription("Welcome message ({user}, {server}, {count})"))
    )
    .addSubcommand((s) =>
      s.setName("logs")
        .setDescription("Set the mod log channel")
        .addChannelOption((o) => o.setName("channel").setDescription("Log channel").setRequired(true).addChannelTypes(ChannelType.GuildText))
    )
    .addSubcommand((s) =>
      s.setName("autorole")
        .setDescription("Set auto role for new members")
        .addRoleOption((o) => o.setName("role").setDescription("Role to assign").setRequired(true))
    )
    .addSubcommand((s) =>
      s.setName("antispam")
        .setDescription("Toggle anti-spam")
        .addBooleanOption((o) => o.setName("enabled").setDescription("Enable or disable").setRequired(true))
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;
    const sub = interaction.options.getSubcommand();

    const base = { id: interaction.guild.id, ownerId: interaction.guild.ownerId, name: interaction.guild.name };

    if (sub === "welcome") {
      const channel = interaction.options.getChannel("channel", true);
      const message = interaction.options.getString("message") ?? "Welcome {user} to {server}!";
      await db.insert(guildsTable).values({ ...base, welcomeChannelId: channel.id, welcomeMessage: message })
        .onConflictDoUpdate({ target: guildsTable.id, set: { welcomeChannelId: channel.id, welcomeMessage: message, updatedAt: new Date() } });
      await interaction.reply({ embeds: [successEmbed("Welcome Configured", `Welcome messages will be sent to ${channel.toString()}`)] });
    } else if (sub === "logs") {
      const channel = interaction.options.getChannel("channel", true);
      await db.insert(guildsTable).values({ ...base, modLogChannelId: channel.id })
        .onConflictDoUpdate({ target: guildsTable.id, set: { modLogChannelId: channel.id, updatedAt: new Date() } });
      await interaction.reply({ embeds: [successEmbed("Logs Configured", `Mod logs will be sent to ${channel.toString()}`)] });
    } else if (sub === "autorole") {
      const role = interaction.options.getRole("role", true);
      await db.insert(guildsTable).values({ ...base, autoRoleId: role.id })
        .onConflictDoUpdate({ target: guildsTable.id, set: { autoRoleId: role.id, updatedAt: new Date() } });
      await interaction.reply({ embeds: [successEmbed("Auto-Role Set", `New members will receive ${role.toString()}`)] });
    } else if (sub === "antispam") {
      const enabled = interaction.options.getBoolean("enabled", true);
      await db.insert(guildsTable).values({ ...base, antiSpam: enabled })
        .onConflictDoUpdate({ target: guildsTable.id, set: { antiSpam: enabled, updatedAt: new Date() } });
      await interaction.reply({ embeds: [successEmbed("Anti-Spam", `Anti-spam is now **${enabled ? "enabled" : "disabled"}**.`)] });
    }
  },
};

export default command;
