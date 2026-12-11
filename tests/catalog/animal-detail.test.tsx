import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { ANIMAL_MEL, ANIMAL_THOR, ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import AnimalDetailPage from "@/app/[slug]/animais/[id]/page";
import AnimalDetailError from "@/app/[slug]/animais/[id]/error";
import { AnimalGallery } from "@/components/catalog/animal-gallery";

describe("AnimalGallery component", () => {
  it("starts the strip at photo 2 and switches via click, arrows and keyboard", async () => {
    const user = userEvent.setup();
    const photos = Array.from({ length: 3 }, (_, i) => ({
      id: `p${i}`,
      url: `https://img.example/${i}.webp`,
      thumbnail_url: `https://img.example/${i}-thumb.webp`,
      alt: null,
      is_cover: i === 0,
    }));
    render(<AnimalGallery animal={{ name: "Mel", photos }} />);
    const mainImage = screen.getByRole("img", { name: "Mel" });

    expect(screen.queryByRole("button", { name: "Ver foto 1 de 3 de Mel" })).toBeNull();
    const thumb2 = screen.getByRole("button", { name: "Ver foto 2 de 3 de Mel" });
    const thumb3 = screen.getByRole("button", { name: "Ver foto 3 de 3 de Mel" });
    expect(thumb2).toHaveAttribute("aria-pressed", "false");

    await user.click(thumb2);
    expect(thumb2).toHaveAttribute("aria-pressed", "true");
    expect(mainImage).toHaveAttribute("src", photos[1]?.url);

    await user.keyboard("{ArrowLeft}");
    expect(thumb3).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(thumb2).toHaveFocus();
    await user.keyboard("{End}");
    expect(thumb3).toHaveFocus();
    await user.keyboard("{Home}");
    expect(thumb2).toHaveFocus();

    // a capa volta pela seta sobre a foto; nenhuma miniatura fica marcada
    await user.click(screen.getByRole("button", { name: "Foto anterior" }));
    expect(mainImage).toHaveAttribute("src", photos[0]?.url);
    expect(screen.queryByRole("button", { pressed: true })).toBeNull();
  });

  it("puts the cover first, caps at 10, uses thumbnails and the saved alt", async () => {
    const user = userEvent.setup();
    const photos = Array.from({ length: 11 }, (_, i) => ({
      id: `p${i}`,
      url: `https://img.example/${i}.webp`,
      thumbnail_url: `https://img.example/${i}-thumb.webp`,
      alt: i === 10 ? "Mel no sofá" : null,
      is_cover: i === 10,
    }));
    const { container } = render(<AnimalGallery animal={{ name: "Mel", photos }} />);

    expect(screen.getByRole("img", { name: "Mel no sofá" })).toHaveAttribute(
      "src",
      photos[10]?.url,
    );
    expect(screen.getAllByRole("button", { name: /^Ver foto/ })).toHaveLength(9);
    expect(container.querySelector("button img")).toHaveAttribute("src", photos[0]?.thumbnail_url);

    await user.click(screen.getByRole("button", { name: "Foto anterior" }));
    expect(screen.getByRole("img", { name: "Mel" })).toHaveAttribute("src", photos[8]?.url);
    await user.click(screen.getByRole("button", { name: "Próxima foto" }));
    expect(screen.getByRole("img", { name: "Mel no sofá" })).toBeInTheDocument();
  });

  it("shows no arrows for a single photo", () => {
    render(<AnimalGallery animal={{ name: "Mel", photos: ANIMAL_MEL.photos.slice(0, 1) }} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders a neutral fallback state when the animal has no photos", () => {
    render(<AnimalGallery animal={ANIMAL_THOR} />);
    expect(screen.getByText("Thor ainda não tem foto")).toBeInTheDocument();
  });
});

describe("AnimalDetailPage", () => {
  it.each([
    [ANIMAL_MEL, "Cachorro · Macho · Porte pequeno · 1 ano(s)"],
    [ANIMAL_THOR, "Gata · Fêmea · Porte médio · 2 ano(s)"],
  ])(
    "links 'Quero adotar' to the interest route, renders full metadata with sex, and renders no form (%s)",
    async (animal, expectedMetaLine) => {
      server.use(
        http.get("http://localhost:8000/api/v1/public/patas-do-vale", () =>
          HttpResponse.json({ data: ONG_PATAS_DO_VALE }),
        ),
        http.get(`http://localhost:8000/api/v1/public/patas-do-vale/animals/${animal.id}`, () =>
          HttpResponse.json({ data: animal }),
        ),
      );

      const { container } = render(
        await AnimalDetailPage({
          params: Promise.resolve({ slug: "patas-do-vale", id: animal.id }),
        }),
      );

      expect(screen.getByRole("link", { name: "Quero adotar" })).toHaveAttribute(
        "href",
        `/patas-do-vale/animais/${animal.id}/interesse`,
      );
      expect(container.querySelector("form")).toBeNull();
      expect(screen.getByRole("heading", { level: 2, name: "História" })).toBeInTheDocument();
      expect(screen.getByText(expectedMetaLine)).toBeInTheDocument();
    },
  );
});

describe("AnimalDetailError boundary (UC019 E2)", () => {
  it("renders the approved error alert, back link to the catalog, and retry action", async () => {
    const user = userEvent.setup();
    const reset = vi.fn();

    render(<AnimalDetailError error={new Error("network")} reset={reset} />);

    expect(screen.getByRole("link", { name: "Todos os animais" })).toHaveAttribute(
      "href",
      "/patas-do-vale",
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Não deu para carregar este animal");
    expect(alert).toHaveTextContent("Confira sua conexão.");

    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
