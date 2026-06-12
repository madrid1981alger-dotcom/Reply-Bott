import { db, guildMembersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { logger } from "../utils/logger.js";

export class EconomyManager {
  async getMember(guildId: string, userId: string) {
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

    return member!;
  }

  async addBalance(guildId: string, userId: string, amount: number) {
    const member = await this.getMember(guildId, userId);
    await db
      .update(guildMembersTable)
      .set({ balance: member.balance + amount, updatedAt: new Date() })
      .where(and(eq(guildMembersTable.guildId, guildId), eq(guildMembersTable.userId, userId)));
  }

  async removeBalance(guildId: string, userId: string, amount: number): Promise<boolean> {
    const member = await this.getMember(guildId, userId);
    if (member.balance < amount) return false;
    await db
      .update(guildMembersTable)
      .set({ balance: member.balance - amount, updatedAt: new Date() })
      .where(and(eq(guildMembersTable.guildId, guildId), eq(guildMembersTable.userId, userId)));
    return true;
  }

  async deposit(guildId: string, userId: string, amount: number): Promise<boolean> {
    const member = await this.getMember(guildId, userId);
    if (member.balance < amount) return false;
    await db
      .update(guildMembersTable)
      .set({ balance: member.balance - amount, bank: member.bank + amount, updatedAt: new Date() })
      .where(and(eq(guildMembersTable.guildId, guildId), eq(guildMembersTable.userId, userId)));
    return true;
  }

  async withdraw(guildId: string, userId: string, amount: number): Promise<boolean> {
    const member = await this.getMember(guildId, userId);
    if (member.bank < amount) return false;
    await db
      .update(guildMembersTable)
      .set({ balance: member.balance + amount, bank: member.bank - amount, updatedAt: new Date() })
      .where(and(eq(guildMembersTable.guildId, guildId), eq(guildMembersTable.userId, userId)));
    return true;
  }

  async claimDaily(guildId: string, userId: string): Promise<{ success: boolean; amount: number; nextClaim?: Date }> {
    const member = await this.getMember(guildId, userId);
    const now = new Date();
    const cooldown = 24 * 60 * 60 * 1000;

    if (member.lastDaily && now.getTime() - member.lastDaily.getTime() < cooldown) {
      const nextClaim = new Date(member.lastDaily.getTime() + cooldown);
      return { success: false, amount: 0, nextClaim };
    }

    const amount = Math.floor(Math.random() * 500) + 200;
    await db
      .update(guildMembersTable)
      .set({ balance: member.balance + amount, lastDaily: now, updatedAt: new Date() })
      .where(and(eq(guildMembersTable.guildId, guildId), eq(guildMembersTable.userId, userId)));

    return { success: true, amount };
  }

  async work(guildId: string, userId: string): Promise<{ success: boolean; amount: number; nextWork?: Date }> {
    const member = await this.getMember(guildId, userId);
    const now = new Date();
    const cooldown = 60 * 60 * 1000;

    if (member.lastWork && now.getTime() - member.lastWork.getTime() < cooldown) {
      const nextWork = new Date(member.lastWork.getTime() + cooldown);
      return { success: false, amount: 0, nextWork };
    }

    const amount = Math.floor(Math.random() * 150) + 50;
    await db
      .update(guildMembersTable)
      .set({ balance: member.balance + amount, lastWork: now, updatedAt: new Date() })
      .where(and(eq(guildMembersTable.guildId, guildId), eq(guildMembersTable.userId, userId)));

    return { success: true, amount };
  }

  async transfer(guildId: string, fromId: string, toId: string, amount: number): Promise<boolean> {
    const removed = await this.removeBalance(guildId, fromId, amount);
    if (!removed) return false;
    await this.addBalance(guildId, toId, amount);
    return true;
  }
}

export const economyManager = new EconomyManager();
