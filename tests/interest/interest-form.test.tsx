import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { server } from "../mocks/server";
import { ANIMAL_MEL, ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import { InterestForm } from "@/components/interest/interest-form";

const API_BASE = "http://localhost:8000";

function renderForm() {
  return render(
    <InterestForm
      slug={ONG_PATAS_DO_VALE.slug}
      ongNome={ONG_PATAS_DO_VALE.nome}
      avisoVersao={ONG_PATAS_DO_VALE.aviso_versao}
      animalId={ANIMAL_MEL.id}
      animalNome={ANIMAL_MEL.nome}
      apiBaseUrl={API_BASE}
    />,
  );
}

describe("InterestForm component (US-07 & LGPD)", () => {
  it("blocks submission without required fields, 18+ confirmation, and privacy notice, focusing the first error", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Enviar interesse e ir para o WhatsApp" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Confira os campos destacados abaixo");
    const nomeInput = screen.getByLabelText("Nome completo");
    expect(nomeInput).toHaveAttribute("aria-invalid", "true");
    expect(nomeInput).toHaveFocus();
    expect(screen.getByText("Informe seu nome completo.")).toBeInTheDocument();
    expect(
      screen.getByText("É necessário confirmar que você tem 18 anos ou mais para adotar."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("É necessário confirmar que leu e está ciente do aviso de privacidade."),
    ).toBeInTheDocument();
  });

  it("keeps honeypot hidden from assistive tech and keyboard navigation", () => {
    const { container } = renderForm();
    const honeypotInput = container.querySelector('input[name="site"]');
    expect(honeypotInput).not.toBeNull();
    expect(honeypotInput).toHaveAttribute("tabindex", "-1");
    expect(honeypotInput?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it("submits directly to API with aviso_versao and empty site, shows WhatsApp link, and leaks zero PII", async () => {
    const user = userEvent.setup();
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    let sentPayload: unknown = null;
    server.use(
      http.post(
        `${API_BASE}/api/v1/public/patas-do-vale/animals/${ANIMAL_MEL.id}/interest`,
        async ({ request }) => {
          sentPayload = await request.json();
          return HttpResponse.json(
            { data: { whatsapp_url: "https://wa.me/5541999990001?text=Interesse+em+Mel" } },
            { status: 201 },
          );
        },
      ),
    );

    renderForm();

    await user.type(screen.getByLabelText("Nome completo"), "Mariana Souza");
    await user.type(screen.getByLabelText("Telefone com DDD (WhatsApp)"), "(41) 99876-5432");
    await user.click(screen.getByLabelText("Confirmo que tenho 18 anos ou mais."));
    await user.click(screen.getByRole("checkbox", { name: /Li e estou ciente do/i }));

    await user.click(screen.getByRole("button", { name: "Enviar interesse e ir para o WhatsApp" }));

    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "Abrir conversa no WhatsApp da ONG" }),
      ).toHaveAttribute("href", "https://wa.me/5541999990001?text=Interesse+em+Mel");
    });

    expect(sentPayload).toEqual({
      nome: "Mariana Souza",
      telefone: "(41) 99876-5432",
      maior_de_idade: true,
      aviso_versao: "2026-12-08",
      site: "",
    });

    // Privacy assertions: zero PII in URL, storage, or console
    expect(window.location.href).not.toContain("Mariana");
    expect(window.location.href).not.toContain("99876");
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
    for (const call of [...logSpy.mock.calls, ...errorSpy.mock.calls]) {
      const serialized = JSON.stringify(call);
      expect(serialized).not.toContain("Mariana");
      expect(serialized).not.toContain("99876");
    }

    logSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it("maps 422 server validation errors to individual fields", async () => {
    const user = userEvent.setup();
    server.use(
      http.post(`${API_BASE}/api/v1/public/patas-do-vale/animals/${ANIMAL_MEL.id}/interest`, () =>
        HttpResponse.json(
          {
            title: "Erro de validação.",
            status: 422,
            errors: {
              telefone: ["Informe um número de telefone brasileiro válido."],
            },
          },
          { status: 422, headers: { "Content-Type": "application/problem+json" } },
        ),
      ),
    );

    renderForm();

    await user.type(screen.getByLabelText("Nome completo"), "Mariana Souza");
    await user.type(screen.getByLabelText("Telefone com DDD (WhatsApp)"), "(41) 99876-5432");
    await user.click(screen.getByLabelText("Confirmo que tenho 18 anos ou mais."));
    await user.click(screen.getByRole("checkbox", { name: /Li e estou ciente do/i }));
    await user.click(screen.getByRole("button", { name: "Enviar interesse e ir para o WhatsApp" }));

    await waitFor(() => {
      expect(
        screen.getByText("Informe um número de telefone brasileiro válido."),
      ).toBeInTheDocument();
    });
    expect(screen.getByLabelText("Telefone com DDD (WhatsApp)")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Telefone com DDD (WhatsApp)")).toHaveFocus();
  });

  it("shows 429 rate-limit guidance without clearing the user's input", async () => {
    const user = userEvent.setup();
    server.use(
      http.post(`${API_BASE}/api/v1/public/patas-do-vale/animals/${ANIMAL_MEL.id}/interest`, () =>
        HttpResponse.json(
          { title: "Muitas tentativas.", status: 429 },
          { status: 429, headers: { "Content-Type": "application/problem+json" } },
        ),
      ),
    );

    renderForm();

    await user.type(screen.getByLabelText("Nome completo"), "Mariana Souza");
    await user.type(screen.getByLabelText("Telefone com DDD (WhatsApp)"), "(41) 99876-5432");
    await user.click(screen.getByLabelText("Confirmo que tenho 18 anos ou mais."));
    await user.click(screen.getByRole("checkbox", { name: /Li e estou ciente do/i }));
    await user.click(screen.getByRole("button", { name: "Enviar interesse e ir para o WhatsApp" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Muitos envios em pouco tempo");
    });
    expect(screen.getByLabelText("Nome completo")).toHaveValue("Mariana Souza");
    expect(screen.getByLabelText("Telefone com DDD (WhatsApp)")).toHaveValue("(41) 99876-5432");
    expect(screen.getByRole("button", { name: "Tentar enviar novamente" })).toBeInTheDocument();
  });
});
