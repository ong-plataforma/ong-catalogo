import type { PublicAnimal } from "@/lib/contracts/schemas";

const SPECIES_LABELS: Record<string, string> = {
  dog: "Cão",
  cat: "Gato",
  other: "Outro",
};

const SEX_LABELS: Record<string, string> = {
  male: "Macho",
  female: "Fêmea",
};

const SIZE_LABELS: Record<string, string> = {
  small: "Pequeno",
  medium: "Médio",
  large: "Grande",
};

const SIZE_FULL_LABELS: Record<string, string> = {
  small: "Porte pequeno",
  medium: "Porte médio",
  large: "Porte grande",
};

const STATUS_LABELS: Record<string, string> = {
  available: "Disponível",
  treatment: "Em tratamento",
  adopted: "Adotado",
};

export function formatSpecies(species: string): string {
  return SPECIES_LABELS[species] ?? species;
}

export function formatSex(sex: string): string {
  return SEX_LABELS[sex] ?? sex;
}

export function formatSize(size: string): string {
  return SIZE_LABELS[size] ?? size;
}

export function formatSizeFull(size: string): string {
  return SIZE_FULL_LABELS[size] ?? `Porte ${size}`;
}

export function formatStatus(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function formatAnimalMetaLine(
  animal: Pick<PublicAnimal, "species" | "sex" | "size" | "approximate_age">,
): string {
  const parts = [formatSpecies(animal.species), formatSex(animal.sex), formatSizeFull(animal.size)];
  const age = animal.approximate_age?.trim();
  if (age) {
    parts.push(age);
  }
  return parts.join(" · ");
}

export function buildAnimalPhotoAlt(
  animal: Pick<PublicAnimal, "name" | "species" | "sex" | "size">,
  index: number,
  total: number,
): string {
  const species = formatSpecies(animal.species).toLowerCase();
  const sex = formatSex(animal.sex).toLowerCase();
  const size = formatSize(animal.size).toLowerCase();
  return `Foto ${index + 1} de ${total} de ${animal.name}, ${species} ${sex} de porte ${size}`;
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

export function getArticle(sex: "male" | "female"): "o" | "a" {
  return sex === "female" ? "a" : "o";
}
