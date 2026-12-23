import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { useEffect, useState, useRef, useMemo, type ReactNode } from "react";
import {
  Store,
  Boxes,
  Wallet,
  BookOpen,
  ChartSpline,
  Settings2,
  TrendingUp,
  Truck,
  Play,
  Pause,
  Sun,
  ChevronRight,
  Coins,
  Users,
  FastForward,
  ArrowUpRight,
  MapPin,
  CloudCheck,
  Compass,
  Plus,
  Check,
  Hourglass,
  X,
  ShoppingBasket,
  BarChart3,
  Menu,
  PackageOpen,
  RefreshCw,
} from "lucide-react";
import "@fontsource-variable/nunito/index.css";

import "./style.css";
import World from "./World";
const Journal = lazy(() =>
  import("./Reports").then((m) => ({ default: m.Journal })),
);
const Finance = lazy(() =>
  import("./Reports").then((m) => ({ default: m.Finance })),
);
const Experiment = lazy(() =>
  import("./Reports").then((m) => ({ default: m.Experiment })),
);
import {
  fresh,
  goods,
  available,
  levels,
  fees,
  names,
  weekdays,
  demo,
  sell,
  buy,
  withdraw,
  limit,
  profit,
  reset,
  setup,
  upgrade,
  tick,
  automate,
  stats,
  threshold,
  recommended,
  type Game,
  type Entry,
} from "./engine";
import { openGame, save, useStatus } from "./data";
import { fmt, rub, feed, hour, Change } from "./common";
const pages = [
  "Моя лавка",
  "Склад",
  "Финансы",
  "Операции",
  "Автозаказ",
  "Прогноз",
  "Развитие",
];
const icons = [
  Store,
  Boxes,
  Wallet,
  BookOpen,
  Settings2,
  ChartSpline,
  TrendingUp,
];
const tour = [
  [
    0,
    "Ваш первый покупатель",
    "В прилавке нажмите зелёную цену. На складе станет на единицу меньше, деньги поступят в кассу. Выберите «+5», чтобы принять поставку.",
  ],
  [
    1,
    "Управление запасами",
    "Выберите товар, укажите размер партии или измените цену. Чем выше цена, тем ниже спрос.",
  ],
  [
    4,
    "Доверьте закупки системе",
    "Нажмите «Всем по прогнозу». Каждый игровой час система проверяет запасы перед приходом покупателей.",
  ],
  [
    0,
    "Промотайте время",
    "Нажмите «Пропустить», выберите 7 дней. Увидите, как меняется касса. Для нагрузочного теста там же доступны 100 000 операций.",
  ],
  [
    5,
    "Изучите прогноз",
    "Сравните прошлый и новый прогноз, затем запустите эксперимент с двумя стратегиями. Сброс доступен отдельно для каждой точки.",
  ],
  [
    3,
    "Сверьте журнал",
    "Нажмите «Проверить баланс». Отфильтруйте автозаказы и проверьте причины срабатываний.",
  ],
  [
    2,
    "Разберите результат",
    "Выберите период. Выручка и прибыль считаются из журнала. Вывести накопленную прибыль можно в «Моей лавке» под итогами дня.",
  ],
  [
    6,
    "Расширьте бизнес",
    "Оплатите следующий этап или откройте готовую сеть через «Демо». При замене игры потребуется подтверждение.",
  ],
] as const;
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Закрыть" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function App({ initial }: { initial: Game }) {
  const [g, G] = useState(initial),
    [i, I] = useState(0),
    [page, P] = useState(0),
    [modal, M] = useState(""),
    [item, K] = useState(0),
    [amount, N] = useState(5),
    [price, V] = useState(0),
    [on, O] = useState(false),
    [smart, A] = useState(false),
    [min, L] = useState(4),
    [target, T] = useState(20),
    [query, Q] = useState(""),
    [low, B] = useState(false),
    [msg, F] = useState(""),
    [step, H] = useState(-1),
    [busy, W] = useState(false),
    [delivery, U] = useState(-6000),
    [sale, Z] = useState(-2000),
    [menu, E] = useState(false);
  const { message, speed } = useStatus();
  const [inside, Inside] = useState(false);
  const timer = useRef(0);
  const s = g.shops[i],
    p = s.items[item],
    product = goods[item],
    items = s.items.slice(0, available(g));
  const dayLog = useMemo(
    () => g.log.filter((e) => e.shop === i && e.day === g.day),
    [g.log.length, i, g.day, g.log],
  );
  const today = stats(dayLog);
  const recent = useMemo(
    () =>
      g.log
        .filter((e) => e.shop === i)
        .slice(-5)
        .reverse(),
    [g.log.length, i, g.log],
  );
  const pause = () => useStatus.setState({ speed: 0 });
  function toast(text: string) {
    F(text);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => F(""), 3200);
  }
  function commit(text = "", next = g, replace = false) {
    G({ ...next });
    void save(next, replace);
    if (text) toast(text);
  }
  function action(e?: Entry) {
    if (!e) {
      toast("Проверьте введённые значения");
      return;
    }
    if (e.q > 0) U(performance.now());
    if (e.q < 0) Z(performance.now());
    M("");
    commit(feed(e) + " · " + (e.sum ? rub(e.sum) : e.note));
  }
  function navigate(n: number) {
    pause();
    E(false);
    P(n);
    Q("");
    B(false);
    window.scrollTo(0, 0);
  }
  function show(title: string) {
    pause();
    E(false);
    M(title);
  }
  function edit(k: number) {
    const a = s.items[k];
    K(k);
    V(a.price);
    O(a.enabled);
    A(a.smart);
    L(a.min);
    T(a.target);
    N(5);
    show("Товар");
  }
  function guide(n: number) {
    if (n >= tour.length) {
      H(-1);
      return;
    }
    H(n);
    navigate(tour[n][0]);
  }
  function batch(hours: number, n = 0) {
    M("");
    W(true);
    const worker = new Worker(new URL("./sim.worker.ts", import.meta.url), {
      type: "module",
    });
    const start = g.log.length;
    worker.onmessage = async ({ data }: MessageEvent<Game>) => {
      worker.terminate();
      G(data);
      await save(data);
      W(false);
      toast("Добавлено операций: " + fmt(data.log.length - start));
    };
    worker.onerror = () => {
      W(false);
      worker.terminate();
      toast("Симуляция прервана. Прогресс не изменён");
    };
    worker.postMessage({ g, hours, n });
  }
  useEffect(() => {
    if (!speed) return;
    const t = setInterval(() => {
      if (!useStatus.getState().speed) return;
      const start = g.log.length;
      tick(g);
      if (g.log.slice(start).some((e) => e.shop === i && e.q > 0))
        U(performance.now());
      if (g.log.slice(start).some((e) => e.shop === i && e.q < 0))
        Z(performance.now());
      commit();
    }, 4500 / speed);
    return () => clearInterval(t);
  }, [speed, g, i]);
  const value = items.reduce((a, b) => a + b.stock, 0);
  const filtered = items
    .map((_, k) => k)
    .filter(
      (k) =>
        goods[k].name.toLowerCase().includes(query.toLowerCase().trim()) &&
        (!low || items[k].stock <= threshold(items[k])),
    );
  const money = () => {
    N(limit(s));
    show("Забрать прибыль");
  };
  const ruleAll = (active: boolean) => {
    automate(g, true, active);
    commit(
      active
        ? "Автозаказ по прогнозу включён для всей сети"
        : "Автозаказ отключён для всей сети",
    );
  };
  const metrics = [
    {
      title: "В кассе",
      n: rub(s.cash),
      icon: Wallet,
      to: 2,
      caption: "Баланс точки",
    },
    {
      title: "Выручка",
      n: rub(today.revenue),
      icon: TrendingUp,
      to: 2,
      caption: "За сегодня",
    },
    {
      title: "Продажи",
      n: fmt(today.count),
      icon: Users,
      to: 3,
      caption: today.missed + " отказов сегодня",
    },
    {
      title: "На складе",
      n: fmt(value) + " шт.",
      icon: PackageOpen,
      to: 1,
      caption: items.length + " видов товаров",
    },
  ];
  return (
    <div className="app">
      <header>
        <div className="brand">
          <button className="mobile" aria-label="Меню" onClick={() => E(!menu)}>
            <Menu />
          </button>
          <img src="./mark.svg" />
          Лавка
        </div>
        <div className="clock">
          <Sun /> День {g.day} <span>{weekdays[(g.day - 1) % 7]}</span>{" "}
          <strong>{hour(g.h)}</strong>
        </div>
        <div className="speed">
          {[0, 1, 3, 10].map((v) => (
            <button
              aria-label={v ? "Скорость " + v : "Пауза"}
              key={v}
              className={speed === v ? "active" : ""}
              onClick={() => useStatus.setState({ speed: v })}
            >
              {v === 0 ? (
                <Pause fill="currentColor" />
              ) : v === 1 ? (
                <>
                  <Play fill="currentColor" />
                  1×
                </>
              ) : (
                v + "×"
              )}
            </button>
          ))}
        </div>
        <button className="gold skip" onClick={() => show("Пропустить время")}>
          <FastForward />
          Пропустить
        </button>
      </header>
      <div className="body">
        <aside className={menu ? "open" : ""}>
          <nav>
            {pages.map((x, j) => {
              const Icon = icons[j];
              return (
                <button
                  className={page === j ? "selected" : ""}
                  key={x}
                  onClick={() => navigate(j)}
                >
                  <Icon />
                  {x}
                </button>
              );
            })}
          </nav>
          {g.level < 3 && (
            <button className="goal" onClick={() => navigate(6)}>
              <small>Следующий этап</small>
              {levels[g.level + 1]}
              <progress
                max={fees[g.level] + (g.level === 2 ? 10000 : 0)}
                value={s.cash}
              />
              <small>
                {s.cash >= fees[g.level] + (g.level === 2 ? 10000 : 0)
                  ? "Можно открыть →"
                  : "Ещё " +
                    rub(fees[g.level] + (g.level === 2 ? 10000 : 0) - s.cash)}
              </small>
            </button>
          )}
          <div className="asideFoot">
            <div className="owner">
              <Coins />У владельца <b>{rub(s.owner)}</b>
            </div>
            <small>
              <CloudCheck />
              {message}
            </small>
          </div>
        </aside>
        <main className={page === 0 && step < 0 ? "dashboard" : undefined}>
          <div className="row title">
            <h1>{pages[page]}</h1>
            {g.shops.length > 1 ? (
              <select
                aria-label="Выбор магазина"
                value={i}
                onChange={(e) => {
                  I(+e.target.value);
                  pause();
                }}
              >
                {g.shops.map((_, j) => (
                  <option key={j} value={j}>
                    {names[j]}
                  </option>
                ))}
              </select>
            ) : (
              <span className="location">
                <MapPin />
                {names[i]}
              </span>
            )}
            <button className="tiny" onClick={() => guide(0)}>
              <Compass />
              Экскурсия
            </button>
            <button className="tiny" onClick={() => show("Демо")}>
              Демо
            </button>
          </div>
          {step >= 0 && (
            <section className="guide">
              <div className="row">
                <b>
                  {step + 1}/{tour.length} · {tour[step][1]}
                </b>
                <button onClick={() => guide(step + 1)}>
                  {step === tour.length - 1 ? "Готово" : "Дальше"}
                  <ChevronRight />
                </button>
                <button aria-label="Завершить" onClick={() => H(-1)}>
                  <X />
                </button>
              </div>
              {tour[step][2]}
            </section>
          )}
          <div className="metrics">
            {metrics.map(({ title, n, icon: Icon, to, caption }) => (
              <button key={title} title={caption} onClick={() => navigate(to)}>
                <i>
                  <Icon />
                </i>
                <div>
                  <small>{title}</small>
                  <strong>{n}</strong>
                </div>
              </button>
            ))}
          </div>
          {page === 0 && (
            <>
              <div className="stage">
                <section className="world">
                  <World
                    inside={inside}
                    level={g.level}
                    shop={i}
                    h={g.h}
                    sale={sale}
                    delivery={delivery}
                  />
                  <button
                    className="badge switch"
                    onClick={() => Inside(!inside)}
                  >
                    {inside ? "На улицу" : "Внутрь"} <Store />
                  </button>
                  <button className="badge" onClick={() => navigate(6)}>
                    <span className="dot" />
                    {levels[g.level]} <ChevronRight />
                  </button>
                  <div className="worldFoot">
                    <button onClick={() => show("Новая игра")}>
                      <Plus />
                      Новая игра
                    </button>
                    <button
                      className="dark"
                      onClick={() =>
                        speed ? pause() : useStatus.setState({ speed: 1 })
                      }
                    >
                      {speed ? (
                        <>
                          <Pause />
                          Пауза
                        </>
                      ) : (
                        <>
                          <Play fill="currentColor" />
                          Открыть смену
                        </>
                      )}
                    </button>
                  </div>
                </section>
                <section className="counter">
                  <div className="row">
                    <h2>Прилавок</h2>
                    <ShoppingBasket />
                  </div>
                  <small>Цена — продать 1 шт. · +5 — заказать</small>
                  <div className="wares">
                    {items.map((v, k) => (
                      <div className="ware" key={k}>
                        <button className="bare" onClick={() => edit(k)}>
                          <em>{goods[k].icon}</em>
                          <div>
                            {goods[k].name}
                            <small
                              className={v.stock <= threshold(v) ? "loss" : ""}
                            >
                              {v.stock} шт.
                            </small>
                          </div>
                        </button>
                        <button
                          className="sell"
                          aria-label={"Продать " + goods[k].name}
                          title="Продать одну штуку"
                          onClick={() => action(sell(g, i, k))}
                        >
                          {rub(v.price)}
                        </button>
                        <button
                          className="order"
                          title={"Заказать за " + rub(goods[k].cost * 5)}
                          aria-label={"Заказать " + goods[k].name}
                          onClick={() => action(buy(g, i, k, 5))}
                        >
                          +5
                        </button>
                      </div>
                    ))}
                  </div>
                  <button className="wide" onClick={() => navigate(1)}>
                    <Truck />
                    Поставка и цены
                    <ArrowUpRight />
                  </button>
                </section>
              </div>
              <div className="lower">
                <section>
                  <div className="row">
                    <h2>Последние операции</h2>
                    <button className="link" onClick={() => navigate(3)}>
                      Все <ChevronRight />
                    </button>
                  </div>
                  {recent.map((e) => (
                    <div className="line" key={e.id}>
                      <small>{hour(e.h)}</small>
                      <span>{feed(e)}</span>
                      <Change n={e.sum} />
                    </div>
                  ))}
                </section>
                <section>
                  <div className="row">
                    <h2>Итоги дня</h2>
                    <BarChart3 />
                  </div>
                  <div className="line">
                    Прибыль <Change n={today.profit} />
                  </div>
                  <div className="line">
                    Поставки <b>{rub(today.purchases)}</b>
                  </div>
                  <div className="line">
                    Без покупки <b>{today.missed}</b>
                  </div>
                  <button className="wide gold" onClick={money}>
                    Забрать прибыль
                  </button>
                </section>
              </div>
            </>
          )}
          {(page === 1 || page === 4 || page === 5) && (
            <section>
              <div className="row">
                <h2>
                  {
                    [
                      "",
                      "Ассортимент",
                      "",
                      "",
                      "Правила закупки",
                      "Спрос на день",
                    ][page]
                  }
                </h2>
                {page === 4 && (
                  <>
                    <button className="dark" onClick={() => ruleAll(true)}>
                      Всем по прогнозу
                    </button>
                    <button onClick={() => ruleAll(false)}>
                      Отключить всем
                    </button>
                  </>
                )}
                {page === 5 && (
                  <button onClick={() => show("Сбросить прогноз")}>
                    <RefreshCw /> Сбросить прогноз
                  </button>
                )}
              </div>
              {page === 4 && (
                <p>
                  Перед каждым часом торговли при остатке ≤ порога заказываем до
                  цели. Если денег мало, отменяем всю партию. Причину и
                  результат смотрите в операциях. Массовые кнопки действуют на
                  всю сеть.
                </p>
              )}
              {page === 5 && (
                <p>
                  После смены берём 60% старого прогноза и 40% спроса (продажи +
                  отказы). В режиме «По прогнозу» порог равен половине прогноза,
                  цель — два дня запаса с округлением вверх. При старте — 10
                  шт./день, границы 2–150.
                </p>
              )}
              <div className="row filters">
                <input
                  placeholder="Найти товар"
                  value={query}
                  onChange={(e) => Q(e.target.value)}
                />
                <button className={low ? "dark" : ""} onClick={() => B(!low)}>
                  Мало на складе
                </button>
              </div>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Товар</th>
                      {(page === 1
                        ? ["Остаток", "Закупка", "Цена", "Доход с единицы"]
                        : page === 4
                          ? ["Остаток", "Правило", "Порог", "Цель"]
                          : ["День", "Продано + отказы", "Было → стало", "Цель"]
                      ).map((v) => (
                        <th key={v}>{v}</th>
                      ))}
                      <th>Действие</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((k) => {
                      const v = items[k],
                        a = goods[k];
                      return (
                        <tr key={k}>
                          <td>
                            <button className="bare" onClick={() => edit(k)}>
                              <em>{a.icon}</em>
                              {a.name}
                            </button>
                          </td>
                          {(page === 1
                            ? [
                                v.stock,
                                rub(a.cost),
                                rub(v.price),
                                rub(v.price - a.cost),
                              ]
                            : page === 4
                              ? [
                                  v.stock,
                                  v.enabled
                                    ? v.smart
                                      ? "По прогнозу"
                                      : "Фиксированное"
                                    : "Выкл.",
                                  threshold(v),
                                  v.smart ? recommended(v) : v.target,
                                ]
                              : [
                                  v.learned || "—",
                                  v.lastSold + " + " + v.lastLost,
                                  v.previous + " → " + v.forecast,
                                  recommended(v),
                                ]
                          ).map((x, j) => (
                            <td key={j}>{x}</td>
                          ))}
                          <td>
                            <button onClick={() => edit(k)}>
                              {page === 1 ? "Закупить" : "Настроить"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {!filtered.length && <p>Подходящих товаров нет</p>}
            </section>
          )}
          <Suspense fallback={<section>Готовим отчёт…</section>}>
            {page === 2 && (
              <>
                <Finance g={g} i={i} />
                <section className="row">
                  <h2>У владельца · {rub(s.owner)}</h2>
                  <span>Выведено из точки «{names[i]}» за всё время</span>
                </section>
              </>
            )}
            {page === 3 && <Journal key={i} g={g} i={i} />}
            {page === 5 && <Experiment key={g.log.length} g={g} i={i} />}
          </Suspense>
          {page === 6 && (
            <section>
              <h2>Путь к торговой сети</h2>
              {levels.map((name, j) => (
                <div className="line level" key={j}>
                  <i>{j <= g.level ? <Check /> : j + 1}</i>
                  <div>
                    <b>{name}</b>
                    <small>
                      {
                        [
                          "4 товара · продажи и поставки",
                          "+ сок и печенье, больше покупателей",
                          "+ четыре товара и дополнительный спрос",
                          "Вторая точка, отдельная касса и общая аналитика. Ещё 10 000 ₽ переведём на старт",
                        ][j]
                      }
                    </small>
                  </div>
                  {j > g.level && (
                    <button
                      disabled={
                        g.level + 1 !== j ||
                        g.shops[0].cash < fees[j - 1] + (j === 3 ? 10000 : 0)
                      }
                      className="gold"
                      onClick={() => show("Расширение")}
                    >
                      {rub(fees[j - 1])}
                    </button>
                  )}
                </div>
              ))}
              <p>
                Для расширения накопите стоимость этапа в первой кассе. Вторая
                точка открывается с пустым складом. Включите автозаказ или
                примите поставку вручную.
              </p>
            </section>
          )}
        </main>
      </div>
      {menu && (
        <button
          className="veil"
          aria-label="Закрыть меню"
          onClick={() => E(false)}
        />
      )}
      {modal && (
        <Modal
          title={modal === "Товар" ? product.icon + " " + product.name : modal}
          close={() => M("")}
        >
          {modal === "Товар" && (
            <>
              <p>
                На полке {p.stock} шт. · закупка {rub(product.cost)} за штуку
              </p>
              <div className="row">
                <label>
                  Партия, шт.
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={amount || ""}
                    onChange={(e) => N(+e.target.value)}
                  />
                </label>
                <button
                  className="gold"
                  disabled={
                    !Number.isInteger(amount) || amount < 1 || amount > 10000
                  }
                  onClick={() => action(buy(g, i, item, amount))}
                >
                  Купить за {rub(amount * product.cost)}
                </button>
              </div>
              {(amount < 1 || amount > 10000 || !Number.isInteger(amount)) && (
                <p className="loss">Партия от 1 до 10 000 шт.</p>
              )}
              {amount * product.cost > s.cash && (
                <p className="loss">Не хватает денег. Заказ будет отменён.</p>
              )}
              <hr />
              <label>
                Цена продажи, ₽
                <input
                  type="number"
                  value={price || ""}
                  onChange={(e) => V(+e.target.value)}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) => O(e.target.checked)}
                />{" "}
                Автоматическая закупка
              </label>
              {on && (
                <>
                  <label>
                    <input
                      type="checkbox"
                      checked={smart}
                      onChange={(e) => A(e.target.checked)}
                    />{" "}
                    По прогнозу · до {recommended(p)} шт.
                  </label>
                  {!smart && (
                    <div className="row">
                      <label>
                        При остатке ≤
                        <input
                          type="number"
                          min="0"
                          value={min}
                          onChange={(e) => L(+e.target.value)}
                        />
                      </label>
                      <label>
                        Пополнить до
                        <input
                          type="number"
                          value={target || ""}
                          onChange={(e) => T(+e.target.value)}
                        />
                      </label>
                    </div>
                  )}
                </>
              )}
              <small>
                Цена от себестоимости до {rub(product.price * 3)}. Цель должна
                быть выше порога. Все значения целые.
              </small>
              <button
                className="dark wide"
                disabled={
                  !Number.isInteger(price) ||
                  price < product.cost ||
                  price > product.price * 3 ||
                  !Number.isInteger(min) ||
                  !Number.isInteger(target) ||
                  min < 0 ||
                  target <= min ||
                  target > 10000
                }
                onClick={() =>
                  action(setup(g, i, item, price, on, min, target, smart))
                }
              >
                Сохранить цену и правило
              </button>
            </>
          )}
          {modal === "Пропустить время" && (
            <>
              <p>
                Все точки продолжают работать с текущими правилами. Без
                автозаказа запасы могут закончиться.
              </p>
              {[
                [12 - g.h, "До следующего утра"],
                [84, "7 дней"],
                [360, "30 дней"],
                [0, "Создать 100 000+ операций"],
              ].map(([n, t]) => (
                <button
                  key={t}
                  className="wide"
                  onClick={() => batch(+n, n ? 0 : 100000)}
                >
                  {t}
                  <ChevronRight />
                </button>
              ))}
            </>
          )}
          {modal === "Забрать прибыль" && (
            <>
              <p>«{names[i]}» · За всё время</p>
              <div className="line">
                Прибыль <b>{rub(profit(s))}</b>
              </div>
              <div className="line">
                Уже выведено <b>{rub(s.owner)}</b>
              </div>
              <div className="line">
                В кассе <b>{rub(s.cash)}</b>
              </div>
              <div className="line">
                Доступно <b>{rub(limit(s))}</b>
              </div>
              <p>
                {!limit(s)
                  ? s.cash === 0
                    ? "В кассе нет денег. Сначала продайте товар."
                    : "Пока нет невыведенной прибыли. Учитываются и расходы на развитие."
                  : "Вывод уменьшает кассу, прибыль не меняется."}
              </p>
              <input
                aria-label="Сумма вывода"
                min={1}
                max={limit(s)}
                step={1}
                disabled={!limit(s)}
                placeholder="Сумма в рублях"
                type="number"
                value={amount || ""}
                onChange={(e) => N(+e.target.value)}
              />
              <button
                className="wide gold"
                disabled={
                  !Number.isSafeInteger(amount) ||
                  amount < 1 ||
                  amount > limit(s)
                }
                onClick={() => action(withdraw(g, i, amount))}
              >
                {amount >= 1 &&
                amount <= limit(s) &&
                Number.isSafeInteger(amount)
                  ? "Забрать " + rub(amount)
                  : limit(s)
                    ? "Введите от 1 до " + rub(limit(s)) + " без копеек"
                    : "Нет доступной прибыли"}
              </button>
            </>
          )}
          {modal === "Расширение" && (
            <>
              <p>
                Списать {rub(fees[g.level])} на развитие
                {g.level === 2 ? " и перевести 10 000 ₽ во вторую кассу" : ""}?
              </p>
              <button
                className="wide gold"
                onClick={() => {
                  if (upgrade(g)) commit("Новый этап: " + levels[g.level]);
                  M("");
                }}
              >
                Открыть · {levels[g.level + 1]}
              </button>
            </>
          )}
          {modal === "Сбросить прогноз" && (
            <>
              <p>
                Вернуть прогнозы этой точки к 10 и очистить сигналы обучения,
                включая текущий день? Операции и остатки сохранятся.
              </p>
              <button className="wide gold" onClick={() => action(reset(g, i))}>
                Сбросить
              </button>
            </>
          )}
          {(modal === "Демо" || modal === "Новая игра") && (
            <>
              <p>
                {modal === "Демо"
                  ? "Откроется сеть из двух магазинов с реальной историей симуляции."
                  : "Начните с ларька и стартового запаса."}{" "}
                Текущий прогресс будет заменён.
              </p>
              <button
                className="wide gold"
                onClick={() => {
                  commit(
                    "Игра запущена",
                    modal === "Демо" ? demo() : fresh(),
                    true,
                  );
                  I(0);
                  K(0);
                  H(-1);
                  navigate(0);
                  M("");
                }}
              >
                Заменить и начать
              </button>
            </>
          )}
        </Modal>
      )}
      {busy && (
        <div className="busy">
          <Hourglass /> Идёт симуляция и запись журнала…
        </div>
      )}
      <div className="toast" role="status">
        {message.startsWith("Ошибка") ? message : msg}
      </div>
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
openGame()
  .then((initial) => {
    void save(initial);
    root.render(<App initial={initial} />);
  })
  .catch(() =>
    root.render(
      <p>
        Не удалось открыть IndexedDB. Разрешите хранение данных сайта и обновите
        страницу.
      </p>,
    ),
  );
