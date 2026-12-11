import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { server } from "../mocks/server";
import { ANIMAL_MEL, ANIMAL_THOR, ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import OngCatalogPage from "@/app/[slug]/page";
import OngError from "@/app/[slug]/error";
import { AnimalList } from "@/components/catalog/animal-list";

const API_BASE = "http://localhost:8000";

describe("AnimalList component", () => {
  it("renders animals with formatted metadata and loads the next page by cursor", async () => {
    const user = userEvent.setup();
    let resolveNextPage!: () => void;
    const nextPageGate = new Promise<void>((resolve) => {
      resolveNextPage = resolve;
    });

    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals`, async ({ request }) => {
        const cursor = new URL(request.url).searchParams.get("cursor");
        expect(cursor).toBe("cursor-page-2");
        await nextPageGate;
        return HttpResponse.json({
          data: [ANIMAL_THOR],
          next_cursor: null,
        });
      }),
    );

    render(
      <AnimalList
        slug={ONG_PATAS_DO_VALE.slug}
        initialAnimals={[ANIMAL_MEL]}
        initialNextCursor="cursor-page-2"
        apiBaseUrl={API_BASE}
      />,
    );

    expect(screen.getByRole("heading", { name: "Animais para adoção" })).toBeInTheDocument();
    expect(screen.getByText("Mel")).toBeInTheDocument();
    expect(screen.getByText("Cachorro · Porte pequeno · 1 ano(s)")).toBeInTheDocument();
    expect(screen.getByText("Disponível")).toBeInTheDocument();

    const loadMoreBtn = screen.getByRole("button", { name: "Carregar mais animais" });
    await user.click(loadMoreBtn);

    expect(screen.getByRole("button", { name: "Carregando..." })).toBeDisabled();
    resolveNextPage();

    await waitFor(() => {
      expect(screen.getByText("Thor")).toBeInTheDocument();
    });
    expect(screen.getByText("Em tratamento")).toBeInTheDocument();
    expect(screen.getByText("2 animais publicados")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Carregar mais animais" })).not.toBeInTheDocument();
  });

  it("uses the thumbnail and the saved alt on the card, or the name without one", () => {
    const photo = (alt: string | null) => ({
      id: "p1",
      url: "https://img.example/full.webp",
      thumbnail_url: "https://img.example/thumb.webp",
      alt,
      is_cover: true,
    });
    render(
      <AnimalList
        slug={ONG_PATAS_DO_VALE.slug}
        initialAnimals={[
          { ...ANIMAL_MEL, photos: [photo("Mel no sofá")] },
          { ...ANIMAL_THOR, photos: [photo(null)] },
        ]}
        initialNextCursor={null}
        apiBaseUrl={API_BASE}
      />,
    );

    for (const name of ["Mel no sofá", "Thor"]) {
      expect(screen.getByRole("img", { name })).toHaveAttribute(
        "src",
        "https://img.example/thumb.webp",
      );
    }
  });

  it("renders the approved info alert when there are no animals", () => {
    render(
      <AnimalList
        slug={ONG_PATAS_DO_VALE.slug}
        initialAnimals={[]}
        initialNextCursor={null}
        apiBaseUrl={API_BASE}
      />,
    );

    expect(screen.getByText("Nenhum animal para adoção agora")).toBeInTheDocument();
    expect(screen.getByText("Volte em alguns dias.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Apoiar com Pix" })).not.toBeInTheDocument();
  });

  it("displays an inline error alert when loading more fails without losing existing items", async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals`, () =>
        HttpResponse.json({ title: "Erro interno", status: 500 }, { status: 500 }),
      ),
    );

    render(
      <AnimalList
        slug={ONG_PATAS_DO_VALE.slug}
        initialAnimals={[ANIMAL_MEL]}
        initialNextCursor="cursor-fail"
        apiBaseUrl={API_BASE}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Carregar mais animais" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar mais animais");
    });
    expect(screen.getByText("Mel")).toBeInTheDocument();
  });
});

describe("OngCatalogPage rate-limit and error states (TC-UC018-09 & E2)", () => {
  it("renders the approved warning alert on HTTP 429 from getPublicAnimals (TC-UC018-09)", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale`, () =>
        HttpResponse.json({ data: ONG_PATAS_DO_VALE }),
      ),
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals`, () =>
        HttpResponse.json(
          { title: "Muitas requisições.", status: 429 },
          { status: 429, headers: { "Content-Type": "application/problem+json" } },
        ),
      ),
    );

    const element = await OngCatalogPage({ params: Promise.resolve({ slug: "patas-do-vale" }) });
    render(element);

    expect(
      screen.getByRole("heading", { level: 1, name: "Animais para adoção" }),
    ).toBeInTheDocument();
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Muitos acessos agora");
    expect(alert).toHaveTextContent("Aguarde 1 minuto e recarregue a página.");
  });

  it("rethrows non-429 API failures to the route error boundary", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale`, () =>
        HttpResponse.json({ data: ONG_PATAS_DO_VALE }),
      ),
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals`, () =>
        HttpResponse.json({ title: "Erro interno", status: 500 }, { status: 500 }),
      ),
    );

    await expect(
      OngCatalogPage({ params: Promise.resolve({ slug: "patas-do-vale" }) }),
    ).rejects.toThrow();
  });

  it("renders the approved C01 danger alert and retry action in OngError", async () => {
    const user = userEvent.setup();
    const reset = vi.fn();

    render(<OngError error={new Error("network")} reset={reset} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Animais para adoção" }),
    ).toBeInTheDocument();
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Não deu para carregar os animais");
    expect(alert).toHaveTextContent("Confira sua conexão.");

    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
