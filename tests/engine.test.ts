import { test, expect } from "vitest";
import {
  fresh,
  buy,
  sell,
  setup,
  demo,
  withdraw,
  limit,
  stats,
  audit,
  compare,
  reset,
  simulate,
  tick,
  automate,
  upgrade,
} from "../src/engine";
test("Проводки поставки и продажи", () => {
  const g = fresh(),
    s = g.shops[0];
  expect(s.cash).toBe(8660);
  expect(buy(g, 0, 0, 5)).toMatchObject({
    sum: -270,
    stock: 21,
    balance: 8390,
  });
  expect(sell(g, 0, 0)).toMatchObject({ sum: 89, stock: 20, balance: 8479 });
  expect(stats(g.log).profit).toBe(35);
});
test("Отмена заказа целиком, защита от переполнения и дробей", () => {
  const g = fresh();
  expect(buy(g, 0, 3, 500)?.type).toBe("Нет денег");
  for (const n of [0, NaN, Infinity, -1, 0.5, 10001])
    expect(buy(g, 0, 1, n)).toBeUndefined();
  expect(g.shops[0].cash).toBe(8660);
});
test("Отказ без отрицательного склада", () => {
  const g = fresh();
  for (let j = 0; j < 9; j++) sell(g, 0, 3);
  expect(g.log.at(-1)).toMatchObject({ type: "Отказ", stock: 0, sum: 0 });
  expect(g.shops[0].missed).toBe(1);
});
test("Вывод только заработанного", () => {
  const g = fresh(),
    s = g.shops[0];
  sell(g, 0, 0);
  expect(limit(s)).toBe(35);
  expect(withdraw(g, 0, 36)).toBeUndefined();
  withdraw(g, 0, 35);
  expect(limit(s)).toBe(0);
  expect(stats(g.log)).toMatchObject({ owner: 35, profit: 35 });
  expect(audit(g).errors).toEqual([]);
});
test("Ручной порог, изменение цены, причина срабатывания", () => {
  const g = fresh();
  expect(setup(g, 0, 0, 90, true, 15, 14, false)).toBeUndefined();
  setup(g, 0, 0, 90, true, 16, 23, false);
  tick(g);
  expect(g.log.find((e) => e.type === "Автозаказ")).toMatchObject({
    q: 7,
    stock: 23,
  });
  expect(audit(g).errors).toEqual([]);
});
test("Сброс сохраняет операции и кассу", () => {
  const g = simulate(fresh(), 24);
  const log = structuredClone(g.log),
    cash = g.shops[0].cash;
  expect(g.shops[0].items[1].forecast).not.toBe(10);
  reset(g, 0);
  expect(g.shops[0].items[1].forecast).toBe(10);
  expect(g.shops[0].cash).toBe(cash);
  expect(g.log.slice(0, -1)).toEqual(log);
});
test("Переходы до сети и баланс переводов", () => {
  const g = demo();
  expect(g.level).toBe(3);
  expect(g.shops).toHaveLength(2);
  expect(upgrade(g)).toBeUndefined();
  expect(g.log.filter((e) => e.type === "Развитие")).toHaveLength(3);
  expect(audit(g).errors).toEqual([]);
});
test("Воспроизводимость эксперимента без побочных эффектов", () => {
  const g = demo(),
    copy = structuredClone(g);
  expect(compare(g, false)).toEqual(compare(g, false));
  expect(compare(g, true)).not.toEqual(compare(g, false));
  expect(g).toEqual(copy);
});
test("Независимая сверка обнаруживает подмену", () => {
  const g = demo();
  g.log[3].sum++;
  g.shops[0].items[1].stock++;
  expect(audit(g).difference).toBe(1);
  expect(audit(g).errors).toContain("Склад");
});
test("100 000 событий", () => {
  const g = fresh();
  automate(g, true);
  simulate(g, 0, 100000);
  expect(g.log.length).toBeGreaterThanOrEqual(100000);
  expect(audit(g)).toEqual({ difference: 0, errors: [] });
});
test("Изменение цены влияет на будущий спрос", () => {
  const a = fresh(),
    b = fresh();
  setup(b, 0, 0, 200, false, 3, 10, false);
  simulate(a, 12);
  simulate(b, 12);
  expect(a.shops[0].items[0].forecast).toBeGreaterThan(
    b.shops[0].items[0].forecast,
  );
});
