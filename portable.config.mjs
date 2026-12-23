import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync } from "node:fs";
const icon =
  "data:image/svg+xml;base64," +
  readFileSync("public/mark.svg").toString("base64");
export default defineConfig({
  base: "./",
  publicDir: false,
  plugins: [
    {
      name: "inline-lavka",
      enforce: "pre",
      transform(code, id) {
        if (!id.endsWith("main.tsx")) return;
        const output = code.replace(
          /new Worker\(new URL\("\.\/sim.worker.ts", import.meta.url\), \{\s*type: "module",\s*\}\)/,
          "new SimulationWorker()",
        );
        if (output === code) throw new Error("Worker constructor changed");
        return (
          'import SimulationWorker from "./sim.worker.ts?worker&inline";\n' +
          output.replaceAll("./mark.svg", icon)
        );
      },
      transformIndexHtml(html) {
        return html.replaceAll("./mark.svg", icon);
      },
    },
    react(),
    tailwind(),
    viteSingleFile(),
  ],
  build: { outDir: "portable", cssCodeSplit: false },
});
