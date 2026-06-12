import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db } from "@workspace/db";
import { sessionsTable, usersTable } from "@workspace/db";
import { exchangeCode, getDiscordUser } from "../lib/discord-oauth.js";
import { requireAuth } from "../middlewares/auth.js";
import { eq } from "drizzle-orm";

const router = Router();

const REDIRECT_URI = () => {
  const domain = process.env["REPLIT_DEV_DOMAIN"] || process.env["REPLIT_DOMAINS"]?.split(",")[0];
  return `https://${domain}/api/auth/callback`;
};

router.get("/auth/login", (_req, res) => {
  const clientId = process.env["DISCORD_CLIENT_ID"]!;
  const redirectUri = encodeURIComponent(REDIRECT_URI());
  const scope = encodeURIComponent("identify guilds email");
  const url = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`;
  res.redirect(url);
});

router.get("/auth/callback", async (req, res) => {
  const { code } = req.query as { code?: string };
  if (!code) {
    res.status(400).json({ error: "Missing code" });
    return;
  }

  try {
    const tokens = await exchangeCode(code, REDIRECT_URI());
    const discordUser = await getDiscordUser(tokens.access_token);

    await db
      .insert(usersTable)
      .values({
        id: discordUser.id,
        username: discordUser.username,
        discriminator: discordUser.discriminator || "0",
        avatar: discordUser.avatar,
      })
      .onConflictDoUpdate({
        target: usersTable.id,
        set: {
          username: discordUser.username,
          avatar: discordUser.avatar,
          updatedAt: new Date(),
        },
      });

    const sessionId = randomUUID();
    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);

    await db.insert(sessionsTable).values({
      id: sessionId,
      userId: discordUser.id,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token ?? null,
      expiresAt,
    });

    const domain = process.env["REPLIT_DEV_DOMAIN"] || process.env["REPLIT_DOMAINS"]?.split(",")[0];
    res.redirect(`https://${domain}/dashboard?session=${sessionId}`);
  } catch (err) {
    res.status(500).json({ error: "OAuth failed" });
  }
});

router.get("/auth/me", requireAuth, async (req, res) => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!))
    .limit(1);

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

router.post("/auth/logout", requireAuth, async (req, res) => {
  const sessionId = req.headers["authorization"]?.replace("Bearer ", "") || (req.cookies as Record<string, string>)?.["session_id"];
  if (sessionId) {
    await db.delete(sessionsTable).where(eq(sessionsTable.id, sessionId));
  }
  res.json({ success: true });
});

export default router;
