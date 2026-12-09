import { describe, expect, it } from "vitest";
import { calculateCampaignProgress, formatBrlFromCents, formatPixKey } from "@/lib/format/currency";

describe("currency, progress, and Pix key formatting", () => {
  it("formats centavos into Brazilian Reais (BRL)", () => {
    expect(formatBrlFromCents(0)).toMatch(/R\$\s?0,00/);
    expect(formatBrlFromCents(75000)).toMatch(/R\$\s?750,00/);
    expect(formatBrlFromCents(200000)).toMatch(/R\$\s?2\.000,00/);
    expect(formatBrlFromCents(185099)).toMatch(/R\$\s?1\.850,99/);
    expect(formatBrlFromCents(Number.NaN)).toMatch(/R\$\s?0,00/);
  });

  it("calculates campaign progress clamping the bar to 0..100 while preserving real percentage", () => {
    expect(calculateCampaignProgress(75000, 200000)).toEqual({
      percent: 38,
      clampedPercent: 38,
      reachedGoal: false,
    });
    expect(calculateCampaignProgress(120000, 120000)).toEqual({
      percent: 100,
      clampedPercent: 100,
      reachedGoal: true,
    });
    expect(calculateCampaignProgress(150000, 100000)).toEqual({
      percent: 150,
      clampedPercent: 100,
      reachedGoal: true,
    });
    expect(calculateCampaignProgress(1000, 0)).toEqual({
      percent: 0,
      clampedPercent: 0,
      reachedGoal: false,
    });
  });

  it("formats 14-digit CNPJ Pix keys and preserves random keys verbatim", () => {
    expect(formatPixKey("11222333000181")).toEqual({
      display: "11.222.333/0001-81",
      label: "Chave Pix (CNPJ)",
    });
    expect(formatPixKey("a1b2c3d4-e5f6-7890-abcd-1234567890ab")).toEqual({
      display: "a1b2c3d4-e5f6-7890-abcd-1234567890ab",
      label: "Chave Pix",
    });
  });
});
