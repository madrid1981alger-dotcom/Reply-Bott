import {
  Guild, TextChannel, CategoryChannel, PermissionFlagsBits,
  ChannelType, ButtonBuilder, ButtonStyle, ActionRowBuilder,
  EmbedBuilder
} from "discord.js";
import { db, ticketsTable, guildsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { Colors } from "../utils/embed.js";

export class TicketManager {
  async createTicket(guild: Guild, userId: string, subject = "Support"): Promise<TextChannel | null> {
    const [guildConfig] = await db.select().from(guildsTable).where(eq(guildsTable.id, guild.id)).limit(1);

    const category = guildConfig?.ticketCategoryId
      ? (guild.channels.cache.get(guildConfig.ticketCategoryId) as CategoryChannel)
      : undefined;

    const ticketChannel = await guild.channels.create({
      name: `ticket-${userId.slice(-4)}`,
      type: ChannelType.GuildText,
      parent: category?.id,
      permissionOverwrites: [
        { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: userId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
      ],
    }).catch(() => null);

    if (!ticketChannel) return null;

    await db.insert(ticketsTable).values({
      guildId: guild.id,
      channelId: ticketChannel.id,
      userId,
      subject,
      status: "open",
    });

    const closeBtn = new ButtonBuilder()
      .setCustomId("ticket_close")
      .setLabel("Close Ticket")
      .setStyle(ButtonStyle.Danger)
      .setEmoji("🔒");

    const claimBtn = new ButtonBuilder()
      .setCustomId("ticket_claim")
      .setLabel("Claim Ticket")
      .setStyle(ButtonStyle.Primary)
      .setEmoji("🙋");

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(closeBtn, claimBtn);

    const embed = new EmbedBuilder()
      .setColor(Colors.Primary)
      .setTitle(`🎫 Ticket — ${subject}`)
      .setDescription("Support team will be with you shortly.\nDescribe your issue below.")
      .addFields(
        { name: "User", value: `<@${userId}>`, inline: true },
        { name: "Status", value: "🟢 Open", inline: true }
      )
      .setTimestamp();

    await ticketChannel.send({ embeds: [embed], components: [row] });

    return ticketChannel;
  }

  async closeTicket(channelId: string, closedBy: string): Promise<boolean> {
    const [ticket] = await db
      .select()
      .from(ticketsTable)
      .where(and(eq(ticketsTable.channelId, channelId), eq(ticketsTable.status, "open")))
      .limit(1);

    if (!ticket) return false;

    await db
      .update(ticketsTable)
      .set({ status: "closed", closedBy, closedAt: new Date(), updatedAt: new Date() })
      .where(eq(ticketsTable.channelId, channelId));

    return true;
  }

  async claimTicket(channelId: string, claimedBy: string): Promise<boolean> {
    const [ticket] = await db
      .select()
      .from(ticketsTable)
      .where(and(eq(ticketsTable.channelId, channelId), eq(ticketsTable.status, "open")))
      .limit(1);

    if (!ticket) return false;

    await db
      .update(ticketsTable)
      .set({ claimedBy, updatedAt: new Date() })
      .where(eq(ticketsTable.channelId, channelId));

    return true;
  }
}

export const ticketManager = new TicketManager();
