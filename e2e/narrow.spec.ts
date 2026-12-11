import { expect, test } from "@playwright/test";

const MEL = "/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp";

test.describe("Telefone de 320 px", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  test.skip(({ isMobile }) => isMobile, "viewport próprio, roda uma vez no desktop");

  test("nenhuma tela tem rolagem horizontal e o cabeçalho mostra só Doar", async ({ page }) => {
    for (const path of [
      "/patas-do-vale",
      MEL,
      `${MEL}/interesse`,
      "/patas-do-vale/doar",
      "/patas-do-vale/privacidade",
    ]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(1);
      await expect(page.getByRole("banner").getByRole("link", { name: "Doar" })).toBeVisible();
      await expect(page.getByRole("banner").getByRole("link", { name: "Animais" })).toBeHidden();
    }
  });

  test("após um 429 o cabeçalho fixo não cobre o título do aviso", async ({ page }) => {
    await page.goto(`${MEL}/interesse`);
    await page.getByLabel("Nome").fill("RATE_LIMIT");
    await page.getByLabel("Telefone com WhatsApp").fill("(41) 99999-0000");
    await page.getByLabel("Tenho 18 anos ou mais").check();
    await page.getByLabel("Li o aviso de privacidade").check();
    // posição em que o botão está visível e o topo do formulário (onde nasce o aviso) fica
    // sob o cabeçalho
    await page.evaluate(() => window.scrollTo({ top: 240, behavior: "instant" }));
    await page.getByRole("button", { name: "Enviar interesse" }).click();

    const title = page.getByText("Muitos envios agora");
    await expect(title).toBeInViewport({ ratio: 1 });
    const header = (await page.getByRole("banner").boundingBox())!;
    expect((await title.boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
  });

  test("após um 409 o cabeçalho fixo não cobre o aviso de erro de envio", async ({ page }) => {
    await page.goto(`${MEL}/interesse`);
    await page.getByLabel("Nome").fill("CONFLICT_409");
    await page.getByLabel("Telefone com WhatsApp").fill("(41) 99999-0000");
    await page.getByLabel("Tenho 18 anos ou mais").check();
    await page.getByLabel("Li o aviso de privacidade").check();
    await page.evaluate(() => window.scrollTo({ top: 240, behavior: "instant" }));
    await page.getByRole("button", { name: "Enviar interesse" }).click();

    const title = page.getByText("Não deu para enviar");
    await expect(title).toBeInViewport({ ratio: 1 });
    const header = (await page.getByRole("banner").boundingBox())!;
    expect((await title.boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
  });
});
