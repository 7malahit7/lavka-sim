import Dexie from "dexie";
import { create } from "zustand";
import { fresh, type Game, type Entry } from "./engine";
const db = new Dexie("lavka-1");
db.version(1).stores({ head: "id", journal: "id" });
let saved = 0;
export async function openGame(): Promise<Game> {
  const row = await db.table("head").get(1);
  if (!row) return fresh();
  const log = await db.table("journal").toArray();
  saved = log.length;
  return { ...row.data, log };
}
let queue = Promise.resolve();
export const useStatus = create<{ message: string; speed: number }>(() => ({
  message: "",
  speed: 0,
}));
export function save(g: Game, replace = false) {
  const { log, ...rest } = g;
  const data = structuredClone(rest),
    append = log.slice(replace ? 0 : saved);
  saved = log.length;
  useStatus.setState({ message: "Сохранение…" });
  queue = queue
    .then(() =>
      db.transaction("rw", db.table("head"), db.table("journal"), async () => {
        if (replace) await db.table("journal").clear();
        await db.table("journal").bulkPut(append);
        await db.table("head").put({ id: 1, data });
      }),
    )
    .then(() => {
      useStatus.setState({ message: "Сохранено" });
    })
    .catch(() => {
      saved = 0;
      useStatus.setState({
        message: "Ошибка записи! Проверьте место",
        speed: 0,
      });
    });
  return queue;
}
