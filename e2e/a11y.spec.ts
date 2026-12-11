import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

const ROUTES_TO_AUDIT = [
  { path: "/", label: "Início neutro" },
  { path: "/patas-do-vale", label: "Lista Patas do Vale (#0F766E)" },
  { path: "/lar-dos-bigodes", label: "Lista Lar dos Bigodes (#B45309)" },
  { path: "/ong-clara", label: "Lista ONG clara (#F59E0B)" },
  { path: "/ong-vazia", label: "Lista vazia" },
  { path: "/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp", label: "Ficha animal disponível" },
  {
    path: "/patas-do-vale/animais/01m9c8vcg4b8s470e4fb25955j",
    label: "Ficha animal em tratamento sem foto",
  },
  { path: "/ong-clara/animais/01m9c8ve000000000000000001", label: "Ficha animal ONG clara" },
  {
    path: "/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp/interesse",
    label: "Formulário de interesse",
  },
  { path: "/patas-do-vale/doar", label: "Doar Patas do Vale" },
  { path: "/lar-dos-bigodes/doar", label: "Doar Lar dos Bigodes" },
  { path: "/ong-clara/doar", label: "Doar ONG clara sem Pix" },
  { path: "/patas-do-vale/privacidade", label: "Privacidade Patas do Vale" },
  { path: "/ong-inexistente", label: "404 slug inexistente" },
];

test.describe("Auditoria de acessibilidade WCAG 2.2 AA e LBI (issue #6)", () => {
  for (const route of ROUTES_TO_AUDIT) {
    test(`sem violações axe, h1 único, landmarks e sem overflow em ${route.label}`, async ({
      page,
    }) => {
      await page.goto(route.path);
      await page.waitForLoadState("networkidle");

      // Um único <h1> visível e landmarks essenciais presentes
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);

      // Sem overflow horizontal (especialmente crítico em 390px)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      // Auditoria axe-core completa (WCAG 2.0/2.1/2.2 A e AA)
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test("skip link funciona via teclado, alvos de toque >= 44px e campo isca oculto da árvore acessível", async ({
    page,
  }) => {
    await page.goto("/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp");

    // Primeiro Tab ativa o skip link e Enter move foco para #conteudo
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Pular para o conteúdo" });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#conteudo")).toBeFocused();

    // Alvos mínimos de toque/clique >= 44px nos controles principais
    const targets = [
      page.getByRole("banner").getByRole("link", { name: "Doar", exact: true }),
      page.getByRole("contentinfo").getByRole("link", { name: "Animais", exact: true }),
      page.getByRole("link", { name: "Quero adotar" }),
    ];
    for (const target of targets) {
      const box = await target.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }

    // Galeria operável por teclado (setas)
    const firstThumb = page.getByRole("button", { name: "Ver foto 2 de 10 de Mel" });
    const secondThumb = page.getByRole("button", { name: "Ver foto 3 de 10 de Mel" });
    await firstThumb.focus();
    await page.keyboard.press("ArrowRight");
    await expect(secondThumb).toBeFocused();
    await expect(secondThumb).toHaveAttribute("aria-pressed", "true");

    // Campo isca (honeypot) inacessível a teclado e leitores de tela
    await page.goto("/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp/interesse");
    const submit = await page.getByRole("button", { name: "Enviar interesse" }).boundingBox();
    expect(submit!.height).toBeGreaterThanOrEqual(44);
    const honeypot = page.locator('input[name="website"]');
    await expect(honeypot).toHaveAttribute("tabindex", "-1");
    await expect(honeypot.locator("xpath=..")).toHaveAttribute("aria-hidden", "true");
  });

  test("sem violações axe no modo escuro nas rotas principais e com cores distintas de ONG", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    const darkRoutes = [
      "/",
      "/patas-do-vale",
      "/lar-dos-bigodes",
      "/ong-clara",
      "/ong-vazia",
      "/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp",
      "/patas-do-vale/animais/01m9c8vcg4b8s470e4fb25955j",
      "/ong-clara/animais/01m9c8ve000000000000000001",
      "/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp/interesse",
      "/patas-do-vale/doar",
      "/ong-clara/doar",
      "/patas-do-vale/privacidade",
      "/ong-inexistente",
    ];

    for (const routePath of darkRoutes) {
      await page.goto(routePath);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations, `Dark mode axe violations on ${routePath}`).toEqual([]);
    }
  });

  test("mantém conformidade axe nos estados de erro de validação do formulário e prefers-reduced-motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp/interesse");

    await page.getByRole("button", { name: "Enviar interesse" }).click();
    await expect(page.getByLabel("Nome")).toHaveAttribute("aria-invalid", "true");

    const axeErrors = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeErrors.violations).toEqual([]);
  });

  test("mantém contraste WCAG AA em botão accent sob :hover para cor intermediária (#B45309) e clara (#F59E0B)", async ({
    page,
  }) => {
    await page.goto("/lar-dos-bigodes/animais/01m9c8vd6kx9366zjct77svqrq");
    const cta = page.getByRole("link", { name: /Quero adotar/i });
    await cta.hover();
    const axeBigodesHover = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeBigodesHover.violations).toEqual([]);

    await page.goto("/ong-clara/animais/01m9c8ve000000000000000001");
    const ctaClara = page.getByRole("link", { name: /Quero adotar/i });
    await ctaClara.hover();
    const axeClaraHover = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeClaraHover.violations).toEqual([]);
  });
});
