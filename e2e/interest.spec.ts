import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

test.describe("Formulário de interesse (US-07 e LGPD)", () => {
  test("envia interesse direto do navegador para a API, trata 422/429 e não vaza dados pessoais", async ({
    page,
  }) => {
    const consoleMessages: string[] = [];
    page.on("console", (msg) => consoleMessages.push(msg.text()));

    let interestPostUrl = "";
    page.on("request", (req) => {
      if (req.method() === "POST" && req.url().includes("/interest")) {
        interestPostUrl = req.url();
      }
    });

    await page.goto("/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp");
    await page.getByRole("link", { name: "Quero adotar" }).click();
    await expect(page).toHaveURL(/\/animais\/01m9c8vcew0eq46m232nz5pzcp\/interesse$/);
    await expect(page.getByRole("heading", { level: 1, name: "Quero adotar o Mel" })).toBeVisible();

    const formSection = page.getByRole("main");

    // 1. Validação client-side + foco no primeiro erro
    await formSection.getByRole("button", { name: "Enviar interesse" }).click();
    await expect(formSection.getByRole("alert")).toContainText("Confira 4 campos");
    await expect(page.getByLabel("Nome")).toBeFocused();

    // 2. Erro 422 do servidor
    await page.getByLabel("Nome").fill("INVALID_PHONE");
    await page.getByLabel("Telefone com WhatsApp").fill("(41) 99876-5432");
    await page.getByLabel("Tenho 18 anos ou mais").check();
    await page.getByRole("checkbox", { name: "Li o aviso de privacidade" }).check();
    await formSection.getByRole("button", { name: "Enviar interesse" }).click();
    await expect(page.getByText("Erro: Informe um telefone válido com DDD.")).toBeVisible();
    await expect(page.getByLabel("Telefone com WhatsApp")).toBeFocused();

    // 3. Erro 429 preserva dados preenchidos
    await page.getByLabel("Nome").fill("RATE_LIMIT");
    await formSection.getByRole("button", { name: "Enviar interesse" }).click();
    await expect(formSection.getByRole("alert")).toContainText("Muitos envios agora");
    await expect(page.getByLabel("Telefone com WhatsApp")).toHaveValue("(41) 99876-5432");

    // 4. Sucesso 201 direto para a API (não para localhost:3001)
    await page.getByLabel("Nome").fill("Mariana Souza");
    await formSection.getByRole("button", { name: "Enviar interesse" }).click();

    const whatsappLink = page.getByRole("link", { name: "Abrir conversa no WhatsApp" });
    await expect(whatsappLink).toBeVisible();
    await expect(whatsappLink).toHaveAttribute("href", /^https:\/\/wa\.me\/5541999990001/);

    // Garante que POST saiu direto do navegador para a API, não via proxy do Next.js
    expect(interestPostUrl).toContain("/api/v1/public/patas-do-vale/animals/");
    expect(interestPostUrl).not.toContain("localhost:3001");

    // Garante zero dado pessoal em URL, storage ou console
    expect(page.url()).not.toContain("Mariana");
    expect(page.url()).not.toContain("99876");
    const storageCount = await page.evaluate(
      () => window.localStorage.length + window.sessionStorage.length,
    );
    expect(storageCount).toBe(0);
    expect(consoleMessages.join(" ")).not.toContain("Mariana");
    expect(consoleMessages.join(" ")).not.toContain("99876");

    const axeSuccess = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axeSuccess.violations).toEqual([]);
  });

  test("ONG sem WhatsApp: confirmação sem botão", async ({ page }) => {
    await page.goto("/ong-clara/animais/01m9c8ve000000000000000001/interesse");
    await page.getByLabel("Nome").fill("Maria Exemplo");
    await page.getByLabel("Telefone com WhatsApp").fill("(41) 90000-0000");
    await page.getByLabel("Tenho 18 anos ou mais").check();
    await page.getByRole("checkbox", { name: "Li o aviso de privacidade" }).check();
    await page.getByRole("button", { name: "Enviar interesse" }).click();

    const status = page.getByRole("main").getByRole("status");
    await expect(status).toContainText(
      "A ONG recebeu seu contato e vai falar com você pelo telefone informado.",
    );
    await expect(status.getByRole("link")).toHaveCount(0);
    await expect(status.getByRole("button")).toHaveCount(0);
    expect(page.url()).not.toContain("Maria");

    const axe = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(axe.violations).toEqual([]);
  });
});
