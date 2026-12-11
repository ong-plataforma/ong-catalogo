import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

test.describe("Doação por Pix e campanhas (US-10 e US-11)", () => {
  test("gera QR Code localmente, permite copiar chave/código e exibe campanhas em BRL", async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (
        !url.startsWith("http://localhost:3001") &&
        !url.startsWith("http://127.0.0.1:8010") &&
        !url.startsWith("http://localhost:8000") &&
        !url.startsWith("https://fonts.") &&
        !url.startsWith("data:")
      ) {
        externalRequests.push(url);
      }
    });

    await page.goto("/patas-do-vale/doar");

    await expect(page.getByRole("heading", { level: 1, name: "Doar por Pix" })).toBeVisible();
    await expect(page.getByText(/A doação vai direto para a Patas do Vale/)).toBeVisible();

    const qrSvg = page.getByTestId("pix-qr-svg");
    await expect(qrSvg).toBeVisible();
    await expect(qrSvg).toHaveAttribute(
      "aria-label",
      "QR Code Pix para doação direta à ONG Patas do Vale",
    );

    await expect(page.getByTestId("pix-chave")).toContainText("11.222.333/0001-81");
    await expect(page.getByTestId("pix-copia")).toContainText("br.gov.bcb.pix");

    // Cópia com feedback acessível
    const copy = page.getByRole("button", { name: "Copiar código" });
    await copy.click();
    await expect(page.getByRole("status")).toContainText("Copiado");
    await expect(copy).toBeFocused();

    // Campanhas com valores BRL e barra acessível
    await expect(page.getByRole("heading", { name: "Ração do mês" })).toBeVisible();
    await expect(page.getByText(/750,00 de R\$\s?2\.000,00 \(38%\)/)).toBeVisible();
    const progress = page.getByRole("progressbar", {
      name: "Progresso da campanha Ração do mês",
    });
    await expect(progress).toHaveAttribute("aria-valuenow", "38");

    // Nenhum serviço externo chamado para gerar QR Code
    expect(externalRequests).toEqual([]);

    const axeResults = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeResults.violations).toEqual([]);
  });

  test("mantém o Pix quando só a API de campanhas falha", async ({ page }) => {
    await page.goto("/campanhas-fora/doar");

    await expect(page.getByTestId("pix-qr-svg")).toBeVisible();
    await expect(page.getByText("Não deu para carregar as campanhas")).toBeVisible();
  });

  test("exibe estado vazio claro quando ONG não possui chave Pix nem campanhas", async ({
    page,
  }) => {
    await page.goto("/ong-vazia/doar");

    await expect(page.getByText("Pix ainda não disponível")).toBeVisible();
    await expect(page.getByText("Nenhuma campanha agora")).toBeVisible();
    await expect(page.getByTestId("pix-qr-svg")).toHaveCount(0);

    const axeEmpty = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeEmpty.violations).toEqual([]);
  });

  test("mantém contraste legível na ONG clara (#F59E0B) e isola dados entre patas-do-vale e lar-dos-bigodes", async ({
    page,
  }) => {
    await page.goto("/lar-dos-bigodes/doar");
    await expect(page.getByRole("banner")).toContainText("Lar dos Bigodes");
    await expect(page.getByTestId("pix-chave")).toContainText("99.888.777/0001-66");
    await expect(page.getByTestId("pix-chave")).not.toContainText("11.222.333/0001-81");

    const axeBigodes = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeBigodes.violations).toEqual([]);

    await page.goto("/ong-clara/doar");
    await expect(page.getByRole("heading", { level: 1, name: "Doar por Pix" })).toBeVisible();
    const axeClara = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeClara.violations).toEqual([]);
  });
});
