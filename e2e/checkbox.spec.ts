import { expect, test } from "@playwright/test";

const INTEREST_URL = "/patas-do-vale/animais/01m9c8vcew0eq46m232nz5pzcp/interesse";

test.describe("Checkbox do formulário de interesse (#38)", () => {
  test("borda e estado marcado usam a cor da ONG", async ({ page }) => {
    await page.goto(INTEREST_URL);
    const box = page.getByRole("checkbox", { name: "Tenho 18 anos ou mais" });

    await expect(box).toHaveCSS("border-top-width", "1px");
    await expect(box).toHaveCSS("border-top-color", "rgb(15, 118, 110)");

    await box.check();
    await expect(box).toHaveCSS("background-color", "rgb(15, 118, 110)");
  });
});
