const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatBrlFromCents(cents: number): string {
  const safeCents = Number.isFinite(cents) ? cents : 0;
  return brlFormatter.format(safeCents / 100);
}

export interface CampaignProgress {
  percent: number;
  clampedPercent: number;
  reachedGoal: boolean;
}

export function calculateCampaignProgress(
  arrecadadoCentavos: number,
  metaCentavos: number,
): CampaignProgress {
  if (metaCentavos <= 0) {
    return { percent: 0, clampedPercent: 0, reachedGoal: false };
  }
  const safeRaised = Math.max(0, arrecadadoCentavos);
  const rawPercent = Math.round((safeRaised / metaCentavos) * 100);
  const clampedPercent = Math.min(100, Math.max(0, rawPercent));
  return {
    percent: rawPercent,
    clampedPercent,
    reachedGoal: safeRaised >= metaCentavos,
  };
}

export function formatPixKey(chave: string): { display: string; label: string } {
  const trimmed = chave.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (/^\d{14}$/.test(trimmed) || (digits.length === 14 && /^[\d./-]+$/.test(trimmed))) {
    const formatted = `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12, 14)}`;
    return { display: formatted, label: "Chave Pix (CNPJ)" };
  }
  return { display: trimmed, label: "Chave Pix" };
}
