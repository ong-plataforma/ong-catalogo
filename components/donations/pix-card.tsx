"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, QrCode } from "lucide-react";
import type { PixData } from "@/lib/contracts/schemas";
import { formatPixKey } from "@/lib/format/currency";
import { generatePixQrSvgData } from "@/lib/pix/qrcode";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export interface PixCardProps {
  slug: string;
  ongName: string;
  pix: PixData | null;
}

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
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }

  return false;
}

export function PixCard({ slug, ongName, pix }: PixCardProps) {
  const [copiedTarget, setCopiedTarget] = useState<"key" | "payload" | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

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
      <EmptyState
        id="no-pix-title"
        className="my-0 max-w-none"
        title="Chave Pix ainda não cadastrada"
        description={`${ongName} ainda não publicou uma chave Pix neste catálogo. Enquanto isso, você pode conhecer os animais disponíveis para adoção.`}
        illustration={
          <QrCode className="h-9 w-9 text-[var(--muted)]" strokeWidth={1.75} aria-hidden="true" />
        }
        actions={
          <Button asChild variant="secondary">
            <Link href={`/${slug}`}>Ver animais para adoção</Link>
          </Button>
        }
      />
    );
  }

  const formattedKey = formatPixKey(pix.key);

  async function handleCopy(target: "key" | "payload", value: string, successText: string) {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedTarget(target);
      setStatusMessage(successText);
    } else {
      setCopiedTarget(null);
      setStatusMessage("Não foi possível copiar automaticamente. Selecione o código acima.");
    }
  }

  return (
    <section
      aria-labelledby="pix-heading"
      className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)] sm:p-6"
    >
      <h2
        id="pix-heading"
        className="mb-5 text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--foreground)]"
      >
        Dados para doação via Pix
      </h2>

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[268px_minmax(0,1fr)] md:gap-8">
        <div className="flex flex-col items-center gap-3">
          {qrSvg ? (
            <div className="flex h-[236px] w-[236px] items-center justify-center rounded-[12px] border border-[var(--border)] bg-[#FFFFFF] p-4">
              <svg
                data-testid="pix-qr-svg"
                viewBox={`0 0 ${qrSvg.viewBoxSize} ${qrSvg.viewBoxSize}`}
                width={204}
                height={204}
                shapeRendering="crispEdges"
                role="img"
                aria-label={`QR Code Pix para doação direta à ONG ${ongName}`}
              >
                <rect width={qrSvg.viewBoxSize} height={qrSvg.viewBoxSize} fill="#FFFFFF" />
                <path d={qrSvg.pathData} fill="#000000" />
              </svg>
            </div>
          ) : (
            <div className="flex h-[236px] w-[236px] items-center justify-center rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <span className="text-center text-sm text-[var(--muted)]">
                Não foi possível gerar o QR Code. Use o código copia e cola ao lado.
              </span>
            </div>
          )}
          <span className="text-center text-[0.8125rem] text-[var(--muted)]">
            Aponte a câmera no app do seu banco
          </span>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-[var(--muted)]">{formattedKey.label}</span>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <code
                data-testid="pix-chave"
                className="min-w-0 flex-1 break-all rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-3 font-mono text-sm leading-normal text-[var(--foreground)]"
              >
                {formattedKey.display}
              </code>
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleCopy("key", pix.key, "Chave Pix copiada.")}
              >
                {copiedTarget === "key" ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>Copiar chave</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-[var(--muted)]">Pix copia e cola</span>
            <div className="flex flex-col gap-2.5">
              <code
                data-testid="pix-copia"
                className="min-w-0 break-all rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-3 font-mono text-sm leading-normal text-[var(--foreground)]"
              >
                {pix.payload}
              </code>
              <div>
                <Button
                  type="button"
                  variant="accent"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() =>
                    handleCopy("payload", pix.payload, "Código Pix copia e cola copiado.")
                  }
                >
                  {copiedTarget === "payload" ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Código copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Copiar código Pix</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div
              role="status"
              aria-live="polite"
              className="min-h-5 text-sm font-medium text-[var(--success)]"
            >
              {statusMessage}
            </div>
          </div>

          <ol className="m-0 flex list-decimal flex-col gap-1 pl-5 text-sm text-[var(--muted)]">
            <li>Abra o aplicativo do seu banco e acesse a área Pix.</li>
            <li>
              Escaneie o QR Code ou escolha a opção{" "}
              <strong className="font-semibold text-[var(--foreground)]">Pix Copia e Cola</strong>.
            </li>
            <li>Confira o nome de {ongName} e informe o valor que desejar doar.</li>
          </ol>
        </div>
      </div>
    </section>
  );
}
