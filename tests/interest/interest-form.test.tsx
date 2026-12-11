import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { server } from "../mocks/server";
import { ANIMAL_MEL, ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import { InterestForm } from "@/components/interest/interest-form";

const API_BASE = "http://localhost:8000";
const INTEREST_URL = `${API_BASE}/api/v1/public/patas-do-vale/animals/${ANIMAL_MEL.id}/interest`;

function renderForm() {
  return render(
    <InterestForm
      slug={ONG_PATAS_DO_VALE.slug}
      privacyNoticeVersion={ONG_PATAS_DO_VALE.privacy_notice_version}
      animalId={ANIMAL_MEL.id}
      animalName={ANIMAL_MEL.name}
      apiBaseUrl={API_BASE}
    />,
  );
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Nome"), "Mariana Souza");
  await user.type(screen.getByLabelText("Telefone com WhatsApp"), "(41) 99876-5432");
  await user.click(screen.getByLabelText("Tenho 18 anos ou mais"));
  await user.click(screen.getByRole("checkbox", { name: "Li o aviso de privacidade" }));
  await user.click(screen.getByRole("button", { name: "Enviar interesse" }));
}

describe("InterestForm component (US-07 & LGPD)", () => {
  it("blocks submission without required fields, 18+ confirmation, and privacy notice, focusing the first error", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Enviar interesse" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Confira 4 campos");
    const nameInput = screen.getByLabelText("Nome");
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveFocus();
    expect(screen.getByText("Erro: informe seu nome.")).toBeInTheDocument();
    expect(screen.getByText("Erro: confirme que você tem 18 anos ou mais.")).toBeInTheDocument();
    expect(screen.getByText("Erro: confirme que leu o aviso de privacidade.")).toBeInTheDocument();
  });

  it("keeps honeypot hidden from assistive tech and keyboard navigation", () => {
    const { container } = renderForm();
    const honeypotInput = container.querySelector('input[name="website"]');
    expect(honeypotInput).not.toBeNull();
    expect(honeypotInput).toHaveAttribute("tabindex", "-1");
    expect(honeypotInput?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it("submits directly to API with privacy_notice_version and empty website, shows WhatsApp link, and leaks zero PII", async () => {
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

    await user.type(screen.getByLabelText("Nome"), "Mariana Souza");
    await user.type(screen.getByLabelText("Telefone com WhatsApp"), "(41) 99876-5432");
    await user.click(screen.getByLabelText("Tenho 18 anos ou mais"));
    await user.click(screen.getByRole("checkbox", { name: "Li o aviso de privacidade" }));

    await user.click(screen.getByRole("button", { name: "Enviar interesse" }));

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "Abrir conversa no WhatsApp" })).toHaveAttribute(
        "href",
        "https://wa.me/5541999990001?text=Interesse+em+Mel",
      );
    });

    expect(sentPayload).toEqual({
      name: "Mariana Souza",
      phone: "(41) 99876-5432",
      is_adult: true,
      privacy_notice_version: "2026-12-08",
      website: "",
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

  it("confirms without any button or link when the ONG has no WhatsApp (null whatsapp_url)", async () => {
    const user = userEvent.setup();
    server.use(
      http.post(INTEREST_URL, () =>
        HttpResponse.json({ data: { whatsapp_url: null } }, { status: 201 }),
      ),
    );

    renderForm();
    await fillAndSubmit(user);

    await waitFor(() => {
      expect(
        screen.getByText("A ONG recebeu seu contato e vai falar com você pelo telefone informado."),
      ).toBeInTheDocument();
    });
    expect(screen.getByRole("status")).toHaveFocus();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("replaces the form with the unavailable state on 404", async () => {
    const user = userEvent.setup();
    server.use(
      http.post(INTEREST_URL, () =>
        HttpResponse.json({ title: "x", status: 404 }, { status: 404 }),
      ),
    );

    renderForm();
    await fillAndSubmit(user);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Mel não está mais disponível");
    });
    expect(screen.getByRole("link", { name: "Todos os animais" })).toHaveAttribute(
      "href",
      "/patas-do-vale",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  // 409 no envio só significa ONG sem e-mail de privacidade: o animal continua disponível
  it("shows the send error, not unavailable, on 409 and scrolls the alert into view", async () => {
    const user = userEvent.setup();
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;
    server.use(
      http.post(INTEREST_URL, () =>
        HttpResponse.json({ title: "x", status: 409 }, { status: 409 }),
      ),
    );

    renderForm();
    await fillAndSubmit(user);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Não deu para enviar");
    });
    expect(scrollSpy).toHaveBeenCalledWith({ block: "nearest" });
    expect(screen.getByLabelText("Nome")).toHaveValue("Mariana Souza");
    expect(screen.queryByText(/não está mais disponível/)).not.toBeInTheDocument();
  });

  it("keeps the typed data on server failure", async () => {
    const user = userEvent.setup();
    server.use(http.post(INTEREST_URL, () => new HttpResponse(null, { status: 500 })));

    renderForm();
    await fillAndSubmit(user);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Não deu para enviar");
    });
    expect(screen.getByLabelText("Nome")).toHaveValue("Mariana Souza");
  });

  it("keeps the accent button styling with aria-busy while submitting", async () => {
    const user = userEvent.setup();
    let resolveSubmit!: () => void;
    const submitGate = new Promise<void>((resolve) => {
      resolveSubmit = resolve;
    });

    server.use(
      http.post(INTEREST_URL, async () => {
        await submitGate;
        return HttpResponse.json({ data: { whatsapp_url: null } }, { status: 201 });
      }),
    );

    renderForm();
    await fillAndSubmit(user);

    const submitButton = screen.getByRole("button", { name: "Enviando..." });
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveAttribute("aria-busy", "true");
    expect(submitButton).toHaveClass("bg-[var(--ong-accent)]");
    expect(submitButton).not.toHaveClass("disabled:bg-[var(--disabled-bg)]");

    resolveSubmit();
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Pedido enviado");
    });
  });

  it("uses method=post so a pre-hydration submit never puts personal data in the URL", () => {
    const { container } = renderForm();
    expect(container.querySelector("form")).toHaveAttribute("method", "post");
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
              phone: ["Informe um número de telefone brasileiro válido."],
            },
          },
          { status: 422, headers: { "Content-Type": "application/problem+json" } },
        ),
      ),
    );

    renderForm();

    await user.type(screen.getByLabelText("Nome"), "Mariana Souza");
    await user.type(screen.getByLabelText("Telefone com WhatsApp"), "(41) 99876-5432");
    await user.click(screen.getByLabelText("Tenho 18 anos ou mais"));
    await user.click(screen.getByRole("checkbox", { name: "Li o aviso de privacidade" }));
    await user.click(screen.getByRole("button", { name: "Enviar interesse" }));

    await waitFor(() => {
      expect(
        screen.getByText("Erro: Informe um número de telefone brasileiro válido."),
      ).toBeInTheDocument();
    });
    expect(screen.getByLabelText("Telefone com WhatsApp")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Telefone com WhatsApp")).toHaveFocus();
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

    await user.type(screen.getByLabelText("Nome"), "Mariana Souza");
    await user.type(screen.getByLabelText("Telefone com WhatsApp"), "(41) 99876-5432");
    await user.click(screen.getByLabelText("Tenho 18 anos ou mais"));
    await user.click(screen.getByRole("checkbox", { name: "Li o aviso de privacidade" }));
    await user.click(screen.getByRole("button", { name: "Enviar interesse" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Muitos envios agora");
    });
    expect(screen.getByLabelText("Nome")).toHaveValue("Mariana Souza");
    expect(screen.getByLabelText("Telefone com WhatsApp")).toHaveValue("(41) 99876-5432");
    expect(screen.getByRole("button", { name: "Enviar interesse" })).toBeInTheDocument();
  });
});
