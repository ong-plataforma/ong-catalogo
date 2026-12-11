import { describe, expect, it } from "vitest";
import {
  DARK_BACKGROUND,
  DARK_SURFACE,
  DEFAULT_ONG_ACCENT,
  LIGHT_BACKGROUND,
  LIGHT_FOREGROUND,
  LIGHT_SURFACE,
  buildOngThemeStyle,
  contrastRatio,
  getAccessibleAccentText,
  getBestForeground,
  getOngInitials,
  normalizeHexColor,
  resolveOngTheme,
} from "@/lib/theme/contrast";

const TEST_PALETTE = [
  "#0F766E",
  "#2F7D5B",
  "#C2410C",
  "#B45309",
  "#18181B",
  "#FAFAFA",
  "#1D4ED8",
  "#F59E0B",
  "#FACC15",
  "#22C55E",
  "#38BDF8",
  "#E7E5E4",
] as const;

describe("theme contrast and ADR-0008 WCAG derivation helpers", () => {
  it("normalizes valid hex colors and falls back to default on invalid input", () => {
    expect(normalizeHexColor("#0f766e")).toBe("#0F766E");
    expect(normalizeHexColor("  #b45309 ")).toBe("#B45309");
    expect(normalizeHexColor("invalid")).toBe(DEFAULT_ONG_ACCENT);
    expect(normalizeHexColor("#FFF")).toBe(DEFAULT_ONG_ACCENT);
    expect(normalizeHexColor(null)).toBe(DEFAULT_ONG_ACCENT);
    expect(normalizeHexColor(undefined)).toBe(DEFAULT_ONG_ACCENT);
  });

  it("calculates WCAG contrast ratio accurately for known pairs", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 2);
    expect(contrastRatio("#FFFFFF", "#FFFFFF")).toBeCloseTo(1, 2);
    expect(contrastRatio("#0F766E", "#FFFFFF")).toBeGreaterThan(4.5);
    expect(contrastRatio("#B45309", "#FFFFFF")).toBeGreaterThan(4.5);
    expect(contrastRatio("#F59E0B", "#FFFFFF")).toBeLessThan(3);
  });

  it("chooses the foreground (#FFFFFF or #0A0A0A) with highest WCAG contrast across arbitrary ONG colors", () => {
    const palette = [
      { bg: "#0F766E", expected: "#FFFFFF" },
      { bg: "#2F7D5B", expected: "#FFFFFF" },
      { bg: "#C2410C", expected: "#FFFFFF" },
      { bg: "#18181B", expected: "#FFFFFF" },
      { bg: "#1D4ED8", expected: "#FFFFFF" },
      { bg: "#F59E0B", expected: LIGHT_FOREGROUND },
      { bg: "#FACC15", expected: LIGHT_FOREGROUND },
      { bg: "#A3E635", expected: LIGHT_FOREGROUND },
      { bg: "#FAFAFA", expected: LIGHT_FOREGROUND },
    ] as const;

    for (const entry of palette) {
      const fg = getBestForeground(entry.bg);
      expect(fg).toBe(entry.expected);
      expect(contrastRatio(entry.bg, fg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("falls back to pure black when neither #FFFFFF nor #0A0A0A reaches 4.5:1", () => {
    expect(getBestForeground("#787878")).toBe("#000000");
    expect(contrastRatio("#787878", getBestForeground("#787878"))).toBeGreaterThanOrEqual(4.5);
    const theme = resolveOngTheme("#787878");
    expect(contrastRatio(theme.accentHover, theme.accentForeground)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(theme.accentPressed, theme.accentForeground)).toBeGreaterThanOrEqual(4.5);
  });

  it("derives >= 4.5:1 accent-text and >= 3:1 border/focus tokens in both light and dark themes (ADR-0008)", () => {
    for (const color of TEST_PALETTE) {
      const resolved = resolveOngTheme(color);

      // Base color is never altered
      expect(resolved.accent).toBe(color);

      // Base, hover, and pressed all satisfy >= 4.5:1 against on-accent
      expect(contrastRatio(resolved.accent, resolved.accentForeground)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(resolved.accentHover, resolved.accentForeground)).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(
        contrastRatio(resolved.accentPressed, resolved.accentForeground),
      ).toBeGreaterThanOrEqual(4.5);

      // Hover and pressed are visually distinct from base even for near-black / near-white bases
      expect(resolved.accentHover).not.toBe(resolved.accent);
      expect(resolved.accentPressed).not.toBe(resolved.accentHover);

      // Light mode derived tokens
      expect(contrastRatio(resolved.light.accentText, LIGHT_SURFACE)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(resolved.light.accentText, LIGHT_BACKGROUND)).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(
        contrastRatio(resolved.light.accentText, resolved.light.accentSoft),
      ).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(resolved.light.accentBorder, LIGHT_SURFACE)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(resolved.light.focusRing, LIGHT_BACKGROUND)).toBeGreaterThanOrEqual(3);

      // Dark mode derived tokens
      expect(contrastRatio(resolved.dark.accentText, DARK_SURFACE)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(resolved.dark.accentText, DARK_BACKGROUND)).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(resolved.dark.accentText, resolved.dark.accentSoft),
      ).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(resolved.dark.accentBorder, DARK_SURFACE)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(resolved.dark.focusRing, DARK_BACKGROUND)).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps accessible accent text aligned with both light and dark modes", () => {
    expect(getAccessibleAccentText("#0F766E", "light")).toBe("#0F766E");
    expect(
      contrastRatio(getAccessibleAccentText("#0F766E", "dark"), DARK_SURFACE),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(getAccessibleAccentText("#FACC15", "light"), LIGHT_SURFACE),
    ).toBeGreaterThanOrEqual(4.5);
    expect(getAccessibleAccentText("#FACC15", "dark")).toBe("#FACC15");
  });

  it("builds light and dark CSS custom properties for SSR ONG theming", () => {
    const style = buildOngThemeStyle("#F59E0B") as Record<string, string>;
    expect(style["--ong-accent"]).toBe("#F59E0B");
    expect(style["--ong-accent-hover"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(style["--ong-accent-pressed"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(style["--ong-accent-foreground"]).toBe(LIGHT_FOREGROUND);
    expect(style["--ong-accent-soft-light"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(style["--ong-accent-soft-dark"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(style["--ong-accent-border-light"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(style["--ong-accent-border-dark"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(style["--ong-focus-ring-light"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(style["--ong-focus-ring-dark"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(style["--ong-accent-text-light"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(style["--ong-accent-text-dark"]).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("derives readable two-letter ONG initials skipping Portuguese stopwords", () => {
    expect(getOngInitials("Patas do Vale")).toBe("PV");
    expect(getOngInitials("Lar dos Bigodes")).toBe("LB");
    expect(getOngInitials("Abrigo")).toBe("AB");
    expect(getOngInitials("  ")).toBe("ON");
  });
});
