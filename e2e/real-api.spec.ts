import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];
const REAL_API_ENABLED = process.env.E2E_REAL_API === "1";
const REAL_API_BASE = "http://localhost:8000";
const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  process.env.E2E_SCREENSHOT_DIR || "test-results/real-api-screenshots",
);

function formatIfCnpj(chave: string): string {
  const digits = chave.replace(/\D/g, "");
  if (/^\d{14}$/.test(chave.trim())) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12, 14)}`;
  }
  return chave.trim();
}

test.describe("Integração real contra ong-api local (patas-do-vale e lar-dos-bigodes)", () => {
  test.skip(
    !REAL_API_ENABLED,
    "Executa localmente com E2E_REAL_API=1 contra http://localhost:8000",
  );

  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  for (const ong of [
    {
      slug: "patas-do-vale",
      otherSlug: "lar-dos-bigodes",
    },
    {
      slug: "lar-dos-bigodes",
      otherSlug: "patas-do-vale",
    },
  ]) {
    test(`jornada completa real para ${ong.slug}: lista, animal, interesse, doação e privacidade`, async ({
      page,
      request,
    }, testInfo) => {
      const vp = testInfo.project.name;
      const isDesktop = vp === "desktop-chromium";

      // Lê estado atual real das duas ONGs no seed local
      const [ongRes, animalsRes, otherAnimalsRes, campaignsRes] = await Promise.all([
        request.get(`${REAL_API_BASE}/api/v1/public/${ong.slug}`),
        request.get(`${REAL_API_BASE}/api/v1/public/${ong.slug}/animals`),
        request.get(`${REAL_API_BASE}/api/v1/public/${ong.otherSlug}/animals`),
        request.get(`${REAL_API_BASE}/api/v1/public/${ong.slug}/campaigns`),
      ]);
      expect(ongRes.ok()).toBe(true);
      expect(animalsRes.ok()).toBe(true);
      expect(otherAnimalsRes.ok()).toBe(true);
      expect(campaignsRes.ok()).toBe(true);

      const ongData = (await ongRes.json()).data as {
        slug: string;
        name: string;
        pix: { key: string; payload: string } | null;
      };
      const animals = (await animalsRes.json()).data as Array<{ id: string; name: string }>;
      const otherAnimals = (await otherAnimalsRes.json()).data as Array<{
        id: string;
        name: string;
      }>;
      const campaigns = (await campaignsRes.json()).data as Array<{ title: string }>;

      expect(animals.length).toBeGreaterThan(0);
      expect(otherAnimals.length).toBeGreaterThan(0);
      const firstAnimal = animals[0]!;
      const otherAnimal = otherAnimals[0]!;

      const consoleMessages: string[] = [];
      page.on("console", (msg) => consoleMessages.push(msg.text()));

      let postedInterestUrl = "";
      page.on("request", (req) => {
        if (req.method() === "POST" && req.url().includes("/interest")) {
          postedInterestUrl = req.url();
        }
      });

      // 1. Lista de animais da ONG
      await page.goto(`/${ong.slug}`);
      await page.waitForLoadState("networkidle");

      await expect(page.getByRole("banner")).toContainText(ongData.name);
      await expect(page.getByText(firstAnimal.name, { exact: true })).toBeVisible();
      await expect(page.getByText(otherAnimal.name, { exact: true })).not.toBeVisible();

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${ong.slug}-01-lista-${vp}.png`),
        fullPage: true,
      });
      const axeList = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(axeList.violations).toEqual([]);

      // 2. Página do animal
      await page
        .getByRole("link", { name: new RegExp(firstAnimal.name) })
        .first()
        .click();
      await page.waitForLoadState("networkidle");
      await expect(page.getByRole("heading", { level: 1, name: firstAnimal.name })).toBeVisible();

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${ong.slug}-02-animal-${vp}.png`),
        fullPage: true,
      });
      const axeAnimal = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(axeAnimal.violations).toEqual([]);

      await page.getByRole("link", { name: "Quero adotar" }).click();
      await expect(page).toHaveURL(/\/interesse$/);
      await page.waitForLoadState("networkidle");

      // 3. Interesse: envia POST real no desktop (2 POSTs por suíte, dentro do limite 5/10min)
      //    e valida erros acessíveis + ausência de PII no mobile
      if (isDesktop) {
        const visitorName = "Visitante Teste E2E";
        const visitorPhone = "(41) 99876-5432";
        await page.getByLabel("Nome").fill(visitorName);
        await page.getByLabel("Telefone com WhatsApp").fill(visitorPhone);
        await page.getByLabel("Tenho 18 anos ou mais").check();
        await page.getByRole("checkbox", { name: "Li o aviso de privacidade" }).check();
        await page.getByRole("button", { name: "Enviar interesse" }).click();

        const whatsappLink = page.getByRole("link", {
          name: "Abrir conversa no WhatsApp",
        });
        await expect(whatsappLink).toBeVisible({ timeout: 10_000 });
        await expect(whatsappLink).toHaveAttribute("href", /^https:\/\/wa\.me\//);

        // Valida contraste inclusive sob hover no botão accent
        await whatsappLink.hover();

        expect(postedInterestUrl).toContain(
          `${REAL_API_BASE}/api/v1/public/${ong.slug}/animals/${firstAnimal.id}/interest`,
        );
        expect(page.url()).not.toContain("Visitante");
        expect(page.url()).not.toContain("99876");
        const storageCount = await page.evaluate(
          () => window.localStorage.length + window.sessionStorage.length,
        );
        expect(storageCount).toBe(0);
        expect(consoleMessages.join(" ")).not.toContain("Visitante");
        expect(consoleMessages.join(" ")).not.toContain("99876");

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `${ong.slug}-03-interesse-sucesso-${vp}.png`),
          fullPage: true,
        });
        const axeInterest = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(axeInterest.violations).toEqual([]);
      } else {
        await page.getByRole("button", { name: "Enviar interesse" }).click();
        await expect(page.getByLabel("Nome")).toHaveAttribute("aria-invalid", "true");
        const axeInterestMobile = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(axeInterestMobile.violations).toEqual([]);
      }

      // 4. Doação por Pix e campanhas
      await page.goto(`/${ong.slug}/doar`);
      await page.waitForLoadState("networkidle");
      await expect(page.getByRole("heading", { level: 1, name: "Apoie com Pix" })).toBeVisible();
      if (ongData.pix) {
        await expect(page.getByTestId("pix-qr-svg")).toBeVisible();
        await expect(page.getByTestId("pix-chave")).toContainText(formatIfCnpj(ongData.pix.key));
        await page.getByRole("button", { name: "Copiar código Pix" }).click();
        await expect(page.getByRole("status")).toContainText("Código Pix copia e cola copiado.");
      }
      if (campaigns[0]) {
        await expect(page.getByRole("heading", { name: campaigns[0].title })).toBeVisible();
      }

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${ong.slug}-04-doar-${vp}.png`),
        fullPage: true,
      });
      const axeDonate = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(axeDonate.violations).toEqual([]);

      // 5. Aviso de privacidade + 404 cruzado
      await page.goto(`/${ong.slug}/privacidade`);
      await page.waitForLoadState("networkidle");
      await expect(
        page.getByRole("heading", { level: 1, name: "Aviso de privacidade" }),
      ).toBeVisible();
      await expect(
        page.getByText(new RegExp(`${ongData.name} atua como controladora`, "i")),
      ).toBeVisible();

      const axePrivacy = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(axePrivacy.violations).toEqual([]);

      const crossRes = await page.goto(`/${ong.slug}/animais/${otherAnimal.id}`);
      expect(crossRes?.status()).toBe(404);
      await expect(
        page.getByRole("heading", { level: 1, name: "Animal não encontrado" }),
      ).toBeVisible();
    });
  }
});
