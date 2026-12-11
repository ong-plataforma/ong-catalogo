import path from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

// Estados desenhados no Figma (página 2:80) forçados com o mock da API ou page.route.
// Cada estado sai em três variantes: desktop claro 1440, claro 320 e escuro 1440.
// Os prints ficam em SHOT_DIR para conferência visual contra o frame do Figma.

const SHOT_DIR =
  process.env.SHOT_DIR ?? "test-results/estados";

const MEL = "01m9c8vcew0eq46m232nz5pzcp";
const CLARA_ANIMAL = "01m9c8ve000000000000000001";

const VARIANTS = [
  { tag: "desk-claro", width: 1440, scheme: "light" },
  { tag: "320-claro", width: 320, scheme: "light" },
  { tag: "desk-escuro", width: 1440, scheme: "dark" },
] as const;

type Variant = (typeof VARIANTS)[number];

test.beforeEach(async ({}, testInfo: TestInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "estados rodam só no projeto desktop");
});

async function open(page: Page, variant: Variant, url: string) {
  await page.setViewportSize({ width: variant.width, height: 900 });
  await page.emulateMedia({ colorScheme: variant.scheme });
  await page.goto(url);
}

function shot(page: Page, name: string, variant: Variant) {
  return page.screenshot({
    path: path.join(SHOT_DIR, `${name}-${variant.tag}.png`),
    fullPage: true,
  });
}

// Estados de páginas com servidor: a resposta é forçada pelo mock (slug especial).
const SERVER_STATES: { name: string; url: string; ready: (page: Page) => Promise<unknown> }[] = [
  {
    name: "c01-erro",
    url: "/ong-erro",
    ready: (page) => expect(page.getByText("Não deu para carregar os animais")).toBeVisible(),
  },
  {
    name: "c01-429",
    url: "/ong-limite",
    ready: (page) => expect(page.getByText("Muitos acessos agora")).toBeVisible(),
  },
  {
    name: "c02-erro",
    url: `/ong-erro/animais/${MEL}`,
    ready: (page) => expect(page.getByText("Não deu para carregar este animal")).toBeVisible(),
  },
  {
    name: "c02-404",
    url: "/patas-do-vale/animais/nao-existe",
    ready: (page) => expect(page.getByText("Não encontrado")).toBeVisible(),
  },
  {
    name: "c04-erro",
    url: "/ong-falha/privacidade",
    ready: (page) => expect(page.getByText("Não deu para carregar o aviso")).toBeVisible(),
  },
  {
    name: "c04-404",
    url: "/nao-existe-ong/privacidade",
    ready: (page) => expect(page.getByText("Não encontrado")).toBeVisible(),
  },
  {
    name: "c05-erro-pix",
    url: "/ong-falha/doar",
    ready: (page) => expect(page.getByText("Não deu para carregar o Pix")).toBeVisible(),
  },
  {
    name: "c05-campanhas-erro",
    url: "/campanhas-fora/doar",
    ready: (page) => expect(page.getByText("Não deu para carregar as campanhas")).toBeVisible(),
  },
  {
    name: "c05-campanhas-vazio",
    url: "/campanhas-vazias/doar",
    ready: (page) => expect(page.getByText("Nenhuma campanha agora")).toBeVisible(),
  },
  {
    name: "c05-sem-chave",
    url: "/ong-clara/doar",
    ready: (page) => expect(page.getByText("Pix ainda não disponível")).toBeVisible(),
  },
];

for (const variant of VARIANTS) {
  for (const state of SERVER_STATES) {
    test(`${state.name} ${variant.tag}`, async ({ page }) => {
      await open(page, variant, state.url);
      await state.ready(page);
      await shot(page, state.name, variant);
    });
  }
}

// Carregamento: a ONG lenta mantém a página no skeleton por 4 s.
for (const variant of VARIANTS) {
  test(`c01-c04-c05 carregando ${variant.tag}`, async ({ page }) => {
    await open(page, variant, "/ong-lenta/privacidade");
    await page.waitForTimeout(800);
    await shot(page, "c04-carregando", variant);
    await open(page, variant, "/ong-lenta/doar");
    await page.waitForTimeout(800);
    await shot(page, "c05-carregando", variant);
  });
}

// C01: carregar mais em andamento e falha ao carregar mais (rede mockada no navegador).
for (const variant of VARIANTS) {
  test(`c01 carregar mais ${variant.tag}`, async ({ page }) => {
    await open(page, variant, "/patas-do-vale");
    const loadMore = page.getByRole("button", { name: "Carregar mais animais" });
    await expect(loadMore).toBeVisible();
    await page.route(/\/animals\?.*cursor=/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2500));
      await route.continue();
    });
    await loadMore.click();
    await expect(page.getByRole("button", { name: /Carregando/ })).toBeVisible();
    await shot(page, "c01-carregando-mais", variant);
    await page.unroute(/\/animals\?.*cursor=/);
  });
}

// C03: formulário de interesse. Cada estado é forçado por page.route na chamada de interesse.
const FILL = async (page: Page) => {
  await page.getByLabel("Nome").fill("Maria Exemplo");
  await page.getByLabel("Telefone com WhatsApp").fill("(41) 90000-0000");
  await page.getByRole("checkbox", { name: "Tenho 18 anos ou mais" }).check();
  await page.getByRole("checkbox", { name: /Li o aviso de privacidade/ }).check();
};

const problem = (status: number, title: string, extra: object = {}) => ({
  status,
  contentType: "application/problem+json",
  body: JSON.stringify({ title, status, ...extra }),
});

const INTEREST_STATES: {
  name: string;
  setup: (page: Page) => Promise<void>;
  fill: boolean;
  ready: (page: Page) => Promise<unknown>;
}[] = [
  {
    // Figma: nome e telefone vazios e 18+ desmarcado; aviso de privacidade marcado (3 campos)
    name: "c03-validacao-vazia",
    setup: async (page) => {
      await page.getByRole("checkbox", { name: /Li o aviso de privacidade/ }).check();
    },
    fill: false,
    ready: (page) => expect(page.getByText("Confira 3 campos")).toBeVisible(),
  },
  {
    name: "c03-422",
    setup: async (page) => {
      await page.route(/\/interest$/, (route) =>
        route.fulfill(
          problem(422, "Dados inválidos.", {
            errors: { phone: ["Informe um telefone válido com DDD."] },
          }),
        ),
      );
    },
    fill: true,
    ready: (page) => expect(page.getByText("Informe um telefone válido com DDD.")).toBeVisible(),
  },
  {
    name: "c03-429",
    setup: async (page) => {
      await page.route(/\/interest$/, (route) =>
        route.fulfill(problem(429, "Muitas tentativas.")),
      );
    },
    fill: true,
    ready: (page) => expect(page.getByText("Muitos envios agora")).toBeVisible(),
  },
  {
    name: "c03-enviando",
    setup: async (page) => {
      await page.route(/\/interest$/, () => new Promise(() => {}));
    },
    fill: true,
    ready: (page) => expect(page.getByRole("button", { name: /Enviando/ })).toBeVisible(),
  },
  {
    name: "c03-enviado",
    setup: async () => {},
    fill: true,
    ready: (page) => expect(page.getByText("Pedido enviado")).toBeVisible(),
  },
  {
    name: "c03-indisponivel",
    setup: async (page) => {
      await page.route(/\/interest$/, (route) =>
        route.fulfill(problem(404, "Não encontrado.")),
      );
    },
    fill: true,
    ready: (page) => expect(page.getByText("Mel não está mais disponível")).toBeVisible(),
  },
  {
    name: "c03-falha-envio",
    setup: async (page) => {
      await page.route(/\/interest$/, (route) => route.abort("failed"));
    },
    fill: true,
    ready: (page) => expect(page.getByText("Não deu para enviar")).toBeVisible(),
  },
];

for (const variant of VARIANTS) {
  for (const state of INTEREST_STATES) {
    test(`${state.name} ${variant.tag}`, async ({ page }) => {
      await open(page, variant, `/patas-do-vale/animais/${MEL}/interesse`);
      await state.setup(page);
      if (state.fill) {
        await FILL(page);
      }
      await page.getByRole("button", { name: /Enviar interesse|Enviando/ }).click();
      await state.ready(page);
      await shot(page, state.name, variant);
    });
  }
}

// C03: checkbox com cor clara da ONG (ADR-0008): marca e borda usam os tokens de contraste.
test("checkbox com cor clara usa --ong-accent-foreground e --ong-accent-border", async ({
  page,
}) => {
  await open(page, VARIANTS[0], `/ong-clara/animais/${CLARA_ANIMAL}/interesse`);
  const box = page.getByRole("checkbox", { name: "Tenho 18 anos ou mais" });
  await box.check();

  // Valor esperado = o token resolvido pelo navegador (sonda temporária no DOM).
  const resolve = (token: string) =>
    page.evaluate((cssVar) => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = `var(${cssVar})`;
      (document.querySelector(".ong-theme") ?? document.body).appendChild(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    }, token);

  const expectedMark = await resolve("--ong-accent-foreground");
  const expectedBorder = await resolve("--ong-accent-border");
  const mark = await page.locator(".ui-checkbox-mark").first().evaluate((el) => ({
    color: getComputedStyle(el).backgroundColor,
    display: getComputedStyle(el).display,
  }));
  const inputBorder = await box.evaluate((el) => getComputedStyle(el).borderTopColor);

  expect(mark.display).toBe("block");
  expect(mark.color).toBe(expectedMark);
  expect(expectedMark).not.toBe("rgb(255, 255, 255)");
  expect(inputBorder).toBe(expectedBorder);
  await page.screenshot({
    path: path.join(SHOT_DIR, "checkbox-cor-clara.png"),
    clip: (await box.boundingBox()) ?? undefined,
  });
});

// C02 ficha do animal (estado padrão): captura para conferir o wrap da história em 320 px.
for (const variant of VARIANTS) {
  test(`c02-ficha ${variant.tag}`, async ({ page }) => {
    await open(page, variant, `/patas-do-vale/animais/${MEL}`);
    await expect(page.getByRole("heading", { level: 1, name: "Mel" })).toBeVisible();
    await shot(page, "c02-ficha", variant);
  });
}

// C05 copiado e falha de cópia: clipboard real (copiado) e clipboard recusado (falha).
for (const variant of VARIANTS) {
  test(`c05-copiado ${variant.tag}`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, variant, "/patas-do-vale/doar");
    await page.getByRole("button", { name: "Copiar chave" }).click();
    await expect(page.getByText("Cole no app do seu banco.")).toBeVisible();
    await shot(page, "c05-copiado", variant);
  });

  test(`c05-falha-copia ${variant.tag}`, async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("negado")) },
      });
      document.execCommand = () => false;
    });
    await open(page, variant, "/patas-do-vale/doar");
    await page.getByRole("button", { name: "Copiar chave" }).click();
    await expect(page.getByText("Selecione o texto abaixo e copie manualmente.")).toBeVisible();
    await shot(page, "c05-falha-copia", variant);
  });
}
