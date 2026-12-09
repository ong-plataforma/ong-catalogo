import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../mocks/server";
import { CampaignsSection } from "@/components/donations/campaigns-section";
import { getPublicCampaigns } from "@/lib/api/client";
import type { Campanha } from "@/lib/contracts/schemas";

const API_BASE = "http://localhost:8000";

const SAMPLE_CAMPAIGNS: Campanha[] = [
  {
    id: "camp-1",
    titulo: "Ração do mês",
    descricao: "Compra de ração para cães e gatos.",
    meta_centavos: 200000,
    arrecadado_centavos: 75000,
    ativa: true,
  },
  {
    id: "camp-2",
    titulo: "Castração solidária",
    descricao: null,
    meta_centavos: 100000,
    arrecadado_centavos: 120000,
    ativa: true,
  },
  {
    id: "camp-inactive",
    titulo: "Campanha encerrada",
    descricao: "Não deve aparecer.",
    meta_centavos: 50000,
    arrecadado_centavos: 50000,
    ativa: false,
  },
];

describe("CampaignsSection component and API client (US-11)", () => {
  it("renders active campaigns with BRL amounts, accessible progressbars, and clamps bar width at 100%", () => {
    render(<CampaignsSection campaigns={SAMPLE_CAMPAIGNS} />);

    expect(screen.getByRole("heading", { name: "Campanhas ativas" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Ração do mês" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Castração solidária" })).toBeInTheDocument();
    expect(screen.queryByText("Campanha encerrada")).not.toBeInTheDocument();

    const firstBar = screen.getByRole("progressbar", {
      name: "Progresso da campanha Ração do mês",
    });
    expect(firstBar).toHaveAttribute("aria-valuenow", "38");
    expect(firstBar).toHaveAttribute("aria-valuemin", "0");
    expect(firstBar).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText(/750,00 arrecadados/)).toBeInTheDocument();
    expect(screen.getByText(/Meta: R\$\s?2\.000,00/)).toBeInTheDocument();

    const secondBar = screen.getByRole("progressbar", {
      name: "Progresso da campanha Castração solidária",
    });
    expect(secondBar).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText("120%")).toBeInTheDocument();
  });

  it("renders an informative empty state when there are no active campaigns", () => {
    render(<CampaignsSection campaigns={[]} />);
    expect(
      screen.getByText(/Não há campanhas específicas em andamento no momento/i),
    ).toBeInTheDocument();
  });

  it("loads and validates campaigns via getPublicCampaigns", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/campaigns`, () =>
        HttpResponse.json({ data: SAMPLE_CAMPAIGNS.slice(0, 1) }),
      ),
    );

    const campaigns = await getPublicCampaigns("patas-do-vale", { baseUrl: API_BASE });
    expect(campaigns).toHaveLength(1);
    expect(campaigns[0]?.titulo).toBe("Ração do mês");
  });
});
