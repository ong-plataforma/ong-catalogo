import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../mocks/server";
import { CampaignsSection } from "@/components/donations/campaigns-section";
import { getPublicCampaigns } from "@/lib/api/client";
import type { Campaign } from "@/lib/contracts/schemas";

const API_BASE = "http://localhost:8000";

const SAMPLE_CAMPAIGNS: Campaign[] = [
  {
    id: "camp-1",
    title: "Ração do mês",
    description: "Compra de ração para cães e gatos.",
    goal_cents: 200000,
    raised_cents: 75000,
    active: true,
  },
  {
    id: "camp-2",
    title: "Castração solidária",
    description: null,
    goal_cents: 100000,
    raised_cents: 120000,
    active: true,
  },
  {
    id: "camp-inactive",
    title: "Campanha encerrada",
    description: "Não deve aparecer.",
    goal_cents: 50000,
    raised_cents: 50000,
    active: false,
  },
];

describe("CampaignsSection component and API client (US-11)", () => {
  it("renders active campaigns with BRL amounts, accessible progressbars, and clamps bar width at 100%", () => {
    render(<CampaignsSection campaigns={SAMPLE_CAMPAIGNS} />);

    expect(screen.getByRole("heading", { name: "Campanhas" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Ração do mês" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Castração solidária" })).toBeInTheDocument();
    expect(screen.queryByText("Campanha encerrada")).not.toBeInTheDocument();

    const firstBar = screen.getByRole("progressbar", {
      name: "Progresso da campanha Ração do mês",
    });
    expect(firstBar).toHaveAttribute("aria-valuenow", "38");
    expect(firstBar).toHaveAttribute("aria-valuemin", "0");
    expect(firstBar).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText(/750,00 de R\$\s?2\.000,00 \(38%\)/)).toBeInTheDocument();

    const secondBar = screen.getByRole("progressbar", {
      name: "Progresso da campanha Castração solidária",
    });
    expect(secondBar).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText(/1\.200,00 de R\$\s?1\.000,00 \(120%\)/)).toBeInTheDocument();
  });

  it("renders an informative empty state when there are no active campaigns", () => {
    render(<CampaignsSection campaigns={[]} />);
    expect(screen.getByText("Nenhuma campanha agora")).toBeInTheDocument();
  });

  it("shows an error only in the campaigns block when the API fails", () => {
    render(<CampaignsSection campaigns={null} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Não deu para carregar as campanhas");
  });

  it("loads and validates campaigns via getPublicCampaigns", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/campaigns`, () =>
        HttpResponse.json({ data: SAMPLE_CAMPAIGNS.slice(0, 1) }),
      ),
    );

    const campaigns = await getPublicCampaigns("patas-do-vale", { baseUrl: API_BASE });
    expect(campaigns).toHaveLength(1);
    expect(campaigns[0]?.title).toBe("Ração do mês");
  });
});
