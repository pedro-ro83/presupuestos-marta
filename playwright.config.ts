import { defineConfig, devices } from "@playwright/test";

// Puerto propio para no chocar con otros proyectos que corran en este equipo.
const PUERTO = 3100;

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PUERTO}`,
    trace: "off",
  },
  webServer: {
    command: `npm run dev -- --port ${PUERTO}`,
    url: `http://localhost:${PUERTO}`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: "ordenador", use: { ...devices["Desktop Chrome"] } },
    { name: "movil-iphone", use: { ...devices["iPhone 15"] } },
  ],
});
