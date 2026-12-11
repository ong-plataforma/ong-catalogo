import type { CSSProperties } from "react";

export const DEFAULT_ONG_ACCENT = "#0F766E";

export const LIGHT_BACKGROUND = "#FAFAFA";
export const LIGHT_SURFACE = "#FFFFFF";
export const LIGHT_FOREGROUND = "#0A0A0A";

export const DARK_BACKGROUND = "#0A0A0A";
export const DARK_SURFACE = "#111111";
export const DARK_FOREGROUND = "#FAFAFA";

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const PT_STOPWORDS = new Set(["de", "da", "do", "dos", "das", "e"]);

export type ThemeMode = "light" | "dark";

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

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (value: number) => Math.max(0, Math.min(255, Math.round(value)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

export function mixHexColors(baseHex: string, targetHex: string, weight: number): string {
  const base = hexToRgb(baseHex);
  const target = hexToRgb(targetHex);
  const t = Math.max(0, Math.min(1, weight));
  return rgbToHex(
    base.r * (1 - t) + target.r * t,
    base.g * (1 - t) + target.g * t,
    base.b * (1 - t) + target.b * t,
  );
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

export type OnAccent = "#FFFFFF" | "#0A0A0A" | "#000000";

/**
 * Picks #FFFFFF or #0A0A0A with the highest WCAG contrast against bgHex (ADR-0008).
 * Mid tones where both stay below 4.5:1 fall back to #000000, as the panel does:
 * the 4.58:1 floor only holds with pure black.
 */
export function getBestForeground(bgHex: string): OnAccent {
  const normalized = normalizeHexColor(bgHex);
  const whiteContrast = contrastRatio(normalized, "#FFFFFF");
  const darkContrast = contrastRatio(normalized, LIGHT_FOREGROUND);
  if (Math.max(whiteContrast, darkContrast) < 4.5) return "#000000";
  return whiteContrast >= darkContrast ? "#FFFFFF" : LIGHT_FOREGROUND;
}

function stepMixForContrast(
  baseHex: string,
  targetHex: string,
  predicate: (candidate: string) => boolean,
): string {
  for (let step = 0; step <= 50; step += 1) {
    const candidate = mixHexColors(baseHex, targetHex, step * 0.02);
    if (predicate(candidate)) {
      return candidate;
    }
  }
  return targetHex;
}

function deriveStateColor(
  baseHex: string,
  targetHex: string,
  foreground: OnAccent,
  initialWeight: number,
): string {
  for (let weight = initialWeight; weight > 0; weight = Math.round((weight - 0.02) * 100) / 100) {
    const candidate = mixHexColors(baseHex, targetHex, weight);
    if (contrastRatio(candidate, foreground) >= 4.5) {
      return candidate;
    }
  }
  return baseHex;
}

/**
 * Computes hover and pressed colors for an ONG accent per ADR-0008:
 * mixes toward the direction that increases contrast with on-accent (black for white text,
 * white for dark text), inverting direction when the base is already near black or white.
 */
export function deriveAccentStates(
  accentHex: string,
  foreground: OnAccent,
): { accentHover: string; accentPressed: string } {
  const normalized = normalizeHexColor(accentHex);
  const primaryTarget = foreground === "#FFFFFF" ? "#000000" : "#FFFFFF";
  const probe = mixHexColors(normalized, primaryTarget, 0.12);
  const lumDelta = Math.abs(relativeLuminance(probe) - relativeLuminance(normalized));
  const direction =
    lumDelta < 0.015 ? (primaryTarget === "#000000" ? "#FFFFFF" : "#000000") : primaryTarget;

  return {
    accentHover: deriveStateColor(normalized, direction, foreground, 0.12),
    accentPressed: deriveStateColor(normalized, direction, foreground, 0.22),
  };
}

export interface OngThemeModeTokens {
  accentSoft: string;
  accentBorder: string;
  focusRing: string;
  accentText: string;
}

export interface OngThemeTokens {
  accent: string;
  accentHover: string;
  accentPressed: string;
  accentForeground: OnAccent;
  light: OngThemeModeTokens;
  dark: OngThemeModeTokens;
}

/**
 * Derives mode-specific ONG tokens (soft surface, border, focus ring, accessible text)
 * per ADR-0008 so contrast reaches >= 3:1 for UI/borders and >= 4.5:1 for text in both themes.
 */
export function resolveOngModeTokens(accentHex: string, mode: ThemeMode): OngThemeModeTokens {
  const normalized = normalizeHexColor(accentHex);
  const surface = mode === "light" ? LIGHT_SURFACE : DARK_SURFACE;
  const page = mode === "light" ? LIGHT_BACKGROUND : DARK_BACKGROUND;
  const textTarget = mode === "light" ? "#000000" : "#FFFFFF";

  const accentSoft = mixHexColors(normalized, surface, mode === "light" ? 0.88 : 0.82);

  const accentBorder = stepMixForContrast(
    normalized,
    textTarget,
    (candidate) => contrastRatio(candidate, surface) >= 3,
  );

  const focusRing = stepMixForContrast(
    normalized,
    textTarget,
    (candidate) => contrastRatio(candidate, page) >= 3 && contrastRatio(candidate, surface) >= 3,
  );

  const accentText = stepMixForContrast(
    normalized,
    textTarget,
    (candidate) =>
      contrastRatio(candidate, surface) >= 4.5 &&
      contrastRatio(candidate, page) >= 4.5 &&
      contrastRatio(candidate, accentSoft) >= 4.5,
  );

  return {
    accentSoft,
    accentBorder,
    focusRing,
    accentText,
  };
}

/**
 * Returns an accessible text color derived from accentHex for the given theme mode
 * (>= 4.5:1 WCAG AA contrast against page, surface, and accent-soft).
 */
export function getAccessibleAccentText(accentHex: string, mode: ThemeMode = "light"): string {
  return resolveOngModeTokens(accentHex, mode).accentText;
}

export function resolveOngTheme(color: string | null | undefined): OngThemeTokens {
  const accent = normalizeHexColor(color);
  const accentForeground = getBestForeground(accent);
  const { accentHover, accentPressed } = deriveAccentStates(accent, accentForeground);
  return {
    accent,
    accentHover,
    accentPressed,
    accentForeground,
    light: resolveOngModeTokens(accent, "light"),
    dark: resolveOngModeTokens(accent, "dark"),
  };
}

export function buildOngThemeStyle(color: string | null | undefined): CSSProperties {
  const tokens = resolveOngTheme(color);
  return {
    "--ong-accent": tokens.accent,
    "--ong-accent-hover": tokens.accentHover,
    "--ong-accent-pressed": tokens.accentPressed,
    "--ong-accent-foreground": tokens.accentForeground,
    "--ong-accent-soft-light": tokens.light.accentSoft,
    "--ong-accent-soft-dark": tokens.dark.accentSoft,
    "--ong-accent-border-light": tokens.light.accentBorder,
    "--ong-accent-border-dark": tokens.dark.accentBorder,
    "--ong-focus-ring-light": tokens.light.focusRing,
    "--ong-focus-ring-dark": tokens.dark.focusRing,
    "--ong-accent-text-light": tokens.light.accentText,
    "--ong-accent-text-dark": tokens.dark.accentText,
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
