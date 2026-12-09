import QRCode from "qrcode";

export interface PixQrCodeSvgData {
  moduleCount: number;
  margin: number;
  viewBoxSize: number;
  pathData: string;
}

/**
 * Generates a deterministic QR Code SVG path locally from the EMV/BR Code
 * `pix.copia_e_cola` payload without calling any external service.
 */
export function generatePixQrSvgData(payload: string, margin = 4): PixQrCodeSvgData {
  const trimmed = payload.trim();
  if (!trimmed) {
    throw new Error("Pix payload cannot be empty.");
  }

  const qr = QRCode.create(trimmed, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const safeMargin = Math.max(0, Math.floor(margin));
  const commands: string[] = [];

  for (let row = 0; row < size; row += 1) {
    let runStart = -1;
    for (let col = 0; col <= size; col += 1) {
      const isDark = col < size && Boolean(data[row * size + col]);
      if (isDark && runStart === -1) {
        runStart = col;
      } else if (!isDark && runStart !== -1) {
        const runLength = col - runStart;
        commands.push(
          `M${runStart + safeMargin} ${row + safeMargin}h${runLength}v1h-${runLength}z`,
        );
        runStart = -1;
      }
    }
  }

  return {
    moduleCount: size,
    margin: safeMargin,
    viewBoxSize: size + safeMargin * 2,
    pathData: commands.join(""),
  };
}
