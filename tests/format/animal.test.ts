import { describe, expect, it } from "vitest";
import {
  buildAnimalPhotoAlt,
  extractDigits,
  formatAnimalMetaLine,
  formatEspecie,
  formatPorte,
  formatPorteFull,
  formatSexo,
  formatStatus,
  isSafeHttpUrl,
  splitParagraphs,
} from "@/lib/format/animal";

describe("animal formatting and URL safety helpers", () => {
  it("maps known enum values to pt-BR and falls back cleanly for unknown values", () => {
    expect(formatEspecie("cao")).toBe("Cão");
    expect(formatEspecie("gato")).toBe("Gato");
    expect(formatEspecie("outro")).toBe("Outro");
    expect(formatEspecie("coelho")).toBe("coelho");

    expect(formatSexo("macho")).toBe("Macho");
    expect(formatSexo("femea")).toBe("Fêmea");
    expect(formatSexo("indefinido")).toBe("indefinido");

    expect(formatPorte("pequeno")).toBe("Pequeno");
    expect(formatPorte("medio")).toBe("Médio");
    expect(formatPorte("grande")).toBe("Grande");
    expect(formatPorte("gigante")).toBe("gigante");

    expect(formatPorteFull("medio")).toBe("Porte médio");
    expect(formatPorteFull("gigante")).toBe("Porte gigante");

    expect(formatStatus("disponivel")).toBe("Disponível");
    expect(formatStatus("tratamento")).toBe("Em tratamento");
    expect(formatStatus("adotado")).toBe("Adotado");
    expect(formatStatus("outro")).toBe("outro");
  });

  it("omits approximate age from metadata line when null or blank", () => {
    expect(
      formatAnimalMetaLine({
        especie: "gato",
        sexo: "femea",
        porte: "pequeno",
        idade_aproximada: null,
      }),
    ).toBe("Gato · Fêmea · Porte pequeno");
    expect(
      formatAnimalMetaLine({
        especie: "cao",
        sexo: "macho",
        porte: "grande",
        idade_aproximada: " 4 anos ",
      }),
    ).toBe("Cão · Macho · Porte grande · 4 anos");
  });

  it("builds descriptive alt text for animal photos", () => {
    expect(
      buildAnimalPhotoAlt({ nome: "Pipoca", especie: "cao", sexo: "femea", porte: "medio" }, 1, 3),
    ).toBe("Foto 2 de 3 de Pipoca, cão fêmea de porte médio");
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
