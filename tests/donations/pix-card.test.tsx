import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import DonateLoading from "@/app/[slug]/doar/loading";
import DonateError from "@/app/[slug]/doar/error";
import { PixCard } from "@/components/donations/pix-card";

describe("PixCard component (US-10)", () => {
  it("renders local SVG QR Code, formatted key, copia e cola, and announces copies via aria-live", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<PixCard ongName={ONG_PATAS_DO_VALE.name} pix={ONG_PATAS_DO_VALE.pix} hasWhatsapp />);

    const qr = screen.getByRole("img", {
      name: "QR Code Pix para doação direta à ONG Patas do Vale",
    });
    expect(qr).toBeInTheDocument();
    expect(qr.tagName.toLowerCase()).toBe("svg");

    expect(screen.getByTestId("pix-chave")).toHaveTextContent("11.222.333/0001-81");
    expect(screen.getByTestId("pix-copia")).toHaveTextContent(ONG_PATAS_DO_VALE.pix!.payload);

    const keyButton = screen.getByRole("button", { name: "Copiar chave" });
    await user.click(keyButton);
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Copiado");
    });
    expect(keyButton).toHaveFocus();
    expect(writeText).toHaveBeenCalledWith(ONG_PATAS_DO_VALE.pix!.key);

    await user.click(screen.getByRole("button", { name: "Copiar código" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(ONG_PATAS_DO_VALE.pix!.payload);
    });
    expect(screen.getByRole("status")).toHaveTextContent("Copiado");
  });

  it("warns and keeps focus on the button when the clipboard is denied", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });
    document.execCommand = vi.fn().mockReturnValue(false);

    render(<PixCard ongName={ONG_PATAS_DO_VALE.name} pix={ONG_PATAS_DO_VALE.pix} hasWhatsapp />);

    const button = screen.getByRole("button", { name: "Copiar código" });
    await user.click(button);
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Não deu para copiar");
    });
    expect(button).toHaveFocus();
  });

  it("renders a clear empty state when the ONG has no Pix key configured", () => {
    render(<PixCard ongName="Patas do Vale" pix={null} hasWhatsapp />);

    expect(screen.getByText("Pix ainda não disponível")).toBeInTheDocument();
    expect(screen.getByText(/Fale com ela pelo WhatsApp/)).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("does not point to WhatsApp when the ONG has none", () => {
    render(<PixCard ongName="Patas do Vale" pix={null} hasWhatsapp={false} />);

    expect(screen.queryByText(/WhatsApp/)).not.toBeInTheDocument();
  });

  it("keeps real Doar por Pix and Campanhas headings in DonateLoading (TC-UC022-08 & TC-UC023-07)", () => {
    render(<DonateLoading />);

    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("heading", { level: 1, name: "Doar por Pix" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Campanhas" })).toBeInTheDocument();
  });

  it("renders the approved danger alert and retry button in DonateError (TC-UC022-05)", async () => {
    const user = userEvent.setup();
    const reset = vi.fn();

    render(<DonateError error={new Error("network")} reset={reset} />);

    expect(screen.getByRole("heading", { level: 1, name: "Doar por Pix" })).toBeInTheDocument();
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Não deu para carregar o Pix");
    expect(alert).toHaveTextContent("Confira sua conexão.");

    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
