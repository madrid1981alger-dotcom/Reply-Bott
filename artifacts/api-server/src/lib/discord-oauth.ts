import { logger } from "./logger";

const DISCORD_API = "https://discord.com/api/v10";

export interface DiscordUser {
  id: string;
  username: string;
  discriminator: string;
  avatar: string | null;
  email?: string;
}

export interface DiscordGuild {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
}

export interface OAuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

export async function exchangeCode(code: string, redirectUri: string): Promise<OAuthTokens> {
  const clientId = process.env["DISCORD_CLIENT_ID"]!;
  const clientSecret = process.env["DISCORD_CLIENT_SECRET"]!;

  const res = await fetch(`${DISCORD_API}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    logger.error({ err }, "Failed to exchange Discord OAuth code");
    throw new Error("Failed to exchange code");
  }

  return res.json() as Promise<OAuthTokens>;
}

export async function getDiscordUser(accessToken: string): Promise<DiscordUser> {
  const res = await fetch(`${DISCORD_API}/users/@me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) throw new Error("Failed to fetch Discord user");
  return res.json() as Promise<DiscordUser>;
}

export async function getUserGuilds(accessToken: string): Promise<DiscordGuild[]> {
  const res = await fetch(`${DISCORD_API}/users/@me/guilds`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) throw new Error("Failed to fetch user guilds");
  return res.json() as Promise<DiscordGuild[]>;
}

export function getBotGuilds(): Promise<DiscordGuild[]> {
  const botToken = process.env["DISCORD_BOT_TOKEN"]!;
  return fetch(`${DISCORD_API}/users/@me/guilds`, {
    headers: { Authorization: `Bot ${botToken}` },
  }).then((r) => r.json() as Promise<DiscordGuild[]>);
}
