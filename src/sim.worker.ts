import { simulate, type Game } from "./engine";
self.onmessage = (e: MessageEvent<{ g: Game; hours: number; n: number }>) => {
  const { g, hours, n } = e.data;
  self.postMessage(simulate(g, hours, n));
};
