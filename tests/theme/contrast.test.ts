import { describe, expect, it } from "vitest";
import {
  BACKGROUND_NEUTRAL,
  DEFAULT_ONG_ACCENT,
  FOREGROUND_NEUTRAL,
  SURFACE_WHITE,
  buildOngThemeStyle,
  contrastRatio,
  getAccessibleAccentText,
  getBestForeground,
  getOngInitials,
  normalizeHexColor,
  resolveOngTheme,
} from "@/lib/theme/contrast";

describe("theme contrast and WCAG helpers", () => {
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

  it("chooses the foreground (#FFFFFF or #000000) with highest WCAG contrast across arbitrary ONG colors", () => {
    const palette = [
      { bg: "#0F766E", expected: "#FFFFFF" },
      { bg: "#B45309", expected: "#FFFFFF" },
      { bg: "#1C1917", expected: "#FFFFFF" },
      { bg: "#1D4ED8", expected: "#FFFFFF" },
      { bg: "#F59E0B", expected: "#000000" },
      { bg: "#FDE047", expected: "#000000" },
      { bg: "#A3E635", expected: "#000000" },
      { bg: "#E7E5E4", expected: "#000000" },
    ] as const;

    for (const entry of palette) {
      const fg = getBestForeground(entry.bg);
      expect(fg).toBe(entry.expected);
      expect(contrastRatio(entry.bg, fg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps ONG color as accent text only when it reaches >= 4.5:1 on both white and #FAFAF9", () => {
    expect(getAccessibleAccentText("#0F766E")).toBe("#0F766E");
    expect(getAccessibleAccentText("#B45309")).toBe("#B45309");
    expect(getAccessibleAccentText("#F59E0B")).toBe(FOREGROUND_NEUTRAL);
    expect(getAccessibleAccentText("#38BDF8")).toBe(FOREGROUND_NEUTRAL);

    for (const color of ["#0F766E", "#B45309", "#F59E0B", "#22C55E", "#FDE047"]) {
      const text = getAccessibleAccentText(color);
      expect(contrastRatio(text, SURFACE_WHITE)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(text, BACKGROUND_NEUTRAL)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("builds CSS custom properties for ONG theme and keeps hover contrast >= resting contrast", () => {
    const darkTheme = resolveOngTheme("#0F766E");
    expect(darkTheme.accent).toBe("#0F766E");
    expect(darkTheme.accentForeground).toBe("#FFFFFF");
    expect(darkTheme.accentText).toBe("#0F766E");
    expect(contrastRatio(darkTheme.accentHover, darkTheme.accentForeground)).toBeGreaterThanOrEqual(
      contrastRatio(darkTheme.accent, darkTheme.accentForeground),
    );

    for (const color of ["#0F766E", "#B45309", "#F59E0B", "#1C1917", "#FDE047", "#E7E5E4"]) {
      const resolved = resolveOngTheme(color);
      expect(contrastRatio(resolved.accentHover, resolved.accentForeground)).toBeGreaterThanOrEqual(
        contrastRatio(resolved.accent, resolved.accentForeground),
      );
      expect(contrastRatio(resolved.accentHover, resolved.accentForeground)).toBeGreaterThanOrEqual(
        4.5,
      );
    }

    const lightStyle = buildOngThemeStyle("#F59E0B") as Record<string, string>;
    expect(lightStyle["--ong-accent"]).toBe("#F59E0B");
    expect(lightStyle["--ong-accent-hover"]).toMatch(/^#[0-9A-F]{6}$/);
    expect(lightStyle["--ong-accent-foreground"]).toBe("#000000");
    expect(lightStyle["--ong-accent-text"]).toBe("#1C1917");
  });

  it("derives readable two-letter ONG initials skipping Portuguese stopwords", () => {
    expect(getOngInitials("Patas do Vale")).toBe("PV");
    expect(getOngInitials("Lar dos Bigodes")).toBe("LB");
    expect(getOngInitials("Abrigo")).toBe("AB");
    expect(getOngInitials("  ")).toBe("ON");
  });
});
