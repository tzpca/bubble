import { defineConfig } from "@playwright/test";
import fs from "node:fs";

const PORT = Number(process.env.PORT) || 4175;
const remote = (process.env.BASE_URL || "").trim();
const baseURL = remote
  ? (remote.endsWith("/") ? remote : remote + "/")
  : `http://127.0.0.1:${PORT}/`;

function browserUse() {
  if (process.env.PW_CHANNEL) return { channel: process.env.PW_CHANNEL };
  const candidates = [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/opt/google/chrome/chrome"
  ];
  if (candidates.some((p) => fs.existsSync(p))) return { channel: "chrome" };
  if (process.env.PW_EXECUTABLE_PATH) {
    return { launchOptions: { executablePath: process.env.PW_EXECUTABLE_PATH } };
  }
  return {};
}

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: 0,
  failOnFlakyTests: true,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    ...browserUse(),
    trace: "retain-on-failure",
    screenshot: "only-on-failure"
  },
  projects: [
    {
      name: "chromium",
      use: { viewport: { width: 1440, height: 900 } }
    }
  ],
  webServer: remote
    ? undefined
    : {
        command: `python3 -m http.server ${PORT}`,
        url: baseURL,
        reuseExistingServer: false
      }
});
