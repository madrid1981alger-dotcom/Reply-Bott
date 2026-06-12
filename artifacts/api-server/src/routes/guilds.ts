import { Router } from "express";
import { db } from "@workspace/db";
import { guildsTable, guildMembersTable, warningsTable, ticketsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth.js";
import { getUserGuilds, getBotGuilds } from "../lib/discord-oauth.js";
import { eq, and, desc, count } from "drizzle-orm";

const router = Router();

router.get("/guilds", requireAuth, async (req, res) => {
  try {
    const [userGuilds, botGuilds] = await Promise.all([
      getUserGuilds(req.accessToken!),
      getBotGuilds(),
    ]);

    const botGuildIds = new Set(botGuilds.map((g) => g.id));
    const manageable = userGuilds.filter((g) => {
      const perms = BigInt(g.permissions);
      return (perms & BigInt(0x20)) !== BigInt(0);
    });

    const result = manageable.map((g) => ({
      ...g,
      botAdded: botGuildIds.has(g.id),
      iconUrl: g.icon ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png` : null,
    }));

    res.json(result);
  } catch {
    res.status(500).json({ error: "Failed to fetch guilds" });
  }
});

router.get("/guilds/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const [guild] = await db.select().from(guildsTable).where(eq(guildsTable.id, id)).limit(1);
  if (!guild) {
    res.status(404).json({ error: "Guild not configured" });
    return;
  }
  res.json(guild);
});

router.put("/guilds/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const updates = req.body as Partial<typeof guildsTable.$inferInsert>;

  const [existing] = await db.select().from(guildsTable).where(eq(guildsTable.id, id)).limit(1);

  if (!existing) {
    await db.insert(guildsTable).values({ id, ownerId: req.userId!, name: "Unknown", ...updates });
  } else {
    await db.update(guildsTable).set({ ...updates, updatedAt: new Date() }).where(eq(guildsTable.id, id));
  }

  const [updated] = await db.select().from(guildsTable).where(eq(guildsTable.id, id)).limit(1);
  res.json(updated);
});

router.get("/guilds/:id/stats", requireAuth, async (req, res) => {
  const { id } = req.params;

  const [membersResult, warningsResult, openTickets, closedTickets] = await Promise.all([
    db.select({ count: count() }).from(guildMembersTable).where(eq(guildMembersTable.guildId, id)),
    db.select({ count: count() }).from(warningsTable).where(and(eq(warningsTable.guildId, id), eq(warningsTable.active, true))),
    db.select({ count: count() }).from(ticketsTable).where(and(eq(ticketsTable.guildId, id), eq(ticketsTable.status, "open"))),
    db.select({ count: count() }).from(ticketsTable).where(and(eq(ticketsTable.guildId, id), eq(ticketsTable.status, "closed"))),
  ]);

  res.json({
    members: membersResult[0]?.count ?? 0,
    warnings: warningsResult[0]?.count ?? 0,
    openTickets: openTickets[0]?.count ?? 0,
    closedTickets: closedTickets[0]?.count ?? 0,
  });
});

router.get("/guilds/:id/leaderboard", requireAuth, async (req, res) => {
  const { id } = req.params;
  const members = await db
    .select()
    .from(guildMembersTable)
    .where(eq(guildMembersTable.guildId, id))
    .orderBy(desc(guildMembersTable.xp))
    .limit(20);
  res.json(members);
});

router.get("/guilds/:id/warnings", requireAuth, async (req, res) => {
  const { id } = req.params;
  const warnings = await db
    .select()
    .from(warningsTable)
    .where(and(eq(warningsTable.guildId, id), eq(warningsTable.active, true)))
    .orderBy(desc(warningsTable.createdAt))
    .limit(50);
  res.json(warnings);
});

router.get("/guilds/:id/tickets", requireAuth, async (req, res) => {
  const { id } = req.params;
  const tickets = await db
    .select()
    .from(ticketsTable)
    .where(eq(ticketsTable.guildId, id))
    .orderBy(desc(ticketsTable.createdAt))
    .limit(50);
  res.json(tickets);
});

export default router;
