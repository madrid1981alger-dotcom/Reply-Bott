import { EmbedBuilder, ColorResolvable } from "discord.js";

export const Colors = {
  Primary: 0x5865f2 as ColorResolvable,
  Success: 0x57f287 as ColorResolvable,
  Warning: 0xfee75c as ColorResolvable,
  Error: 0xed4245 as ColorResolvable,
  Info: 0x00b0f4 as ColorResolvable,
  Gold: 0xf1c40f as ColorResolvable,
};

export function successEmbed(title: string, description?: string): EmbedBuilder {
  const e = new EmbedBuilder().setColor(Colors.Success).setTitle(`✅ ${title}`);
  if (description) e.setDescription(description);
  return e;
}

export function errorEmbed(title: string, description?: string): EmbedBuilder {
  const e = new EmbedBuilder().setColor(Colors.Error).setTitle(`❌ ${title}`);
  if (description) e.setDescription(description);
  return e;
}

export function infoEmbed(title: string, description?: string): EmbedBuilder {
  const e = new EmbedBuilder().setColor(Colors.Info).setTitle(`ℹ️ ${title}`);
  if (description) e.setDescription(description);
  return e;
}

export function primaryEmbed(title: string, description?: string): EmbedBuilder {
  const e = new EmbedBuilder()
    .setColor(Colors.Primary)
    .setTitle(title)
    .setTimestamp();
  if (description) e.setDescription(description);
  return e;
}

export function warnEmbed(title: string, description?: string): EmbedBuilder {
  const e = new EmbedBuilder().setColor(Colors.Warning).setTitle(`⚠️ ${title}`);
  if (description) e.setDescription(description);
  return e;
}
