import type { Interaction, Collection } from "discord.js";
import type { Command } from "../handlers/command.js";
import { logger } from "../utils/logger.js";
import { errorEmbed } from "../utils/embed.js";
import type { BotEvent } from "../handlers/event.js";
import { ticketManager } from "../managers/ticket.js";

const cooldowns = new Map<string, Map<string, number>>();

const event: BotEvent = {
  name: "interactionCreate",
  async execute(interaction: unknown) {
    const i = interaction as Interaction;

    if (i.isButton()) {
      const customId = i.customId;

      if (customId === "ticket_close") {
        await i.deferReply({ ephemeral: true });
        const closed = await ticketManager.closeTicket(i.channelId, i.user.id);
        if (closed) {
          await i.editReply({ content: "✅ Ticket marked as closed." });
          await i.channel?.delete().catch(() => null);
        } else {
          await i.editReply({ content: "❌ Could not find this ticket." });
        }
        return;
      }

      if (customId === "ticket_claim") {
        await i.deferReply({ ephemeral: true });
        const claimed = await ticketManager.claimTicket(i.channelId, i.user.id);
        if (claimed) {
          await i.editReply({ content: `✅ You have claimed this ticket.` });
          await i.channel?.send({ content: `🙋 <@${i.user.id}> has claimed this ticket.` });
        } else {
          await i.editReply({ content: "❌ Could not claim this ticket." });
        }
        return;
      }
      return;
    }

    if (!i.isChatInputCommand()) return;

    const client = i.client as typeof i.client & { commands: Collection<string, Command> };
    const command = client.commands.get(i.commandName);

    if (!command) {
      await i.reply({ embeds: [errorEmbed("Unknown Command")], ephemeral: true });
      return;
    }

    const now = Date.now();
    const key = `${i.user.id}_${i.commandName}`;
    const cooldownMs = (command.cooldown ?? 3) * 1000;

    if (!cooldowns.has(i.commandName)) cooldowns.set(i.commandName, new Map());
    const timestamps = cooldowns.get(i.commandName)!;

    if (timestamps.has(i.user.id)) {
      const expiry = timestamps.get(i.user.id)! + cooldownMs;
      if (now < expiry) {
        const remaining = ((expiry - now) / 1000).toFixed(1);
        await i.reply({ embeds: [errorEmbed("Cooldown", `Please wait **${remaining}s** before using this command again.`)], ephemeral: true });
        return;
      }
    }

    timestamps.set(i.user.id, now);
    setTimeout(() => timestamps.delete(i.user.id), cooldownMs);

    try {
      await command.execute(i);
    } catch (err) {
      logger.error({ err, command: i.commandName }, "Command error");
      const errMsg = { embeds: [errorEmbed("Error", "An error occurred while executing this command.")], ephemeral: true };
      if (i.replied || i.deferred) {
        await i.followUp(errMsg);
      } else {
        await i.reply(errMsg);
      }
    }
  },
};

export default event;
