import type { CSSProperties } from "react";

export const DEFAULT_ONG_ACCENT = "#0F766E";
export const SURFACE_WHITE = "#FFFFFF";
export const BACKGROUND_NEUTRAL = "#FAFAF9";
export const FOREGROUND_NEUTRAL = "#1C1917";

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const PT_STOPWORDS = new Set(["de", "da", "do", "dos", "das", "e"]);

export function normalizeHexColor(color: string | null | undefined): string {
  if (!color) return DEFAULT_ONG_ACCENT;
  const trimmed = color.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed.toUpperCase() : DEFAULT_ONG_ACCENT;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = normalizeHexColor(hex);
  const value = Number.parseInt(normalized.slice(1), 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function linearizeChannel(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/**
 * Relative luminance per WCAG 2.1 / 2.2 definition.
 */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
}

/**
 * WCAG contrast ratio between two hex colors (range 1..21).
 */
export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Picks #FFFFFF or #000000 with the highest WCAG contrast against bgHex.
 */
export function getBestForeground(bgHex: string): "#FFFFFF" | "#000000" {
  const normalized = normalizeHexColor(bgHex);
  const whiteContrast = contrastRatio(normalized, "#FFFFFF");
  const blackContrast = contrastRatio(normalized, "#000000");
  return whiteContrast >= blackContrast ? "#FFFFFF" : "#000000";
}

/**
 * Returns accentHex for text/links on light surfaces only when it achieves
 * >= 4.5:1 WCAG AA contrast against both #FFFFFF and #FAFAF9; otherwise falls back to #1C1917.
 */
export function getAccessibleAccentText(accentHex: string): string {
  const normalized = normalizeHexColor(accentHex);
  const onWhite = contrastRatio(normalized, SURFACE_WHITE);
  const onBackground = contrastRatio(normalized, BACKGROUND_NEUTRAL);
  return onWhite >= 4.5 && onBackground >= 4.5 ? normalized : FOREGROUND_NEUTRAL;
}

export interface OngThemeTokens {
  accent: string;
  accentHover: string;
  accentForeground: "#FFFFFF" | "#000000";
  accentText: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (value: number) => Math.max(0, Math.min(255, Math.round(value)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

/**
 * Computes a hover background color that moves away from the foreground color
 * (darker for white text, lighter for black text) so WCAG contrast on hover
 * is always equal to or higher than the resting state.
 */
export function getAccessibleHoverAccent(
  accentHex: string,
  foreground: "#FFFFFF" | "#000000",
): string {
  const { r, g, b } = hexToRgb(accentHex);
  const amount = 0.12;
  if (foreground === "#FFFFFF") {
    return rgbToHex(r * (1 - amount), g * (1 - amount), b * (1 - amount));
  }
  return rgbToHex(r + (255 - r) * amount, g + (255 - g) * amount, b + (255 - b) * amount);
}

export function resolveOngTheme(cor: string | null | undefined): OngThemeTokens {
  const accent = normalizeHexColor(cor);
  const accentForeground = getBestForeground(accent);
  return {
    accent,
    accentHover: getAccessibleHoverAccent(accent, accentForeground),
    accentForeground,
    accentText: getAccessibleAccentText(accent),
  };
}

export function buildOngThemeStyle(cor: string | null | undefined): CSSProperties {
  const tokens = resolveOngTheme(cor);
  return {
    "--ong-accent": tokens.accent,
    "--ong-accent-hover": tokens.accentHover,
    "--ong-accent-foreground": tokens.accentForeground,
    "--ong-accent-text": tokens.accentText,
  } as CSSProperties;
}

export function getOngInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);

  if (words.length === 0) return "ON";

  const meaningful = words.filter((word) => !PT_STOPWORDS.has(word.toLowerCase()));
  const source = meaningful.length >= 2 ? meaningful : words;

  if (source.length >= 2) {
    const first = source[0]?.[0] ?? "";
    const second = source[1]?.[0] ?? "";
    return `${first}${second}`.toUpperCase();
  }

  return (source[0] ?? "ON").slice(0, 2).toUpperCase();
}
