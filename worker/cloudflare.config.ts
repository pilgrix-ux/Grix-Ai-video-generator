import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.js" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "grix-ai-video-generator-api",
    entrypoint,
    compatibilityDate: "2026-12-31",
    compatibilityFlags: ["nodejs_compat"],
    observability: { enabled: false },
    env: {
      DB: bindings.d1({ id: "dc9d6ea1-5e15-4dd7-9f09-bd1adde18def", name: "grix-ai-video-generations" }),
      VIDEOS: bindings.r2({ name: "grix-ai-video-files" }),
      HF_SPACE_URL: bindings.text(""),
      APP_ORIGIN: bindings.text(""),
      APP_ACCESS_TOKEN: bindings.secret(),
    },
  },
});
