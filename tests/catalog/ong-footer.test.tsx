import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OngFooter } from "@/components/layout/ong-footer";

describe("OngFooter", () => {
  it("shows the ONG name, email and the four links", () => {
    render(
      <OngFooter
        slug="patas-do-vale"
        name="Patas do Vale"
        logoUrl={null}
        email="privacidade@patas-do-vale.example"
        whatsapp="5541999990001"
      />,
    );

    expect(screen.getByText("Patas do Vale")).toBeInTheDocument();
    expect(screen.getByText("privacidade@patas-do-vale.example")).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/patas-do-vale",
      "/patas-do-vale/doar",
      "https://wa.me/5541999990001",
      "/patas-do-vale/privacidade",
    ]);
    expect(screen.getByText("Feito com a Plataforma de Adoção")).toBeInTheDocument();
  });

  it("uses a plain accent square, not initials, when the ONG has no logo", () => {
    const { container } = render(
      <OngFooter slug="patas-do-vale" name="Patas do Vale" logoUrl={null} email={null} whatsapp={null} />,
    );

    expect(screen.queryByText("PV")).toBeNull();
    const square = container.querySelector('span[aria-hidden="true"]');
    expect(square?.textContent).toBe("");
    expect(square?.className).toContain("bg-[var(--ong-accent)]");
  });

  it("omits WhatsApp and email when the ONG has none", () => {
    render(<OngFooter slug="x" name="Abrigo" logoUrl={null} email={null} whatsapp={null} />);

    expect(screen.queryByRole("link", { name: "WhatsApp" })).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });
});
