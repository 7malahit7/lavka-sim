import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: process.env.EDGE ? "msedge" : undefined,
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(process.argv[2] || "https://7malahit7.github.io/lavka-sim/");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Продать Молоко");
  await page.getByText("Сохранено").waitFor();
  await page.reload();
  await page.locator(".ware").first().getByText("15 шт.").waitFor();
  await click("Пропустить");
  await click("7 дней");
  await page.waitForFunction(() =>
    document.querySelector(".clock")?.textContent.includes("День 8"),
  );
  await click("Операции");
  await click("Проверить баланс");
  await page.waitForFunction(() =>
    document.querySelector(".notice")?.textContent.includes("Расхождение 0"),
  );
  console.log(await page.locator(".notice").innerText());
} finally {
  await browser.close();
}
