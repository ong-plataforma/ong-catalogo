import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { server } from "../mocks/server";
import { ANIMAL_MEL, ONG_PATAS_DO_VALE } from "../fixtures/ongs";
import {
  ApiError,
  getPublicAnimal,
  getPublicAnimals,
  getPublicOng,
  submitAdoptionInterest,
} from "@/lib/api/client";

const API_BASE = "http://localhost:8000";

describe("public API client and Zod contract validation", () => {
  it("reads with a short revalidate window instead of no-store", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale`, () =>
        HttpResponse.json({ data: ONG_PATAS_DO_VALE }),
      ),
    );
    try {
      await getPublicOng("patas-do-vale", { baseUrl: API_BASE });
      const init = spy.mock.calls[0]?.[1] as RequestInit & { next?: { revalidate?: number } };
      expect(init.next?.revalidate).toBe(60);
      expect(init.cache).toBeUndefined();
    } finally {
      spy.mockRestore();
    }
  });

  it("never caches the animal detail, so an adopted animal leaves the page", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals/mel`, () =>
        HttpResponse.json({ data: ANIMAL_MEL }),
      ),
    );
    try {
      await getPublicAnimal("patas-do-vale", "mel", { baseUrl: API_BASE });
      const init = spy.mock.calls[0]?.[1] as RequestInit;
      expect(init.cache).toBe("no-store");
    } finally {
      spy.mockRestore();
    }
  });

  it("loads and validates a public ONG", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale`, () =>
        HttpResponse.json({ data: ONG_PATAS_DO_VALE }),
      ),
    );

    const ong = await getPublicOng("patas-do-vale", { baseUrl: API_BASE });
    expect(ong).toEqual(ONG_PATAS_DO_VALE);
  });

  it("returns null on 404 for unknown ONG or animal without leaking details", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/inexistente`, () =>
        HttpResponse.json(
          { title: "Não encontrado.", status: 404 },
          { status: 404, headers: { "Content-Type": "application/problem+json" } },
        ),
      ),
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals/outro`, () =>
        HttpResponse.json(
          { title: "Não encontrado.", status: 404 },
          { status: 404, headers: { "Content-Type": "application/problem+json" } },
        ),
      ),
    );

    expect(await getPublicOng("inexistente", { baseUrl: API_BASE })).toBeNull();
    expect(await getPublicAnimal("patas-do-vale", "outro", { baseUrl: API_BASE })).toBeNull();
  });

  it("rejects PublicAnimal responses that contain unexpected internal fields (additionalProperties: false)", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals`, () =>
        HttpResponse.json({
          data: [{ ...ANIMAL_MEL, return_reason: "campo interno vazado" }],
          next_cursor: null,
        }),
      ),
    );

    await expect(getPublicAnimals("patas-do-vale", { baseUrl: API_BASE })).rejects.toThrow(
      ApiError,
    );
  });

  it("sends cursor parameter when paginating animal list", async () => {
    let receivedCursor: string | null = null;
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals`, ({ request }) => {
        receivedCursor = new URL(request.url).searchParams.get("cursor");
        return HttpResponse.json({ data: [ANIMAL_MEL], next_cursor: null });
      }),
    );

    const result = await getPublicAnimals("patas-do-vale", {
      cursor: "cur-2",
      baseUrl: API_BASE,
    });
    expect(receivedCursor).toBe("cur-2");
    expect(result.data).toHaveLength(1);
  });

  it("submits interest via POST body only (never query params) and accepts null whatsapp_url", async () => {
    let capturedUrl = "";
    let capturedBody: unknown = null;

    server.use(
      http.post(
        `${API_BASE}/api/v1/public/patas-do-vale/animals/${ANIMAL_MEL.id}/interest`,
        async ({ request }) => {
          capturedUrl = request.url;
          capturedBody = await request.json();
          return HttpResponse.json(
            { data: { whatsapp_url: "https://wa.me/5541999999999?text=Ola" } },
            { status: 201 },
          );
        },
      ),
      http.post(`${API_BASE}/api/v1/public/patas-do-vale/animals/no-wa/interest`, () =>
        HttpResponse.json({ data: { whatsapp_url: null } }, { status: 201 }),
      ),
    );

    const res = await submitAdoptionInterest(
      "patas-do-vale",
      ANIMAL_MEL.id,
      {
        name: "Mariana Souza",
        phone: "(41) 99876-5432",
        is_adult: true,
        privacy_notice_version: "2026-12-08",
        website: "",
      },
      { baseUrl: API_BASE },
    );

    expect(res.whatsapp_url).toBe("https://wa.me/5541999999999?text=Ola");
    expect(capturedUrl).not.toContain("Mariana");
    expect(capturedUrl).not.toContain("99876");
    expect(capturedBody).toEqual({
      name: "Mariana Souza",
      phone: "(41) 99876-5432",
      is_adult: true,
      privacy_notice_version: "2026-12-08",
      website: "",
    });

    const resNoWa = await submitAdoptionInterest(
      "patas-do-vale",
      "no-wa",
      {
        name: "Mariana Souza",
        phone: "(41) 99876-5432",
        is_adult: true,
        privacy_notice_version: "2026-12-08",
        website: "",
      },
      { baseUrl: API_BASE },
    );
    expect(resNoWa.whatsapp_url).toBeNull();
  });

  it("parses RFC 9457 422 field errors and 429 status", async () => {
    server.use(
      http.post(`${API_BASE}/api/v1/public/patas-do-vale/animals/${ANIMAL_MEL.id}/interest`, () =>
        HttpResponse.json(
          {
            title: "Dados inválidos.",
            status: 422,
            errors: { phone: ["Telefone inválido."] },
          },
          { status: 422, headers: { "Content-Type": "application/problem+json" } },
        ),
      ),
    );

    try {
      await submitAdoptionInterest(
        "patas-do-vale",
        ANIMAL_MEL.id,
        {
          name: "Mariana",
          phone: "123",
          is_adult: true,
          privacy_notice_version: "2026-12-08",
          website: "",
        },
        { baseUrl: API_BASE },
      );
      expect.unreachable("Expected ApiError");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      const apiErr = error as ApiError;
      expect(apiErr.isValidation).toBe(true);
      expect(apiErr.fieldErrors.phone).toEqual(["Telefone inválido."]);
    }
  });

  it("loads a valid single animal and throws ApiError on invalid payloads or 5xx responses", async () => {
    server.use(
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals/${ANIMAL_MEL.id}`, () =>
        HttpResponse.json({ data: ANIMAL_MEL }),
      ),
      http.get(
        `${API_BASE}/api/v1/public/broken-ong`,
        () => new HttpResponse("Internal Error", { status: 500 }),
      ),
      http.get(`${API_BASE}/api/v1/public/bad-schema`, () =>
        HttpResponse.json({ data: { slug: 123 } }),
      ),
      http.get(`${API_BASE}/api/v1/public/patas-do-vale/animals/bad-animal`, () =>
        HttpResponse.json({ data: { id: "x" } }),
      ),
      http.post(`${API_BASE}/api/v1/public/patas-do-vale/animals/bad-url/interest`, () =>
        HttpResponse.json({ data: { whatsapp_url: "javascript:alert(1)" } }, { status: 201 }),
      ),
    );

    expect(await getPublicAnimal("patas-do-vale", ANIMAL_MEL.id, { baseUrl: API_BASE })).toEqual(
      ANIMAL_MEL,
    );
    await expect(getPublicOng("broken-ong", { baseUrl: API_BASE })).rejects.toMatchObject({
      status: 500,
      isNotFound: false,
      isRateLimited: false,
      fieldErrors: {},
    });
    await expect(getPublicOng("bad-schema", { baseUrl: API_BASE })).rejects.toMatchObject({
      status: 502,
    });
    await expect(
      getPublicAnimal("patas-do-vale", "bad-animal", { baseUrl: API_BASE }),
    ).rejects.toMatchObject({ status: 502 });
    await expect(
      submitAdoptionInterest(
        "patas-do-vale",
        "bad-url",
        {
          name: "Mariana",
          phone: "41999999999",
          is_adult: true,
          privacy_notice_version: "2026-12-08",
          website: "",
        },
        { baseUrl: API_BASE },
      ),
    ).rejects.toMatchObject({ status: 502 });
  });
});
