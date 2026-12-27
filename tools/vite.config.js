import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
// The workbench: looks at one model at a time, without the website around it.
export default defineConfig({ configFile: false, root: fileURLToPath(new URL("..", import.meta.url)), publicDir: "static", server: { port: 4180, strictPort: true }, cacheDir: "/tmp/bench-cache" });
