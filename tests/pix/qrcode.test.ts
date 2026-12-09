import { describe, expect, it } from "vitest";
import { generatePixQrSvgData } from "@/lib/pix/qrcode";
import { ONG_LAR_DOS_BIGODES, ONG_PATAS_DO_VALE } from "../fixtures/ongs";

describe("local Pix QR Code generator", () => {
  it("generates deterministic SVG path data from pix.copia_e_cola with quiet zone", () => {
    const payload = ONG_PATAS_DO_VALE.pix!.copia_e_cola;
    const first = generatePixQrSvgData(payload);
    const second = generatePixQrSvgData(payload);

    expect(first).toEqual(second);
    expect(first.moduleCount).toBeGreaterThanOrEqual(21);
    expect(first.margin).toBe(4);
    expect(first.viewBoxSize).toBe(first.moduleCount + 8);
    expect(first.pathData).toMatch(/^M\d+ \d+h\d+v1h-\d+z/);
  });

  it("produces distinct matrices for different ONG Pix payloads", () => {
    const patas = generatePixQrSvgData(ONG_PATAS_DO_VALE.pix!.copia_e_cola);
    const bigodes = generatePixQrSvgData(ONG_LAR_DOS_BIGODES.pix!.copia_e_cola);

    expect(patas.pathData).not.toBe(bigodes.pathData);
  });

  it("rejects empty payload", () => {
    expect(() => generatePixQrSvgData("   ")).toThrow("Pix payload cannot be empty.");
  });
});
