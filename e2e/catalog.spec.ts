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
    // Capa primeiro, com o texto salvo; no máximo 10 fotos
    await expect(page.getByRole("img", { name: "Mel deitada no sofá" })).toHaveAttribute(
      "src",
      /mel-1\.svg$/,
    );
    const thumbs = page.getByRole("button", { name: /^Ver foto/ });
    await expect(thumbs).toHaveCount(9);
    await expect(thumbs.first().locator("img")).toHaveAttribute("src", /mel-2-thumb\.svg$/);

    // Seta anterior dá a volta para a última e rola a faixa até a miniatura
    await page.getByRole("button", { name: "Foto anterior" }).click();
    const lastThumb = page.getByRole("button", { name: "Ver foto 10 de 10 de Mel" });
    await expect(lastThumb).toHaveAttribute("aria-pressed", "true");
    await expect(lastThumb).toBeInViewport({ ratio: 0.9 });
    // Sem texto salvo, o texto alternativo é o nome
    await expect(page.getByRole("img", { name: "Mel", exact: true })).toHaveAttribute(
      "src",
      /mel-10\.svg$/,
    );
    await page.getByRole("button", { name: "Próxima foto" }).click();
    await expect(page.getByRole("img", { name: "Mel deitada no sofá" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Ver foto/, pressed: true })).toHaveCount(0);
    await expect(thumbs.first()).toBeInViewport({ ratio: 0.9 });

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
    await expect(page.getByText("Nenhum animal para adoção agora")).toBeVisible();
    await expect(page.getByText("Volte em alguns dias.")).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: "Apoiar com Pix" })).toHaveCount(
      0,
    );

    const axeEmpty = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeEmpty.violations).toEqual([]);

    await page.goto("/ong-limite");
    await expect(
      page.getByRole("heading", { level: 1, name: "Animais para adoção" }),
    ).toBeVisible();
    const alert = page.getByRole("main").getByRole("alert");
    await expect(alert).toContainText("Muitos acessos agora");
    await expect(alert).toContainText("Aguarde 1 minuto e recarregue a página.");

    const axeRateLimited = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeRateLimited.violations).toEqual([]);
  });
});
