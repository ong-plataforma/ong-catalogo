import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ANIMAL_MEL, ANIMAL_THOR } from "../fixtures/ongs";
import { AnimalGallery } from "@/components/catalog/animal-gallery";

describe("AnimalGallery component", () => {
  it("switches photos via thumbnail clicks and keyboard arrow keys with descriptive alt text", async () => {
    const user = userEvent.setup();
    render(<AnimalGallery animal={ANIMAL_MEL} />);

    const mainImage = screen.getByRole("img", {
      name: "Foto 1 de 2 de Mel, cão macho de porte pequeno",
    });
    expect(mainImage).toHaveAttribute("src", ANIMAL_MEL.photos[0]?.url);

    const thumb1 = screen.getByRole("button", { name: "Ver foto 1 de 2 de Mel" });
    const thumb2 = screen.getByRole("button", { name: "Ver foto 2 de 2 de Mel" });
    expect(thumb1).toHaveAttribute("aria-pressed", "true");
    expect(thumb2).toHaveAttribute("aria-pressed", "false");

    await user.click(thumb2);
    expect(thumb2).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("img", { name: "Foto 2 de 2 de Mel, cão macho de porte pequeno" }),
    ).toHaveAttribute("src", ANIMAL_MEL.photos[1]?.url);

    thumb2.focus();
    await user.keyboard("{ArrowLeft}");
    expect(thumb1).toHaveAttribute("aria-pressed", "true");
    expect(thumb1).toHaveFocus();
  });

  it("renders a neutral fallback state when the animal has no photos", () => {
    render(<AnimalGallery animal={ANIMAL_THOR} />);
    expect(screen.getByText("Sem foto cadastrada pela ONG")).toBeInTheDocument();
  });
});
