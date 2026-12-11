import { describe, expect, it } from "vitest";
import {
  extractDigits,
  formatAnimalMetaLine,
  formatSex,
  formatSize,
  formatSizeFull,
  formatSpecies,
  formatStatus,
  isSafeHttpUrl,
  splitParagraphs,
} from "@/lib/format/animal";

describe("animal formatting and URL safety helpers", () => {
  it("maps known enum values to pt-BR and falls back cleanly for unknown values", () => {
    expect(formatSpecies("dog")).toBe("Cachorro");
    expect(formatSpecies("dog", "female")).toBe("Cachorra");
    expect(formatSpecies("cat", "female")).toBe("Gata");
    expect(formatSpecies("other", "female")).toBe("Outro");
    expect(formatSpecies("cat")).toBe("Gato");
    expect(formatSpecies("other")).toBe("Outro");
    expect(formatSpecies("rabbit")).toBe("rabbit");

    expect(formatSex("male")).toBe("Macho");
    expect(formatSex("female")).toBe("Fêmea");
    expect(formatSex("unknown")).toBe("unknown");

    expect(formatSize("small")).toBe("Pequeno");
    expect(formatSize("medium")).toBe("Médio");
    expect(formatSize("large")).toBe("Grande");
    expect(formatSize("giant")).toBe("giant");

    expect(formatSizeFull("medium")).toBe("Porte médio");
    expect(formatSizeFull("giant")).toBe("Porte giant");

    expect(formatStatus("available")).toBe("Disponível");
    expect(formatStatus("treatment")).toBe("Em tratamento");
    expect(formatStatus("adopted")).toBe("Adotado");
    expect(formatStatus("other")).toBe("other");
  });

  it("omits approximate age from metadata line when null or blank", () => {
    expect(
      formatAnimalMetaLine({
        species: "cat",
        sex: "female",
        size: "small",
        approximate_age: null,
      }),
    ).toBe("Gata · Porte pequeno");
    expect(
      formatAnimalMetaLine({
        species: "dog",
        sex: "male",
        size: "large",
        approximate_age: " 4 anos ",
      }),
    ).toBe("Cachorro · Porte grande · 4 anos");
  });

  it("includes sex in the metadata line when withSex is enabled", () => {
    expect(
      formatAnimalMetaLine(
        {
          species: "dog",
          sex: "male",
          size: "small",
          approximate_age: "1 ano(s)",
        },
        { withSex: true },
      ),
    ).toBe("Cachorro · Macho · Porte pequeno · 1 ano(s)");
    expect(
      formatAnimalMetaLine(
        {
          species: "cat",
          sex: "female",
          size: "medium",
          approximate_age: null,
        },
        { withSex: true },
      ),
    ).toBe("Gata · Fêmea · Porte médio");
  });

  it("allows only http and https URLs and rejects unsafe protocols", () => {
    expect(isSafeHttpUrl("https://wa.me/5541999999999")).toBe(true);
    expect(isSafeHttpUrl("http://localhost:8000/storage/foto.webp")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("not-a-url")).toBe(false);
    expect(isSafeHttpUrl(null)).toBe(false);
    expect(isSafeHttpUrl(undefined)).toBe(false);
  });

  it("extracts digits and splits story paragraphs safely", () => {
    expect(extractDigits("(41) 99876-5432")).toBe("41998765432");
    expect(splitParagraphs(null)).toEqual([]);
    expect(splitParagraphs("Linha 1\n\n  Linha 2 \n")).toEqual(["Linha 1", "Linha 2"]);
  });
});
