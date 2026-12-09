import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../mocks/server";
import { ANIMAL_MEL, ANIMAL_THOR, ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import { AnimalList } from "@/components/catalog/animal-list";

const API_BASE = "http://localhost:8000";

describe("AnimalList component", () => {
  it("renders animals with formatted metadata and loads the next page by cursor", async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals`, ({ request }) => {
        const cursor = new URL(request.url).searchParams.get("cursor");
        expect(cursor).toBe("cursor-page-2");
        return HttpResponse.json({
          data: [ANIMAL_THOR],
          next_cursor: null,
        });
      }),
    );

    render(
      <AnimalList
        slug={ONG_PATAS_DO_VALE.slug}
        ongNome={ONG_PATAS_DO_VALE.nome}
        initialAnimals={[ANIMAL_MEL]}
        initialNextCursor="cursor-page-2"
        apiBaseUrl={API_BASE}
      />,
    );

    expect(screen.getByRole("heading", { name: "Animais para adoção" })).toBeInTheDocument();
    expect(screen.getByText("Mel")).toBeInTheDocument();
    expect(screen.getByText("Cão · Macho · Porte pequeno · 1 ano(s)")).toBeInTheDocument();
    expect(screen.getByText("Disponível")).toBeInTheDocument();

    const loadMoreBtn = screen.getByRole("button", { name: "Carregar mais animais" });
    await user.click(loadMoreBtn);

    await waitFor(() => {
      expect(screen.getByText("Thor")).toBeInTheDocument();
    });
    expect(screen.getByText("Em tratamento")).toBeInTheDocument();
    expect(screen.getByText("2 animais publicados")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Carregar mais animais" })).not.toBeInTheDocument();
  });

  it("renders an actionable empty state linking to /{slug}/doar when there are no animals", () => {
    render(
      <AnimalList
        slug={ONG_PATAS_DO_VALE.slug}
        ongNome={ONG_PATAS_DO_VALE.nome}
        initialAnimals={[]}
        initialNextCursor={null}
        apiBaseUrl={API_BASE}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Nenhum animal disponível no momento" }),
    ).toBeInTheDocument();
    const donateLink = screen.getByRole("link", { name: "Apoiar com Pix" });
    expect(donateLink).toHaveAttribute("href", "/patas-do-vale/doar");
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
        ongNome={ONG_PATAS_DO_VALE.nome}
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
