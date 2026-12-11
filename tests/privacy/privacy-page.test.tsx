import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { server } from "../mocks/server";
import { ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import PrivacyPage from "@/app/[slug]/privacidade/page";
import PrivacyError from "@/app/[slug]/privacidade/error";

const API_BASE = "http://localhost:8000";

describe("PrivacyPage (LGPD notice)", () => {
  it("names ONG as controller, Plataforma de Adoção as operator, purpose, 12-month retention, and underlined contact links (TC-UC021-01)", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale`, () =>
        HttpResponse.json({ data: ONG_PATAS_DO_VALE }),
      ),
    );

    const element = await PrivacyPage({ params: Promise.resolve({ slug: "patas-do-vale" }) });
    render(element);

    expect(
      screen.getByRole("heading", { level: 1, name: "Aviso de privacidade" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Versão 2026-12-08 do aviso/)).toBeInTheDocument();
    expect(screen.getAllByText(/controladora/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/operadora/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/responder ao seu pedido de adoção/i)).toBeInTheDocument();
    expect(screen.getByText(/12\s+meses sem nenhuma atualização do pedido/i)).toBeInTheDocument();
    expect(screen.getByText(/art\. 7º, V/i)).toBeInTheDocument();
    expect(screen.getByText(/LGPD, art\. 18/i)).toBeInTheDocument();

    const ongMailto = screen.getByRole("link", { name: "privacidade@patas-do-vale.example" });
    expect(ongMailto).toHaveAttribute("href", "mailto:privacidade@patas-do-vale.example");
    expect(ongMailto).toHaveClass("underline");

    const operatorMailto = screen.getByRole("link", {
      name: "privacidade@plataformadeadocao.exemplo",
    });
    expect(operatorMailto).toHaveAttribute("href", "mailto:privacidade@plataformadeadocao.exemplo");
    expect(operatorMailto).toHaveClass("underline");
  });

  it("shows fallback copy when the ONG has no privacy_email while keeping the operator mailto link", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale`, () =>
        HttpResponse.json({
          data: { ...ONG_PATAS_DO_VALE, privacy_email: null },
        }),
      ),
    );

    const element = await PrivacyPage({ params: Promise.resolve({ slug: "patas-do-vale" }) });
    render(element);

    expect(
      screen.getByText("E-mail de privacidade ainda não informado pela ONG."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "privacidade@plataformadeadocao.exemplo" }),
    ).toHaveAttribute("href", "mailto:privacidade@plataformadeadocao.exemplo");
  });

  it("renders the approved error alert, back link, heading, and retry action in PrivacyError (TC-UC021-04)", async () => {
    const user = userEvent.setup();
    const reset = vi.fn();

    render(<PrivacyError error={new Error("network")} reset={reset} />);

    expect(screen.getByRole("link", { name: "Voltar" })).toHaveAttribute("href", "/patas-do-vale");
    expect(
      screen.getByRole("heading", { level: 1, name: "Aviso de privacidade" }),
    ).toBeInTheDocument();
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Não deu para carregar o aviso");
    expect(alert).toHaveTextContent("Confira sua conexão.");

    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
