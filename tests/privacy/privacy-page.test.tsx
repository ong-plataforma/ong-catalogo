import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../mocks/server";
import { ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import PrivacyPage from "@/app/[slug]/privacidade/page";

const API_BASE = "http://localhost:8000";

describe("PrivacyPage (LGPD notice)", () => {
  it("names ONG as controller, Plataforma de Adoção as operator, 12-month retention, and contact emails", async () => {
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
    expect(screen.getByText(/Versão do aviso: 2026-12-08/)).toBeInTheDocument();
    expect(screen.getAllByText(/controladora/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/operadora/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/12\s+meses sem nenhuma atualização do pedido/i)).toBeInTheDocument();
    expect(screen.getByText(/art\. 7º, V/i)).toBeInTheDocument();
    expect(screen.getByText(/art\. 18 da LGPD/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "privacidade@patas-do-vale.example" })).toHaveAttribute(
      "href",
      "mailto:privacidade@patas-do-vale.example",
    );
  });
});
