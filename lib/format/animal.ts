import type { AnimalPublico } from "@/lib/contracts/schemas";

const ESPECIE_LABELS: Record<string, string> = {
  cao: "Cão",
  gato: "Gato",
  outro: "Outro",
};

const SEXO_LABELS: Record<string, string> = {
  macho: "Macho",
  femea: "Fêmea",
};

const PORTE_LABELS: Record<string, string> = {
  pequeno: "Pequeno",
  medio: "Médio",
  grande: "Grande",
};

const PORTE_FULL_LABELS: Record<string, string> = {
  pequeno: "Porte pequeno",
  medio: "Porte médio",
  grande: "Porte grande",
};

const STATUS_LABELS: Record<string, string> = {
  disponivel: "Disponível",
  tratamento: "Em tratamento",
  adotado: "Adotado",
};

export function formatEspecie(especie: string): string {
  return ESPECIE_LABELS[especie] ?? especie;
}

export function formatSexo(sexo: string): string {
  return SEXO_LABELS[sexo] ?? sexo;
}

export function formatPorte(porte: string): string {
  return PORTE_LABELS[porte] ?? porte;
}

export function formatPorteFull(porte: string): string {
  return PORTE_FULL_LABELS[porte] ?? `Porte ${porte}`;
}

export function formatStatus(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function formatAnimalMetaLine(
  animal: Pick<AnimalPublico, "especie" | "sexo" | "porte" | "idade_aproximada">,
): string {
  const parts = [
    formatEspecie(animal.especie),
    formatSexo(animal.sexo),
    formatPorteFull(animal.porte),
  ];
  const age = animal.idade_aproximada?.trim();
  if (age) {
    parts.push(age);
  }
  return parts.join(" · ");
}

export function buildAnimalPhotoAlt(
  animal: Pick<AnimalPublico, "nome" | "especie" | "sexo" | "porte">,
  index: number,
  total: number,
): string {
  const especie = formatEspecie(animal.especie).toLowerCase();
  const sexo = formatSexo(animal.sexo).toLowerCase();
  const porte = formatPorte(animal.porte).toLowerCase();
  return `Foto ${index + 1} de ${total} de ${animal.nome}, ${especie} ${sexo} de porte ${porte}`;
}

export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function extractDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function splitParagraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}
