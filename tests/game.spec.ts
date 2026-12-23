import { test, expect } from "@playwright/test";
test("Продажа, поставка, вывод, сохранение, обучение и сброс", async ({
  page,
}) => {
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Заказать Молоко");
  await click("Продать Молоко");
  await expect(page.locator(".ware").first()).toContainText("20 шт.");
  await click("Забрать прибыль");
  await click("Забрать 35 ₽");
  await expect(page.getByText("Сохранено")).toBeVisible();
  await page.reload();
  await expect(page.locator(".metrics")).toContainText("8 444 ₽");
  await click("Автозаказ");
  await click("Всем по прогнозу");
  await click("Пропустить");
  await click("7 дней");
  await expect(page.locator(".busy")).toHaveCount(0);
  await click("Прогноз");
  await click("Сравнить за 30 дней");
  await expect(page.getByText("Запас в днях продаж")).toBeVisible();
  await click("Сбросить прогноз");
  await click("Сбросить");
  await expect(page.getByText("10 → 10")).toHaveCount(4);
});
test("Демо, 100 000 записей, сверка, фильтр и CSV", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Демо");
  await click("Заменить и начать");
  await page.getByLabel("Выбор магазина").selectOption("1");
  await click("Пропустить");
  await click("Создать 100 000+ операций");
  await expect(page.locator(".busy")).toHaveCount(0, { timeout: 60000 });
  await page.reload();
  await click("Операции");
  await click("Проверить баланс");
  await expect(page.locator(".notice")).toContainText("Расхождение 0 ₽");
  await expect(page.locator(".notice")).toContainText(/1\d\d\s\d{3} записей/);
  await page.getByLabel("Тип операции").selectOption("Автозаказ");
  await page.getByPlaceholder("Товар, причина или #ID").fill("молоко");
  await expect(page.locator("tbody td").first()).toBeVisible();
  const download = page.waitForEvent("download");
  await click("CSV");
  expect((await download).suggestedFilename()).toBe("lavka.csv");
  expect(errors).toEqual([]);
});
test("Телефон, все разделы", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  for (const name of [
    "Склад",
    "Финансы",
    "Автозаказ",
    "Прогноз",
    "Развитие",
    "Операции",
    "Моя лавка",
  ]) {
    await page.getByLabel("Меню", { exact: true }).click();
    await page.locator("nav").getByText(name, { exact: true }).click();
    await expect(page.locator("h1")).toHaveText(name);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  }
});
test("Итоги видны целиком, у владельца только текст, вывод доступен один раз", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("canvas").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const take = page.getByRole("button", {
    name: "Забрать прибыль",
    exact: true,
  });
  for (const [width, height] of [
    [2133, 1020],
    [1920, 930],
    [1707, 850],
    [1536, 754],
    [1366, 680],
    [1280, 640],
    [1024, 700],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(take).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight),
    ).toBeLessThanOrEqual(height);
  }
  await expect(page.getByRole("button", { name: /У владельца/ })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Продать Молоко" }).click();
  await take.click();
  const field = page.getByLabel("Сумма вывода");
  for (const n of ["0", "36", "-1", "3.5"]) {
    await field.fill(n);
    await expect(page.locator("dialog .gold")).toBeDisabled();
  }
  await field.fill("15");
  await page.getByRole("button", { name: "Забрать 15 ₽" }).click();
  await expect(page.locator(".owner")).toContainText("15 ₽");
  await take.click();
  await expect(field).toHaveValue("20");
  await page.getByRole("button", { name: "Забрать 20 ₽" }).click();
  await take.click();
  await expect(field).toBeDisabled();
  await page.keyboard.press("Escape");
  await page.locator("nav").getByText("Финансы").click();
  await expect(page.getByText("У владельца · 35 ₽")).toBeVisible();
  await expect(take).toHaveCount(0);
});
