import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

test.describe("Catálogo por ONG e ficha do animal (US-06)", () => {
  test("exibe marca, animais e paginação por cursor de patas-do-vale isolada de lar-dos-bigodes", async ({
    page,
  }) => {
    await page.goto("/patas-do-vale");

    await expect(page.getByRole("banner")).toContainText("Patas do Vale");
    await expect(
      page.getByRole("heading", { level: 1, name: "Animais para adoção" }),
    ).toBeVisible();
    await expect(page.getByText("Mel")).toBeVisible();
    await expect(page.getByText("Thor")).toBeVisible();
    // Isolamento: animais de lar-dos-bigodes não aparecem aqui
    await expect(page.getByText("Frida")).not.toBeVisible();

    const loadMore = page.getByRole("button", { name: "Carregar mais animais" });
    await expect(loadMore).toBeVisible();
    await loadMore.click();
    await expect(page.getByText("Nina")).toBeVisible();
    await expect(loadMore).not.toBeVisible();

    const axeResults = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeResults.violations).toEqual([]);

    // Segunda ONG com cor distinta e animais próprios
    await page.goto("/lar-dos-bigodes");
    await expect(page.getByRole("banner")).toContainText("Lar dos Bigodes");
    await expect(page.getByText("Frida")).toBeVisible();
    await expect(page.getByText("Mel")).not.toBeVisible();

    const axeBigodes = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeBigodes.violations).toEqual([]);
  });

  test("abre ficha do animal, alterna fotos na galeria e retorna 404 para animal de outra ONG", async ({
    page,
  }) => {
    await page.goto("/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp");

    await expect(page.getByRole("heading", { level: 1, name: "Mel" })).toBeVisible();
    await expect(page.getByText("Disponível")).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Foto 1 de 2 de Mel, cão macho de porte pequeno" }),
    ).toBeVisible();

    const secondThumb = page.getByRole("button", { name: "Ver foto 2 de 2 de Mel" });
    await secondThumb.click();
    await expect(secondThumb).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("img", { name: "Foto 2 de 2 de Mel, cão macho de porte pequeno" }),
    ).toBeVisible();

    const axeDetail = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeDetail.violations).toEqual([]);

    // Animal pertencente a lar-dos-bigodes acessado sob patas-do-vale -> 404
    const crossRes = await page.goto("/patas-do-vale/animais/01m9c8vd6kx9366zjct77svqrq");
    expect(crossRes?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "Animal não encontrado" }),
    ).toBeVisible();
    await expect(page.getByText("Frida")).not.toBeVisible();
  });

  test("exibe 404 para slug inexistente e estado vazio para ONG sem animais", async ({ page }) => {
    const missingRes = await page.goto("/ong-que-nao-existe");
    expect(missingRes?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "Página não encontrada" }),
    ).toBeVisible();

    await page.goto("/ong-vazia");
    await expect(
      page.getByRole("heading", { level: 2, name: "Nenhum animal disponível no momento" }),
    ).toBeVisible();
    await expect(
      page.getByRole("main").getByRole("link", { name: "Apoiar com Pix" }),
    ).toHaveAttribute("href", "/ong-vazia/doar");
  });
});
