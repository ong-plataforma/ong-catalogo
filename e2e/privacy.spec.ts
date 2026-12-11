import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

test.describe("Aviso de privacidade (LGPD)", () => {
  test("apresenta controladora, operadora, prazo de 12 meses e canais de contato", async ({
    page,
  }) => {
    await page.goto("/patas-do-vale/privacidade");

    await expect(
      page.getByRole("heading", { level: 1, name: "Aviso de privacidade" }),
    ).toBeVisible();
    await expect(page.getByText("Versão do aviso: 2026-12-08")).toBeVisible();
    await expect(page.getByText(/Patas do Vale atua como controladora/i)).toBeVisible();
    await expect(page.getByText(/Plataforma de Adoção atua como operadora/i)).toBeVisible();
    await expect(page.getByText(/12\s+meses sem nenhuma atualização do pedido/i)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "privacidade@patas-do-vale.example" }),
    ).toBeVisible();

    const axeResults = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeResults.violations).toEqual([]);
  });
});
