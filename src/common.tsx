import { goods, type Entry } from "./engine";
export const fmt = (n: number) => n.toLocaleString("ru-RU");
export const rub = (n: number) => fmt(n) + " ₽";
export const signed = (n: number) => (n > 0 ? "+" : "") + rub(n);
export const hour = (h: number) => String(h + 8).padStart(2, "0") + ":00";
export function Change({ n }: { n: number }) {
  return <b className={n < 0 ? "loss" : n ? "gain" : ""}>{signed(n)}</b>;
}
export function feed(e: Entry) {
  return (
    e.type +
    (e.item >= 0 ? " · " + goods[e.item].name : "") +
    (e.q ? " × " + Math.abs(e.q) : "")
  );
}
export function download(rows: Entry[]) {
  const data = [
    [
      "ID",
      "День",
      "Время",
      "Точка",
      "Тип",
      "Товар",
      "Изменение шт",
      "Остаток",
      "Сумма ₽",
      "Касса ₽",
      "Причина",
    ],
    ...rows.map((e) => [
      e.id,
      e.day,
      hour(e.h),
      e.shop + 1,
      e.type,
      goods[e.item]?.name || "",
      e.q,
      e.stock,
      e.sum,
      e.balance,
      e.note,
    ]),
  ]
    .map((r) => r.join(";"))
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\ufeff", data], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "lavka.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
