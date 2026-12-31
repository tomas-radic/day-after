import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const resolve = { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } };

// `npx vitest run --project unit` needs no database.
export default defineConfig({
  test: {
    projects: [
      { resolve, test: { name: "unit", include: ["src/lib/**/*.test.ts"] } },
      { resolve, test: { name: "database", include: ["src/server/**/*.test.ts"], globalSetup: "src/server/testing/setup.ts", fileParallelism: false } },
    ],
  },
});
