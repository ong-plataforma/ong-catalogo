"use client";

import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import type { PixData } from "@/lib/contracts/schemas";
import { formatPixKey } from "@/lib/format/currency";
import { generatePixQrSvgData } from "@/lib/pix/qrcode";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export interface PixCardProps {
  ongName: string;
  pix: PixData | null;
  hasWhatsapp: boolean;
}

const CARD =
  "flex flex-col gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5";
const CARD_TITLE = "text-sm font-semibold tracking-[-0.2px] text-[var(--foreground)]";
const CARD_VALUE = "break-all text-sm text-[var(--muted)]";

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  if (typeof document !== "undefined") {
    try {
      const focused = document.activeElement as HTMLElement | null;
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      focused?.focus();
      return copied;
    } catch {
      return false;
    }
  }

  return false;
}

export function PixCard({ ongName, pix, hasWhatsapp }: PixCardProps) {
  const [copyResult, setCopyResult] = useState<"copied" | "failed" | null>(null);

  const qrSvg = useMemo(() => {
    if (!pix?.payload) return null;
    try {
      return generatePixQrSvgData(pix.payload);
    } catch {
      return null;
    }
  }, [pix]);

  if (!pix) {
    return (
      <Alert variant="info" title="Pix ainda não disponível">
        A ONG não cadastrou uma chave.{hasWhatsapp ? " Fale com ela pelo WhatsApp." : null}
      </Alert>
    );
  }

  const formattedKey = formatPixKey(pix.key);

  async function handleCopy(value: string) {
    setCopyResult(null);
    setCopyResult((await copyTextToClipboard(value)) ? "copied" : "failed");
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className={`${CARD} items-center`}>
          {qrSvg ? (
            <div className="h-[200px] w-[200px] overflow-hidden rounded-[8px] bg-[#FFFFFF]">
              <svg
                data-testid="pix-qr-svg"
                viewBox={`0 0 ${qrSvg.viewBoxSize} ${qrSvg.viewBoxSize}`}
                width={200}
                height={200}
                shapeRendering="crispEdges"
                role="img"
                aria-label={`QR Code Pix para doação direta à ONG ${ongName}`}
              >
                <rect width={qrSvg.viewBoxSize} height={qrSvg.viewBoxSize} fill="#FFFFFF" />
                <path d={qrSvg.pathData} fill="#000000" />
              </svg>
            </div>
          ) : (
            <div className="flex h-[200px] w-[200px] items-center justify-center rounded-[8px] bg-[var(--surface-subtle)] p-4">
              <span className="text-center text-sm text-[var(--muted)]">
                Não foi possível gerar o QR Code. Use o código copia e cola abaixo.
              </span>
            </div>
          )}
          <p className="text-center text-sm text-[var(--muted)]">
            Abra o app do seu banco e leia o QR Code.
          </p>
        </div>

        {/* região viva sempre montada; a margem só existe quando há aviso */}
        <div role="status" aria-live="polite" className={copyResult ? "mt-4" : undefined}>
          {copyResult === "copied" ? (
            <Alert variant="success" title="Copiado">
              Cole no app do seu banco.
            </Alert>
          ) : copyResult === "failed" ? (
            <Alert variant="danger" title="Não deu para copiar">
              Selecione o texto abaixo e copie manualmente.
            </Alert>
          ) : null}
        </div>
      </div>

      <div className={`${CARD} items-start`}>
        <h2 className={CARD_TITLE}>{formattedKey.label}</h2>
        <p data-testid="pix-chave" className={CARD_VALUE}>
          {formattedKey.display}
        </p>
        <Button type="button" variant="accent" size="sm" onClick={() => handleCopy(pix.key)}>
          <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Copiar chave</span>
        </Button>
      </div>

      <div className={`${CARD} items-start`}>
        <h2 className={CARD_TITLE}>Pix copia e cola</h2>
        <p data-testid="pix-copia" className={CARD_VALUE}>
          {pix.payload}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => handleCopy(pix.payload)}>
          <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Copiar código</span>
        </Button>
      </div>
    </div>
  );
}
