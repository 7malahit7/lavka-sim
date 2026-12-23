import { useMemo, useState, useRef, useEffect } from "react";
import {
  AreaChart,
  Area,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  audit,
  compare,
  goods,
  names,
  stats,
  types,
  type Game,
} from "./engine";
import { Change, rub, fmt, hour, download } from "./common";
import { Download, ShieldCheck, ChartNoAxesCombined } from "lucide-react";
type Props = { g: Game; i: number };
export function Journal({ g, i }: { g: Game; i: number }) {
  const [query, Q] = useState(""),
    [kind, K] = useState(""),
    [shop, S] = useState(String(i)),
    [day, D] = useState(""),
    [scroll, Y] = useState(0);
  const rows = useMemo(
    () =>
      g.log
        .filter(
          (e) =>
            (shop === "" || e.shop === +shop) &&
            (!kind || kind === e.type) &&
            (!day || +day === e.day) &&
            [goods[e.item]?.name, e.note, e.type, "#" + e.id]
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase().trim()),
        )
        .reverse(),
    [g.log.length, g.log, query, shop, kind, day],
  );
  const sums = useMemo(() => stats(rows), [rows]);
  const start = Math.min(
    Math.max(0, Math.floor(scroll / 64) - 3),
    Math.max(0, rows.length - 16),
  );
  const [check, C] = useState<ReturnType<typeof audit>>();
  const scrollBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    Y(0);
    if (scrollBox.current) scrollBox.current.scrollTop = 0;
  }, [query, kind, shop, day]);
  useEffect(() => C(undefined), [g.log.length]);
  return (
    <section>
      <div className="row">
        <h2>Журнал операций</h2>
        <button onClick={() => download(rows)}>
          <Download /> CSV
        </button>
        <button className="dark" onClick={() => C(audit(g))}>
          <ShieldCheck /> Проверить баланс
        </button>
      </div>
      {check && (
        <p className="notice">
          {check.errors.length
            ? check.errors.join(", ")
            : "Кассы, цены, вывод средств и запасы сходятся"}{" "}
          · Вся сеть · {fmt(g.log.length)} записей · Расхождение{" "}
          {rub(check.difference)}
        </p>
      )}
      <div className="row filters">
        <input
          placeholder="Товар, причина или #ID"
          value={query}
          onChange={(e) => Q(e.target.value)}
        />
        <select
          aria-label="Тип операции"
          value={kind}
          onChange={(e) => K(e.target.value)}
        >
          <option value="">Все операции</option>
          {types.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label="Точка"
          value={shop}
          onChange={(e) => S(e.target.value)}
        >
          <option value="">Все точки</option>
          {g.shops.map((_, j) => (
            <option value={j} key={j}>
              {names[j]}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="1"
          placeholder="День"
          value={day}
          onChange={(e) => D(e.target.value)}
        />
      </div>
      <p>
        {fmt(rows.length)} записей · Изменение кассы <Change n={sums.delta} /> ·
        Выручка {rub(sums.revenue)} · Закупки {rub(sums.purchases)} · Вывод{" "}
        {rub(sums.owner)}
      </p>
      {!rows.length ? (
        <p>По этим фильтрам операций нет</p>
      ) : (
        <div
          className="scroll"
          ref={scrollBox}
          onScroll={(e) => Y(e.currentTarget.scrollTop)}
        >
          <table className="ledger">
            <thead>
              <tr>
                {[
                  "ID / День",
                  "Точка",
                  "Событие",
                  "Кол-во → запас",
                  "Сумма → касса",
                  "Пояснение",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr style={{ height: start * 64 }} />
              {rows.slice(start, start + 16).map((e) => (
                <tr key={e.id}>
                  <td>
                    #{e.id}
                    <small>
                      {e.day} · {hour(e.h)}
                    </small>
                  </td>
                  <td>{names[e.shop]}</td>
                  <td>
                    {e.type}
                    <small>{goods[e.item]?.name}</small>
                  </td>
                  <td>
                    {e.item >= 0
                      ? (e.q > 0 ? "+" : "") + e.q + " → " + e.stock
                      : "—"}
                  </td>
                  <td>
                    <Change n={e.sum} />
                    <small>→ {rub(e.balance)}</small>
                  </td>
                  <td>{e.note}</td>
                </tr>
              ))}
              <tr
                style={{ height: Math.max(0, rows.length - start - 16) * 64 }}
              />
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
export function Finance({ g, i }: { g: Game; i: number }) {
  const [span, P] = useState(7),
    [all, A] = useState(false);
  const data = useMemo(() => {
    const days = Array.from({ length: Math.min(g.day, span) }, (_, j) => ({
      day: g.day - Math.min(g.day, span) + j + 1,
      Выручка: 0,
      Прибыль: 0,
    }));
    const rows = g.log.filter(
      (e) => (all || e.shop === i) && e.day > g.day - span,
    );
    for (const e of rows) {
      const d = days[e.day - days[0].day];
      if (e.type === "Продажа") {
        d.Выручка += e.sum;
        d.Прибыль += e.sum - goods[e.item].cost;
      }
      if (e.type === "Развитие") d.Прибыль += e.sum;
    }
    return { days, a: stats(rows) };
  }, [g.log.length, span, all, i, g.day]);
  const { a, days } = data;
  return (
    <section>
      <div className="row">
        <h2>Финансы</h2>
        <select
          aria-label="Период"
          value={span}
          onChange={(e) => P(+e.target.value)}
        >
          {[1, 7, 30, 100000].map((n) => (
            <option key={n} value={n}>
              {n === 1 ? "Сегодня" : n > 30 ? "За всё время" : n + " дней"}
            </option>
          ))}
        </select>
        <button onClick={() => A(!all)}>{all ? "Вся сеть" : names[i]} ⇄</button>
      </div>
      <ResponsiveContainer height={265} width="100%">
        <AreaChart data={days}>
          <CartesianGrid vertical={false} stroke="#e9eee8" />
          <XAxis dataKey="day" />
          <YAxis width={70} />
          <Tooltip labelFormatter={(v) => "День " + v} />
          <Area
            dataKey="Выручка"
            stroke="#178267"
            fill="#b7ead3"
            strokeWidth={3}
            isAnimationActive={false}
          />
          <Area
            dataKey="Прибыль"
            stroke="#ed922b"
            fill="#ffebbb"
            strokeWidth={3}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="grid2">
        {Object.entries({
          Выручка: a.revenue,
          "Себестоимость проданного": a.cost,
          Расширение: a.invested,
          Прибыль: a.profit,
          Закупки: a.purchases,
          "Забрал владелец": a.owner,
          "Изменение кассы": a.delta,
          "Упущено продаж, шт.": a.missed,
        }).map(([k, v]) => (
          <div className="line" key={k}>
            {k} <b>{k.endsWith(".") ? fmt(v) : rub(v)}</b>
          </div>
        ))}
      </div>
      <div className="row">
        <span style={{ color: "#178267" }}>● Выручка</span>
        <span style={{ color: "#b56d00" }}>● Прибыль</span>
      </div>
      <p>
        Прибыль = выручка − себестоимость продаж − расширение. Закупка сразу
        уменьшает кассу. Стоимость запасов попадает в расходы при продаже.
        Взносы, переводы и вывод влияют только на кассу.
      </p>
    </section>
  );
}
export function Experiment({ g }: Props) {
  const [result, R] = useState<number[][]>();
  return (
    <section>
      <div className="row">
        <h2>Сравнение стратегий</h2>
        <button
          className="dark"
          onClick={() => R([compare(g, false), compare(g, true)])}
        >
          <ChartNoAxesCombined /> Сравнить за 30 дней
        </button>
      </div>
      <p>
        Две копии всей сети начинают с одинаковых цен, запасов и потока
        покупателей. Одна использует ручные пороги, вторая ежедневно
        корректирует запас по спросу. На сохранение эксперимент не влияет.
      </p>
      {result && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Показатель</th>
                <th>Фиксированные пороги</th>
                <th>По прогнозу</th>
              </tr>
            </thead>
            <tbody>
              {[
                "Выручка, ₽",
                "Прибыль, ₽",
                "Отказы",
                "Продажи",
                "Запас в днях продаж",
              ].map((x, j) => (
                <tr key={x}>
                  <td>{x}</td>
                  {result.map((r, k) => (
                    <td key={k}>{fmt(r[j])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
