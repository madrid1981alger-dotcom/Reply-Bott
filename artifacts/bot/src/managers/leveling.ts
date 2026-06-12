import { db, guildMembersTable, levelRolesTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import type { Guild, GuildMember } from "discord.js";

export class LevelingManager {
  private xpCooldowns = new Map<string, number>();

  xpForLevel(level: number): number {
    return Math.floor(100 * Math.pow(1.5, level));
  }

  levelFromXp(xp: number): number {
    let level = 0;
    while (xp >= this.xpForLevel(level)) {
      xp -= this.xpForLevel(level);
      level++;
    }
    return level;
  }

  async addXp(guildId: string, userId: string, amount = 15): Promise<{ leveledUp: boolean; newLevel: number }> {
    const key = `${guildId}_${userId}`;
    const now = Date.now();
    const cooldown = 60_000;

    if (this.xpCooldowns.has(key) && now - this.xpCooldowns.get(key)! < cooldown) {
      return { leveledUp: false, newLevel: 0 };
    }
    this.xpCooldowns.set(key, now);

    let [member] = await db
      .select()
      .from(guildMembersTable)
      .where(and(eq(guildMembersTable.guildId, guildId), eq(guildMembersTable.userId, userId)))
      .limit(1);

    if (!member) {
      const id = `${guildId}_${userId}`;
      await db.insert(guildMembersTable).values({ id, guildId, userId }).onConflictDoNothing();
      [member] = await db
        .select()
        .from(guildMembersTable)
        .where(and(eq(guildMembersTable.guildId, guildId), eq(guildMembersTable.userId, userId)))
        .limit(1);
    }

    if (!member) return { leveledUp: false, newLevel: 0 };

    const xpGain = amount + Math.floor(Math.random() * 10);
    const newXp = member.xp + xpGain;
    const newLevel = this.levelFromXp(newXp);
    const leveledUp = newLevel > member.level;

    await db
      .update(guildMembersTable)
      .set({ xp: newXp, level: newLevel, messageCount: member.messageCount + 1, lastXp: new Date(), updatedAt: new Date() })
      .where(and(eq(guildMembersTable.guildId, guildId), eq(guildMembersTable.userId, userId)));

    return { leveledUp, newLevel };
  }

  async getLeaderboard(guildId: string, limit = 10) {
    return db
      .select()
      .from(guildMembersTable)
      .where(eq(guildMembersTable.guildId, guildId))
      .orderBy(desc(guildMembersTable.xp))
      .limit(limit);
  }

  async getRank(guildId: string, userId: string): Promise<number> {
    const all = await this.getLeaderboard(guildId, 1000);
    return all.findIndex((m) => m.userId === userId) + 1;
  }

  async applyLevelRoles(guild: Guild, member: GuildMember, level: number) {
    const levelRoles = await db
      .select()
      .from(levelRolesTable)
      .where(and(eq(levelRolesTable.guildId, guild.id)));

    for (const lr of levelRoles) {
      const role = guild.roles.cache.get(lr.roleId);
      if (!role) continue;
      if (level >= lr.level) {
        await member.roles.add(role).catch(() => null);
      }
    }
  }
}

export const levelingManager = new LevelingManager();
