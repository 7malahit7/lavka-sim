// Money is always an integer number of roubles. One tick = one trading hour.
export const goods = [
  { name: "Молоко", icon: "🥛", cost: 54, price: 89, demand: 17 },
  { name: "Хлеб", icon: "🍞", cost: 29, price: 55, demand: 21 },
  { name: "Яблоки", icon: "🍎", cost: 68, price: 119, demand: 12 },
  { name: "Сыр", icon: "🧀", cost: 135, price: 219, demand: 8 },
  { name: "Сок", icon: "🧃", cost: 58, price: 99, demand: 12 },
  { name: "Печенье", icon: "🍪", cost: 49, price: 85, demand: 10 },
  { name: "Кофе", icon: "☕", cost: 149, price: 249, demand: 9 },
  { name: "Круассан", icon: "🥐", cost: 55, price: 109, demand: 14 },
  { name: "Шоколад", icon: "🍫", cost: 76, price: 135, demand: 11 },
  { name: "Груши", icon: "🍐", cost: 70, price: 129, demand: 8 },
];
export const levels = ["Ларёк", "Магазин", "Супермаркет", "Торговая сеть"];
export const fees = [6000, 18000, 40000];
export const names = ["На Парковой", "У вокзала"];
export const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
export const types = [
  "Поставка",
  "Продажа",
  "Отказ",
  "Вывод",
  "Развитие",
  "Перевод",
  "Автозаказ",
  "Нет денег",
  "Цена",
  "Правило",
  "Сброс",
  "Старт",
] as const;
type Kind = (typeof types)[number];
export type Entry = {
  id: number;
  day: number;
  h: number;
  shop: number;
  type: Kind;
  item: number;
  q: number;
  sum: number;
  balance: number;
  stock: number;
  note: string;
  price: number;
};
const SKU = (p: (typeof goods)[number]) => ({
  price: p.price,
  stock: 0,
  sold: 0,
  lost: 0,
  forecast: 10,
  previous: 10,
  lastSold: 0,
  lastLost: 0,
  learned: 0,
  enabled: false,
  min: 4,
  target: 20,
  smart: false,
});
type Product = ReturnType<typeof SKU>;
const outlet = () => ({
  cash: 0,
  owner: 0,
  revenue: 0,
  purchases: 0,
  invested: 0,
  cost: 0,
  missed: 0,
  count: 0,
  items: goods.map(SKU),
});
type Shop = ReturnType<typeof outlet>;
export type Game = {
  day: number;
  h: number;
  level: number;
  seed: number;
  shops: Shop[];
  log: Entry[];
};
export const available = (g: Game) => [4, 6, 10, 10][g.level];
export const profit = (s: Shop) => s.revenue - s.cost - s.invested;
export const limit = (s: Shop) =>
  Math.max(0, Math.min(s.cash, profit(s) - s.owner));
export const recommended = (p: Product) => Math.ceil(p.forecast * 2);
export const threshold = (p: Product) =>
  p.smart ? Math.ceil(p.forecast / 2) : p.min;
function record(
  g: Game,
  i: number,
  type: Kind,
  item = -1,
  q = 0,
  sum = 0,
  note = "",
) {
  const s = g.shops[i];
  s.cash += sum;
  const p = s.items[item];
  if (p) p.stock += q;
  const e = {
    id: g.log.length + 1,
    day: g.day,
    h: g.h,
    shop: i,
    type,
    item,
    q,
    sum,
    balance: s.cash,
    stock: p?.stock ?? 0,
    price: p?.price ?? 0,
    note,
  };
  g.log.push(e);
  return e;
}
const valid = (v: number) => Number.isInteger(v) && v > 0 && v <= 10000;
export function buy(g: Game, i: number, k: number, n: number, auto = "") {
  const s = g.shops[i];
  if (!valid(n) || !goods[k] || k >= available(g)) return;
  const total = n * goods[k].cost;
  if (s.cash < total)
    return record(
      g,
      i,
      "Нет денег",
      k,
      0,
      0,
      auto +
        " Не хватает " +
        (total - s.cash) +
        " ₽ на " +
        n +
        " шт. Партия отменена",
    );
  s.purchases += total;
  return record(g, i, auto ? "Автозаказ" : "Поставка", k, n, -total, auto);
}
export function sell(g: Game, i: number, k: number) {
  if (!goods[k] || k >= available(g)) return;
  const s = g.shops[i],
    p = s.items[k];
  if (!p.stock) {
    s.missed++;
    p.lost++;
    return record(g, i, "Отказ", k, 0, 0, "Нет товара на полке");
  }
  s.revenue += p.price;
  s.cost += goods[k].cost;
  s.count++;
  p.sold++;
  return record(g, i, "Продажа", k, -1, p.price);
}
export function withdraw(g: Game, i: number, n: number) {
  const s = g.shops[i];
  if (!Number.isSafeInteger(n) || n < 1 || n > limit(s)) return;
  s.owner += n;
  return record(g, i, "Вывод", -1, 0, -n, "Личные деньги");
}
export function setup(
  g: Game,
  i: number,
  k: number,
  price: number,
  enabled: boolean,
  min: number,
  target: number,
  smart: boolean,
) {
  if (
    !valid(price) ||
    price > goods[k].price * 3 ||
    price < goods[k].cost ||
    !Number.isInteger(min) ||
    min < 0 ||
    !valid(target) ||
    target <= min ||
    k >= available(g)
  )
    return;
  const p = g.shops[i].items[k];
  if (p.price !== price) {
    const old = p.price;
    p.price = price;
    record(g, i, "Цена", k, 0, 0, old + " → " + price + " ₽");
  }
  Object.assign(p, { price, enabled, min, target, smart });
  return record(
    g,
    i,
    "Правило",
    k,
    0,
    0,
    !enabled
      ? "Выключено"
      : smart
        ? "По прогнозу"
        : "При ≤ " + min + " до " + target,
  );
}
export function reset(g: Game, i: number) {
  for (const p of g.shops[i].items)
    Object.assign(p, {
      forecast: 10,
      previous: 10,
      lastSold: 0,
      lastLost: 0,
      learned: 0,
      sold: 0,
      lost: 0,
    });
  return record(g, i, "Сброс", -1, 0, 0, "Прогнозы точки возвращены к 10");
}
export function upgrade(g: Game) {
  const s = g.shops[0],
    fee = fees[g.level];
  if (!fee || s.cash < fee + (g.level === 2 ? 10000 : 0)) return;
  s.invested += fee;
  g.level++;
  record(g, 0, "Развитие", -1, 0, -fee, levels[g.level]);
  if (g.level === 3) {
    g.shops.push(outlet());
    record(g, 0, "Перевод", -1, 0, -10000, "Во вторую точку");
    record(g, 1, "Перевод", -1, 0, 10000, "Из первой точки");
  }
  return true;
}
export function fresh(seed = 42): Game {
  const g: Game = { day: 1, h: 0, seed, level: 0, shops: [outlet()], log: [] };
  record(g, 0, "Старт", -1, 0, 12000, "Вклад владельца");
  [16, 20, 12, 8].forEach((n, k) => buy(g, 0, k, n));
  return g;
}
function random(g: Game) {
  g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
  return g.seed / 4294967296;
}
// Consume exactly one random number per SKU regardless of inventory.
export function tick(g: Game) {
  for (const [i, s] of g.shops.entries()) {
    for (let k = 0; k < available(g); k++) {
      const p = s.items[k],
        a = goods[k];
      if (p.enabled && p.stock <= threshold(p)) {
        const target = p.smart ? recommended(p) : p.target;
        buy(
          g,
          i,
          k,
          target - p.stock,
          "Остаток " +
            p.stock +
            " ≤ " +
            threshold(p) +
            ", цель " +
            target +
            (p.smart ? " по прогнозу" : " по правилу"),
        );
      }
      const demand =
        a.demand *
        (i ? 1.25 : 1) *
        (g.day % 7 === 0 || g.day % 7 === 6 ? 1.35 : 1) *
        (a.price / p.price) ** 2 *
        (1 + 0.12 * g.level);
      // Morning and evening rushes concentrate half of demand in two hours.
      const share = g.h === 0 || g.h === 9 ? 0.25 : 0.05;
      const n = Math.floor(demand * share + random(g));
      for (let j = 0; j < n; j++) sell(g, i, k);
    }
  }
  if (++g.h === 12) {
    for (const s of g.shops)
      for (const p of s.items.slice(0, available(g))) {
        p.previous = p.forecast;
        p.lastSold = p.sold;
        p.lastLost = p.lost;
        p.forecast = Math.min(
          150,
          Math.max(
            2,
            Math.round((p.previous * 0.6 + (p.sold + p.lost) * 0.4) * 10) / 10,
          ),
        );
        p.learned = g.day;
        p.sold = p.lost = 0;
      }
    g.h = 0;
    g.day++;
  }
}
export function automate(g: Game, smart: boolean, enabled = true) {
  g.shops.forEach((s, i) =>
    s.items
      .slice(0, available(g))
      .forEach((p, k) =>
        setup(g, i, k, p.price, enabled, p.min, p.target, smart),
      ),
  );
}
export function demo() {
  const g = fresh();
  for (let d = 1; d <= 19; d++) {
    if (
      d === 1 ||
      (g.level < 3 &&
        g.shops[0].cash >= fees[g.level] + (g.level === 2 ? 20000 : 5000))
    ) {
      if (d > 1) upgrade(g);
      automate(g, true);
    }
    for (let h = 0; h < 12; h++) tick(g);
  }
  for (let j = 0; j < 5; j++) tick(g);
  return g;
}
export function simulate(g: Game, hours: number, entries = 0) {
  const start = g.log.length;
  while (hours-- > 0 || g.log.length - start < entries) tick(g);
  return g;
}
export function compare(g: Game, smart: boolean) {
  const copy = structuredClone({ ...g, log: [] });
  const totals = () =>
    copy.shops.reduce(
      (a, s) => [
        a[0] + s.revenue,
        a[1] + profit(s),
        a[2] + s.missed,
        a[3] + s.count,
      ],
      [0, 0, 0, 0],
    );
  const before = totals();
  automate(copy, smart);
  let stock = 0;
  for (let j = 0; j < 360; j++) {
    tick(copy);
    stock += copy.shops.reduce(
      (a, s) => a + s.items.reduce((b, p) => b + p.stock, 0),
      0,
    );
  }
  const result = totals().map((v, j) => v - before[j]);
  return [
    ...result,
    result[3] ? Math.round((stock / 12 / result[3]) * 10) / 10 : 0,
  ];
}
export function stats(log: Entry[]) {
  let revenue = 0,
    cost = 0,
    purchases = 0,
    owner = 0,
    invested = 0,
    count = 0,
    missed = 0,
    delta = 0;
  for (const e of log) {
    delta += e.sum;
    if (e.type === "Продажа") {
      count++;
      revenue += e.sum;
      cost += goods[e.item].cost;
    }
    if (e.q > 0) purchases -= e.sum;
    if (e.type === "Вывод") owner -= e.sum;
    if (e.type === "Развитие") invested -= e.sum;
    if (e.type === "Отказ") missed++;
  }
  return {
    revenue,
    cost,
    purchases,
    owner,
    invested,
    count,
    missed,
    delta,
    profit: revenue - cost - invested,
  };
}
// Replay each individual movement independently of the live counters.
export function audit(g: Game) {
  const errors = new Set<string>();
  let transfers = 0;
  const retained = g.shops.map(() => 0);
  const cash = g.shops.map(() => 0),
    stock = g.shops.map(() => goods.map(() => 0)),
    prices = g.shops.map(() => goods.map((p) => p.price));
  g.log.forEach((e, j) => {
    const i = e.shop,
      k = e.item;
    if (e.id !== j + 1) errors.add("Нумерация");
    if (e.type === "Продажа") retained[i] += e.sum - goods[k].cost;
    if (e.type === "Развитие") retained[i] += e.sum;
    if (e.type === "Вывод") {
      if (
        !Number.isSafeInteger(e.sum) ||
        e.sum >= 0 ||
        -e.sum > Math.min(cash[i], retained[i])
      )
        errors.add("Лимит вывода");
      retained[i] += e.sum;
    }
    cash[i] += e.sum;
    if (e.type === "Перевод") transfers += e.sum;
    if (e.type === "Цена") prices[i][k] = e.price;
    if (e.type === "Продажа" && (e.q !== -1 || e.sum !== prices[i][k]))
      errors.add("Сумма продажи");
    if (
      ["Автозаказ", "Поставка"].includes(e.type) &&
      (e.q < 1 || e.sum !== -goods[k].cost * e.q)
    )
      errors.add("Сумма поставки");
    if (!["Продажа", "Поставка", "Автозаказ"].includes(e.type) && e.q !== 0)
      errors.add("Количество");
    if (
      ["Нет денег", "Правило", "Сброс", "Отказ", "Цена"].includes(e.type) &&
      (e.sum || e.q)
    )
      errors.add("Отмена заказа");
    if (cash[i] !== e.balance || cash[i] < 0) errors.add("Баланс");
    if (k >= 0) {
      stock[i][k] += e.q;
      if (stock[i][k] !== e.stock || e.stock < 0) errors.add("Остаток");
    }
  });
  if (transfers !== 0) errors.add("Переводы");
  g.shops.forEach((s, i) => {
    const a = stats(g.log.filter((e) => e.shop === i));
    if (s.cash !== cash[i]) errors.add("Касса");
    if (s.items.some((p, k) => p.stock !== stock[i][k])) errors.add("Склад");
    if (s.items.some((p, k) => p.price !== prices[i][k])) errors.add("Цены");
    for (const key of [
      "revenue",
      "cost",
      "owner",
      "count",
      "missed",
      "invested",
      "purchases",
    ] as const)
      if (s[key] !== a[key]) errors.add(key);
  });
  return {
    errors: [...errors],
    difference: g.shops.reduce((a, s, i) => a + Math.abs(s.cash - cash[i]), 0),
  };
}
