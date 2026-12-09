import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import { PixCard } from "@/components/donations/pix-card";

describe("PixCard component (US-10)", () => {
  it("renders local SVG QR Code, formatted key, copia e cola, and announces copies via aria-live", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      <PixCard
        slug={ONG_PATAS_DO_VALE.slug}
        ongNome={ONG_PATAS_DO_VALE.nome}
        pix={ONG_PATAS_DO_VALE.pix}
      />,
    );

    const qr = screen.getByRole("img", {
      name: "QR Code Pix para doação direta à ONG Patas do Vale",
    });
    expect(qr).toBeInTheDocument();
    expect(qr.tagName.toLowerCase()).toBe("svg");

    expect(screen.getByTestId("pix-chave")).toHaveTextContent("11.222.333/0001-81");
    expect(screen.getByTestId("pix-copia")).toHaveTextContent(ONG_PATAS_DO_VALE.pix!.copia_e_cola);

    await user.click(screen.getByRole("button", { name: "Copiar chave" }));
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Chave Pix copiada.");
    });
    expect(writeText).toHaveBeenCalledWith(ONG_PATAS_DO_VALE.pix!.chave);

    await user.click(screen.getByRole("button", { name: "Copiar código Pix" }));
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Código Pix copia e cola copiado.");
    });
    expect(writeText).toHaveBeenCalledWith(ONG_PATAS_DO_VALE.pix!.copia_e_cola);
  });

  it("renders a clear empty state when the ONG has no Pix key configured", () => {
    render(<PixCard slug="patas-do-vale" ongNome="Patas do Vale" pix={null} />);

    expect(
      screen.getByRole("heading", { name: "Chave Pix ainda não cadastrada" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver animais para adoção" })).toHaveAttribute(
      "href",
      "/patas-do-vale",
    );
  });
});
