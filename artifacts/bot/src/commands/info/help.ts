import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, Collection } from "discord.js";
import { Colors } from "../../utils/embed.js";
import type { Command } from "../../handlers/command.js";

const command: Command = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show all available commands"),

  async execute(interaction: ChatInputCommandInteraction) {
    const client = interaction.client as typeof interaction.client & { commands: Collection<string, Command> };
    const categories = new Map<string, string[]>();

    for (const [, cmd] of client.commands) {
      const category = "General";
      if (!categories.has(category)) categories.set(category, []);
      categories.get(category)!.push(`\`/${cmd.data.name}\` — ${cmd.data.description}`);
    }

    const embed = new EmbedBuilder()
      .setColor(Colors.Primary)
      .setTitle("📚 Command Help")
      .setDescription("Here is a list of all available commands:")
      .setTimestamp();

    const allCmds = [...client.commands.values()];
    const groups = [
      { name: "🛡️ Moderation", cmds: ["ban", "kick", "warn", "mute", "purge"] },
      { name: "💰 Economy", cmds: ["balance", "daily", "work", "pay"] },
      { name: "⭐ Leveling", cmds: ["rank", "leaderboard"] },
      { name: "🎫 Tickets", cmds: ["ticket"] },
      { name: "🎮 Games", cmds: ["gamble", "coinflip", "8ball", "roll"] },
      { name: "🔧 Utility", cmds: ["avatar", "serverinfo", "ping", "userinfo"] },
      { name: "⚙️ Admin", cmds: ["setup", "prefix"] },
    ];

    for (const group of groups) {
      const matching = allCmds.filter((c) => group.cmds.includes(c.data.name));
      if (matching.length) {
        embed.addFields({
          name: group.name,
          value: matching.map((c) => `\`/${c.data.name}\``).join(", "),
        });
      }
    }

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};

export default command;
